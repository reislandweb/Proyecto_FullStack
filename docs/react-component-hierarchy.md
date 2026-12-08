# Jerarquía de Componentes React y Flujo de Datos — CosmosVault

Este documento define la arquitectura de componentes de **CosmosVault** bajo el patrón **Padre -> Hijo -> Nieto**, el flujo unidireccional de datos (`props`) y eventos (`callbacks`), las responsabilidades por nivel y los casos límite.

---

## 1. Árbol Visual (Padre -> Hijo -> Nieto)

```text
App / AuthContext (Estado global de sesión: user, isAuthenticated, loading, login, logout)
 │
 ├── Navbar [Hijo / Layout]
 │    ├── BrandLogo / NavLinks [Nieto]
 │    └── UserMenu / AuthButton [Nieto]
 │
 ├── CatalogPage (Home / Catálogo) [Padre]
 │    ├── CatalogFilters [Hijo]
 │    │    ├── SearchInput / FilterSelect / Badge [Nieto]
 │    │    └── ResetButton [Nieto]
 │    ├── BodiesList [Hijo]
 │    │    ├── Loader [Nieto]
 │    │    ├── EmptyState / ErrorBanner [Nieto]
 │    │    └── CelestialCard (BodyCard) [Nieto]
 │    │         ├── BodyBadge / MetaInfo [Nieto]
 │    │         └── FavoriteButton [Nieto]
 │    └── PaginationBar [Hijo]
 │         └── PageButton [Nieto]
 │
 ├── BodyDetailPage [Padre]
 │    ├── Loader / ErrorBanner [Nieto]
 │    ├── BodyDetailHeader / BodySpecs [Nieto]
 │    └── FavoriteButton [Nieto]
 │
 ├── FavoritesPage [Padre]
 │    ├── Loader / EmptyState / ErrorBanner [Nieto]
 │    └── BodiesList [Hijo]
 │         └── CelestialCard (BodyCard) [Nieto]
 │              └── FavoriteButton [Nieto]
 │
 ├── MyBodiesPage [Padre]
 │    ├── BodyForm [Hijo]
 │    │    └── FormInput / FormSelect / SubmitButton [Nieto]
 │    ├── BodiesList [Hijo]
 │    │    ├── Loader / EmptyState / ErrorBanner [Nieto]
 │    │    └── CelestialCard (BodyCard) + ActionButtons (Editar/Borrar) [Nieto]
 │    └── ConfirmModal / ActionBanner [Nieto]
 │
 └── AuthPage (Login / Register / Google OAuth) [Padre]
      ├── AuthForm [Hijo]
      │    └── FormInput / SubmitButton / Badge [Nieto]
      └── GoogleLoginButton [Nieto]