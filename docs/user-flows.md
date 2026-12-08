# Flujos de Usuario del MVP — CosmosVault

Este documento define los flujos principales de usuario para el MVP de **CosmosVault**, cubriendo inicio, acción del usuario, llamada esperada al backend (`fetch` / redirección), resultado visual esperado y casos de error (incluidos los casos límite).

---

## Flujo 1 — Catálogo (`CatalogPage` / `BodyCard` / `Loader`)

### 1.1 Carga inicial de cuerpos celestes
* **Inicio:** El usuario entra en la vista principal / catálogo (`/` o `/catalog`).
* **Acción:** La vista se monta y solicita el listado inicial de cuerpos celestes.
* **Llamada esperada:** `GET /api/bodies?page=1&limit=...` (vía proxy de Vite hacia el backend).
* **Resultado visual:** Se muestra `Loader` mientras carga y, al resolverse, se renderiza la cuadrícula de `BodyCard` con los cuerpos obtenidos.
* **Caso de error:** Si la API falla o devuelve error de red/servidor (`500`/`502`), se oculta `Loader` y se muestra un mensaje de error claro con opción de reintentar. Si la respuesta es válida pero viene vacía (`[]`), se muestra un estado vacío ("No se encontraron cuerpos celestes").

### 1.2 Búsqueda, filtros y paginación
* **Inicio:** El usuario está en el catálogo con resultados cargados.
* **Acción:** Escribe un término de búsqueda, aplica un filtro (por ejemplo, tipo de cuerpo) o cambia de página.
* **Llamada esperada:** `GET /api/bodies?search=...&filter=...&page=...` con los parámetros activos.
* **Resultado visual:** Se actualizan los `BodyCard` visibles y el indicador de paginación acorde a los resultados devueltos.
* **Caso de error:** Si la consulta falla, se muestra un aviso de error sin romper la interfaz; si no hay coincidencias para el filtro/búsqueda, se muestra el estado vacío correspondiente.

---

## Flujo 2 — Detalle de un Cuerpo (`BodyDetailPage`)

* **Inicio:** El usuario navega desde una `BodyCard` del catálogo (o de favoritos / cuerpos propios) hacia la vista de detalle del cuerpo seleccionado.
* **Acción:** Se carga la ficha completa del cuerpo y se evalúa si el usuario tiene sesión iniciada y si el cuerpo está en favoritos.
* **Llamada esperada:**
  * `GET /api/bodies/:id` (o el identificador correspondiente del cuerpo).
  * Si hay sesión activa (`AuthContext`), consulta de estado de favorito o comprobación contra la lista de favoritos del usuario.
* **Resultado visual:** Se muestra la ficha completa del cuerpo (nombre, categoría/tipo, datos astronómicos/descriptivos, imagen) y el botón de **Favorito** (marcado o desmarcado según corresponda; si no está autenticado, puede llevarle a iniciar sesión o pedir login al pulsar).
* **Caso de error:** Si el ID no existe o el servidor devuelve `404`/`400`, se muestra un mensaje claro indicando que el cuerpo no se encontró y un enlace/botón para volver al catálogo. Si falla la red, se muestra mensaje de error de carga.

---

## Flujo 3 — Autenticación y Sesión (`AuthPage` / `AuthContext` / `Navbar`)

### 3.1 Registro o inicio de sesión (incluyendo Google OAuth)
* **Inicio:** El usuario entra en `AuthPage` (o pulsa en iniciar sesión / registrarse en `Navbar`).
* **Acción:** Completa el formulario de registro/login o inicia el flujo con Google OAuth.
* **Llamada esperada:**
  * Flujo local (si aplica): `POST /api/auth/register` o `POST /api/auth/login` con `{ credentials: 'include' }`.
  * Flujo Google OAuth: redirección a `/api/auth/google` -> callback en `/api/auth/google/callback` que setea la cookie `httpOnly` `token` y redirige a la aplicación frontend (`CLIENT_URL`).
* **Resultado visual:** Al volver o completarse el login, `AuthContext` sincroniza el estado del usuario y `Navbar` muestra las opciones de usuario autenticado (nombre/correo/rol, accesos a Favoritos y Mis Cuerpos, y botón de cerrar sesión).
* **Caso de error:** Credenciales inválidas, correo ya registrado o fallo en OAuth -> se muestra un mensaje de error claro en `AuthPage` sin guardar sesión y manteniendo al usuario como no autenticado.

### 3.2 Persistencia de sesión y cierre de sesión
* **Inicio:** El usuario tiene sesión iniciada y recarga la página o entra de nuevo en la app.
* **Acción:** Al arrancar `AuthContext`, se verifica la sesión vigente; o bien el usuario pulsa en **Cerrar sesión**.
* **Llamada esperada:**
  * Comprobación de sesión: `GET /api/auth/me` con `{ credentials: 'include' }`.
  * Cierre de sesión: `POST /api/auth/logout` con `{ credentials: 'include' }`.
* **Resultado visual:** Con sesión válida, `AuthContext` mantiene al usuario autenticado tras recargar; al cerrar sesión, limpia el estado en `AuthContext` y `Navbar` vuelve a mostrar las opciones de invitado.
* **Caso de error:** Si `GET /api/auth/me` devuelve `401` (sin cookie o token expirado/inválido), `AuthContext` deja `user = null` de forma limpia sin mostrar error intrusivo en rutas públicas. Si `POST /api/auth/logout` falla, se informa del error al usuario.

---

## Flujo 4 — Cuerpos Propios / CRUD (`MyBodiesPage`)

* **Inicio:** El usuario autenticado accede a `MyBodiesPage` desde `Navbar`.
* **Acción y llamada esperada:**
  1. **Listar propios:** Al entrar, solicita los cuerpos creados por el usuario autenticado (`GET /api/bodies/mine` o `GET /api/bodies?owner=me` según convención del backend, con `{ credentials: 'include' }`).
  2. **Crear cuerpo:** Envía el formulario de nuevo cuerpo -> `POST /api/bodies` con `{ credentials: 'include' }`.
  3. **Editar uno propio:** Modifica un cuerpo propio y guarda -> `PUT /api/bodies/:id` o `PATCH /api/bodies/:id` con `{ credentials: 'include' }`.
  4. **Borrar uno propio:** Confirma la eliminación de un cuerpo propio -> `DELETE /api/bodies/:id` con `{ credentials: 'include' }`.
* **Resultado visual:** La lista de cuerpos propios refleja al instante la creación, edición o eliminación, junto con un feedback visual de éxito.
* **Casos de error y casos límite:**
  * **Usuario no autenticado (`401`):** Redirección a `AuthPage` o aviso de sesión requerida.
  * **Intento de editar o borrar un cuerpo que no le pertenece (`403`):** Se muestra un mensaje de error claro (por ejemplo: *"No tienes permiso para modificar o eliminar este cuerpo celeste"*) y no se altera la lista.
  * **Datos inválidos en crear/editar (`400`):** Se muestran los mensajes de validación devueltos por el backend.
  * **Cuerpo inexistente (`404`):** Se notifica que el cuerpo ya no existe y se refresca el listado.

---

## Flujo 5 — Gestión de Favoritos (`FavoritesPage` / `CatalogPage` / `BodyDetailPage`)

### 5.1 Añadir favorito y ver lista de favoritos
* **Inicio:** El usuario autenticado está en `CatalogPage` o `BodyDetailPage` y pulsa el botón de favorito de un cuerpo, o entra en `FavoritesPage`.
* **Acción:**
  * Añadir: pulsa el botón de añadir a favoritos en el cuerpo.
  * Ver lista: abre `FavoritesPage`.
* **Llamada esperada:**
  * Añadir: `POST /api/favorites` (enviando el identificador del cuerpo, con `{ credentials: 'include' }`).
  * Listar: `GET /api/favorites` con `{ credentials: 'include' }`.
* **Resultado visual:** El botón pasa a estado activo/guardado y, en `FavoritesPage`, se muestra el listado de cuerpos favoritos del usuario (o un estado vacío si aún no tiene ninguno).
* **Casos de error y casos límite:**
  * **Favorito ya guardado (`400` / `409` según backend):** Se muestra un mensaje claro indicando que ese cuerpo ya está en sus favoritos (y se sincroniza el estado visual del botón como guardado).
  * **Sin sesión (`401`):** Se informa de que debe iniciar sesión para guardar favoritos o se redirige a `AuthPage`.
  * **Error de red/servidor:** Se muestra mensaje de error sin perder los datos actuales.

### 5.2 Quitar favorito
* **Inicio:** El usuario tiene un cuerpo marcado como favorito (en `FavoritesPage`, `CatalogPage` o `BodyDetailPage`).
* **Acción:** Pulsa el botón para quitarlo de favoritos.
* **Llamada esperada:** `DELETE /api/favorites/:bodyId` (o `/api/favorites/:id`) con `{ credentials: 'include' }`.
* **Resultado visual:** El cuerpo desaparece de `FavoritesPage` (o pasa a estado no favorito en `CatalogPage`/`BodyDetailPage`) y se muestra confirmación.
* **Caso de error:** Si no existe o falla la petición, se muestra un mensaje de error claro y se mantiene la coherencia de la interfaz.