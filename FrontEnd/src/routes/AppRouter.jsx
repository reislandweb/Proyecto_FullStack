import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import CatalogPage from '../pages/CatalogPage/CatalogPage.jsx';
import BodyDetailPage from '../pages/BodyDetailPage/BodyDetailPage.jsx';
import FavoritesPage from '../pages/FavoritesPage/FavoritesPage.jsx';
import MyBodiesPage from '../pages/MyBodiesPage/MyBodiesPage.jsx';
import AuthPage from '../pages/AuthPage/AuthPage.jsx';

function NotFoundPage() {
  return (
    <section>
      <h1>404 — Página no encontrada</h1>
      <p>La ruta que estás buscando no existe en CosmosVault.</p>
    </section>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          {/* Rutas públicas */}
          <Route path="/" element={<CatalogPage />} />
          <Route path="/catalog" element={<Navigate to="/" replace />} />
          <Route path="/bodies/:id" element={<BodyDetailPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />

          {/* Rutas protegidas */}
          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <FavoritesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bodies"
            element={
              <ProtectedRoute>
                <MyBodiesPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}