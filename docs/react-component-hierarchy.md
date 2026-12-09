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
    │   └── models/
    │       ├── cumuloestrelas.glb
    │       ├── galaxia.glb
    │       ├── jupiter.glb
    │       ├── mars.glb
    │       ├── saturn_planet.glb
    │       ├── sun.glb
    │       └── tierra.glb
    └── src/
        ├── App.jsx
        ├── App.css
        ├── main.jsx
        ├── data/
        │   └── galaxiesData.js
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
        │   ├── GalaxyScene/
        │   │   └── GalaxyScene.jsx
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