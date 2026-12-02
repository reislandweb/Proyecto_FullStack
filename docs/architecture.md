# Arquitectura del sistema — CosmosVault

## 1. Visión general y referencia al diagrama
CosmosVault sigue una arquitectura Full Stack modular compuesta por una **SPA en React**, una **API REST en Express**, **PostgreSQL** para datos relacionales/estructurados, **MongoDB** para favoritos con *snapshot* y una **capa de integración con APIs astronómicas externas** mediante un `Normalizer`.

- **Diagrama maestro de arquitectura / datos:** `Cosmo Vault.drawio` (exportado a imagen en el repositorio).

---

## 2. Componentes principales
- **Frontend (React SPA):** interfaz de usuario, navegación, consumo de `/api/catalog`, `/api/bodies` y `/api/favorites`, y gestión de estado de sesión.
- **Backend (Node.js + Express):** enrutado modular (`routes`, `controllers`, `services`, `middlewares`), autenticación/autorización, validación de entrada y manejo centralizado de errores.
- **PostgreSQL:** almacén principal para `users` y `bodies` (relación `1:N` con `ON DELETE CASCADE` y campo `metrics` en `JSONB`).
- **MongoDB:** almacén documental para `favorites` con objeto embebido `snapshot` e índice único compuesto `{ user_id, body_id, source_type }`.
- **Servicio externo + Normalizer:** consulta APIs astronómicas externas y transforma sus respuestas al contrato interno unificado (`source_type: 'catalog'`).

---

## 3. Flujos de datos

### 3.1. Lectura de catálogo (`/api/catalog`)
1. React solicita el catálogo o un cuerpo a `GET /api/catalog`.
2. Express invoca el servicio de catálogo externo.
3. El servicio obtiene los datos crudos y el `Normalizer` los adapta al contrato interno (`id`, `name`, `body_type`, `description`, `metrics`, `image_url`, `source_type: 'catalog'`).
4. Express devuelve la respuesta JSON a React.

### 3.2. Cuerpos propios (`/api/bodies`)
1. React envía la petición a `/api/bodies` con autenticación.
2. Express verifica identidad/permisos y valida el payload.
3. Se ejecuta la consulta/mutación en PostgreSQL sobre `bodies` asociada a `user_id`.
4. Express responde a React en formato JSON.

### 3.3. Favoritos (`/api/favorites`)
1. React envía la acción de favorito a `/api/favorites` con autenticación.
2. Express valida sesión y datos (`user_id`, `body_id`, `source_type`, `snapshot`).
3. Se guarda/consulta/elimina en MongoDB (`favorites`), aplicando el índice único `{ user_id, body_id, source_type }` para prevenir duplicados.
4. Express devuelve el JSON a React, aprovechando el `snapshot` para renderizar favoritos sin reconsultar la API externa en cada carga de la lista.

---

## 4. Decisiones de base de datos
- **Por qué PostgreSQL (`users`, `bodies`):** garantiza relaciones estrictas (`1:N`), integridad referencial (`ON DELETE CASCADE`), tipos bien definidos y soporte nativo `JSONB` para métricas astronómicas flexibles.
- **Por qué MongoDB (`favorites`):** permite guardar un documento autContenido con `snapshot` (`name`, `body_type`, `image_url`, `description`) para lecturas rápidas del listado personal, evitar llamadas repetitivas a APIs externas y controlar duplicados mediante un índice compuesto único.

---

## 5. Casos límite y resiliencia
- **Caída o fallo temporal de API externa:** el servicio de catálogo y el `Normalizer` capturan errores/timeouts y devuelven una respuesta controlada (error JSON estructurado o *fallback* definido) sin tumbar el servidor Express ni afectar a `/api/bodies` o `/api/favorites`.