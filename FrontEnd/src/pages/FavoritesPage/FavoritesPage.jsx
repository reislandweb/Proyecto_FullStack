import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';

export default function FavoritesPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    let active = true;

    async function fetchFavorites() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch('/api/favorites', { credentials: 'include' });
        const data = await response.json().catch(() => ([]));

        if (!response.ok) {
          throw new Error(data?.error || 'No se pudieron cargar los favoritos.');
        }

        const list = Array.isArray(data) ? data : data?.favorites ?? data?.data ?? [];
        if (active) {
          setFavorites(list);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Error al cargar favoritos.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchFavorites();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  async function handleRemoveFavorite(bodyKey) {
    if (!bodyKey) return;
    setError('');

    try {
      const response = await fetch(`/api/favorites/${encodeURIComponent(bodyKey)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.error || 'No se pudo quitar de favoritos.');
      }

      setFavorites((prev) => prev.filter((item) => item.body_key !== bodyKey));
    } catch (err) {
      setError(err.message || 'No se pudo quitar de favoritos.');
    }
  }

  if (authLoading) {
    return (
      <main>
        <p>Comprobando sesión...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main>
        <h1>Favoritos</h1>
        <p>Debes iniciar sesión para ver y guardar tus cuerpos favoritos.</p>
        <Link to="/login">Iniciar sesión</Link>
      </main>
    );
  }

  return (
    <main>
      <h1>Mis favoritos</h1>

      {loading && <p>Cargando favoritos...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && favorites.length === 0 ? (
        <p>Todavía no tienes cuerpos guardados en favoritos.</p>
      ) : (
        <ul>
          {favorites.map((item, index) => {
            const key = item.body_key || item._id || index;
            const name = item.name || item.body_key || `Cuerpo ${index + 1}`;
            const type = item.body_type || item.type || 'Cuerpo celeste';

            return (
              <li key={key}>
                {item.image_url && (
                  <img src={item.image_url} alt={name} width="64" />
                )}
                <strong>{name}</strong> — <span>{type}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveFavorite(item.body_key)}
                  disabled={!item.body_key}
                >
                  Quitar
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}