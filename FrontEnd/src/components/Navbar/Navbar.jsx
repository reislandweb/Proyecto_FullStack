import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

// [BACKEND] Ajusta estas propiedades si tu objeto user usa otro nombre (ej. username o email)
function getUserLabel(user) {
  if (!user) return '';
  return user.name || user.username || user.email || 'Usuario';
}

export default function Navbar() {
  const navigate = useNavigate();
  const auth = useAuth();

  const user = auth?.user ?? null;
  const isAuthenticated = Boolean(auth?.isAuthenticated);
  const loading = Boolean(auth?.loading);
  const logout = auth?.logout;
  const isAdmin = isAuthenticated && user?.role === 'admin';

  const [loggingOut, setLoggingOut] = useState(false);

  // [BACKEND] Ajusta esta URL si tu backend expone otra ruta para iniciar sesión / registrarse con Google
  const googleAuthUrl = '/api/auth/google';

  async function handleLogout() {
    if (loggingOut || typeof logout !== 'function') return;
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header>
      <nav aria-label="Navegación principal" className="space-nav">
        <div>
          <Link to="/" className="space-nav__brand">
            CosmosVault
          </Link>
        </div>

        <ul className="space-nav__links" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          <li>
            <NavLink to="/" end>
              Sistema Solar 3D
            </NavLink>
          </li>

          {isAuthenticated && (
            <>
              <li>
                <NavLink to="/favorites">Favoritos</NavLink>
              </li>
              <li>
                <NavLink to="/my-bodies">Mis cuerpos</NavLink>
              </li>
              {isAdmin && (
                <li>
                  <NavLink to="/admin">Admin</NavLink>
                </li>
              )}
            </>
          )}
        </ul>

        <div className="space-nav__user">
          {loading ? (
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Cargando sesión...
            </span>
          ) : isAuthenticated ? (
            <>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {getUserLabel(user)}
              </span>
              <button type="button" onClick={handleLogout} disabled={loggingOut}>
                {loggingOut ? 'Saliendo...' : 'Cerrar sesión'}
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Iniciar sesión</Link>
              <a href={googleAuthUrl}>Registrarse con Google</a>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}