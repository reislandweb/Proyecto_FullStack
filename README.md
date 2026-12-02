# CosmosVault

**CosmosVault** es una aplicación web Full Stack dedicada a la exploración, catalogación y gestión de cuerpos celestes. Combina un catálogo astronómico externo normalizado con la creación de cuerpos propios por parte de los usuarios y un sistema de favoritos optimizado mediante una arquitectura de datos híbrida.

---

## Público objetivo

CosmosVault está pensado para:

- **Aficionados a la astronomía y divulgación:** personas curiosas que quieren explorar planetas, estrellas, lunas, nebulosas o galaxias desde un único lugar con datos claros y estructurados.
- **Estudiantes y perfiles técnicos:** quienes desean consultar métricas y características de objetos astronómicos o guardar colecciones de referencia.
- **Creadores de contenido y entusiastas del espacio:** usuarios que quieren diseñar y documentar sus propios cuerpos celestes (ficticios, teóricos o de estudio) con métricas personalizadas.

---

## Qué puede hacer un usuario (Visitante vs. Usuario registrado)

### Visitante (sin registro)
- Explorar el catálogo astronómico general y consultar fichas de cuerpos celestes.
- Buscar o filtrar objetos según criterios disponibles (como tipo de cuerpo o nombre).
- Visualizar información pública y métricas básicas sin necesidad de crear una cuenta.

### Usuario registrado (con sesión iniciada)
- Registrarse e iniciar sesión de forma segura para gestionar su perfil y su espacio personal.
- **Crear, consultar, editar y eliminar** sus propios cuerpos celestes (`bodies`), incluyendo descripciones, imágenes opcionales y métricas flexibles.
- **Guardar y gestionar favoritos** (`favorites`), tanto de cuerpos del catálogo externo como de cuerpos creados por usuarios, evitando duplicados.
- Acceder rápidamente a su lista personal de favoritos con datos listos para mostrarse sin depender constantemente de llamadas externas repetitivas.

---

## Stack tecnológico

- **Frontend:** React, HTML5, CSS3 (vanilla CSS con variables personalizadas y diseño *mobile-first*), y apoyo visual/3D planificado en el ecosistema web.
- **Backend:** Node.js y Express.
- **Base de datos relacional:** PostgreSQL (gestión de usuarios, roles, marcas temporales y cuerpos celestes creados por usuarios con relaciones `1:N` y `ON DELETE CASCADE`).
- **Base de datos no relacional (documental):** MongoDB (almacenamiento de favoritos con *snapshot* embebido e índice único compuesto).
- **Integración externa:** API(s) astronómica(s) externa(s) procesadas mediante una capa de normalización (`Normalizer`).
- **Herramientas de desarrollo y organización:** Git / GitHub, VS Code, Trello y entornos de despliegue en la nube.

---

## Arquitectura técnica del proyecto

CosmosVault utiliza una **arquitectura híbrida de datos** para aprovechar lo mejor de cada tecnología según el tipo de información:

1. **Capa de Catálogo Externo y Normalización (`Normalizer`):**
   Las APIs astronómicas externas devuelven estructuras y nombres de campos distintos. La capa normalizadora transforma esos datos crudos en un **contrato interno único** (`id`, `name`, `body_type`, `description`, `metrics`, `image_url`, `source_type: 'catalog'`) para que el resto de la aplicación trabaje siempre con un formato coherente y resiliente ante campos ausentes.

2. **Persistencia Relacional en PostgreSQL (`users` y `bodies`):**
   - **`users`:** almacena la información de cuenta (`user_id`, `username`, `email`, `password_hash`, `role`, `created_at`, `updated_at`).
   - **`bodies`:** almacena los cuerpos celestes creados por los usuarios (`bodies_id` en formato `UUID`, `user_id` como clave foránea hacia `users`, `name`, `body_type`, `description`, `metrics` en `JSONB`, `image_url`, `created_at`, `updated_at`).
   - **Integridad referencial:** la relación `1:N` entre `users` y `bodies` incorpora `ON DELETE CASCADE`, de modo que si se elimina un usuario en PostgreSQL, sus cuerpos creados en esa tabla se eliminan automáticamente.

3. **Persistencia Documental en MongoDB (`favorites`):**
   - Cada documento representa un favorito asociado a un `user_id` (de PostgreSQL) y a un `body_id`, indicando el origen en `source_type` (`'catalog'` o `'user_body'`).
   - Incluye un objeto embebido **`snapshot`** (`name`, `body_type`, `image_url`, `description`) que guarda una copia ligera de los datos visuales clave en el momento de guardar el favorito, reduciendo consultas repetitivas al catálogo externo y acelerando la carga de la lista de favoritos.
   - Incorpora un **índice único compuesto** sobre `{ user_id, body_id, source_type }` para impedir que un mismo usuario duplique el mismo favorito desde el mismo origen.

4. **Puente entre bases de datos y consideraciones de consistencia:**
   - PostgreSQL es la fuente de verdad para usuarios y cuerpos propios; MongoDB almacena los favoritos y sus *snapshots*.
   - Al eliminar una cuenta de usuario, además del borrado en cascada de `bodies` en PostgreSQL, el backend puede coordinar la limpieza de sus documentos en `favorites` en MongoDB si se desea borrar por completo su actividad.

---

## Estructura del proyecto

```text
CosmosVault/
├── .gitignore
├── README.md
├── architecture.md
├── notas.txt
├── docs/
├── Backend/
│   ├── .env
│   ├── .env.example
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── auth/
│       │   └── googleAuth.js
│       ├── config/
│       │   ├── db_pgsql.js
│       │   └── db_mongo.js
│       ├── queries/
│       │   ├── schema.sql
│       │   ├── seed.sql
│       │   ├── users.queries.js
│       │   └── bodies.queries.js
│       ├── models/
│       │   ├── user.model.js
│       │   ├── body.model.js
│       │   └── favorite.model.js
│       ├── services/
│       │   ├── externalAstronomy.service.js
│       │   └── normalizer.service.js
│       ├── test/
│       │   ├── auth.test.js
│       │   ├── bodies.test.js
│       │   └── favorites.test.js
│       ├── utils/
│       │   ├── dbHelper.js
│       │   └── apiError.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── catalog.controller.js
│       │   ├── bodies.controller.js
│       │   └── favorites.controller.js
│       ├── validation/
│       │   ├── auth.validation.js
│       │   ├── bodies.validation.js
│       │   └── favorites.validation.js
│       ├── middlewares/
│       │   ├── runValidation.js
│       │   ├── auth.middleware.js
│       │   └── errorHandler.js
│       └── routes/
│           ├── auth.routes.js
│           ├── catalog.routes.js
│           ├── bodies.routes.js
│           └── favorites.routes.js
└── FrontEnd/
    ├── public/
    └── src/
        ├── App.jsx
        ├── App.css
        ├── main.jsx
        ├── styles/
        │   ├── variables.css
        │   └── global.css
        ├── services/
        │   ├── apiClient.js
        │   └── apiClient.css
        ├── context/
        │   ├── AuthContext.jsx
        │   └── AuthContext.css
        ├── components/
        │   ├── Navbar/
        │   │   ├── Navbar.jsx
        │   │   └── Navbar.css
        │   ├── BodyCard/
        │   │   ├── BodyCard.jsx
        │   │   └── BodyCard.css
        │   └── Loader/
        │       ├── Loader.jsx
        │       └── Loader.css
        └── pages/
            ├── CatalogPage/
            │   ├── CatalogPage.jsx
            │   └── CatalogPage.css
            ├── BodyDetailPage/
            │   ├── BodyDetailPage.jsx
            │   └── BodyDetailPage.css
            ├── MyBodiesPage/
            │   ├── MyBodiesPage.jsx
            │   └── MyBodiesPage.css
            ├── FavoritesPage/
            │   ├── FavoritesPage.jsx
            │   └── FavoritesPage.css
            └── AuthPage/
                ├── AuthPage.jsx
                └── AuthPage.css