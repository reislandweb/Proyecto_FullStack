import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';

function resolveBodyId(body) {
  return body?.id ?? body?.bodies_id ?? body?._id ?? null;
}

export default function MyBodiesPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [myBodies, setMyBodies] = useState([]);
  const [name, setName] = useState('');
  const [bodyType, setBodyType] = useState('Planeta');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    let active = true;

    async function fetchMyBodies() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch('/api/bodies', { credentials: 'include' });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data?.error || data?.message || 'No se pudieron cargar tus cuerpos.');
        }

        const list = Array.isArray(data) ? data : data?.bodies ?? data?.data ?? [];
        if (active) {
          setMyBodies(list);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Error al cargar los cuerpos.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyBodies();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  async function handleCreateBody(event) {
    event.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Escribe un nombre para el nuevo cuerpo.');
      return;
    }

    if (!bodyType.trim()) {
      setError('Escribe un tipo para el nuevo cuerpo.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/bodies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: name.trim(),
          body_type: bodyType.trim(),
          description: description.trim() || null,
          metrics: {},
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data?.error || data?.message || 'No se pudo crear el cuerpo.');
        return;
      }

      const created = data?.body ?? data?.data ?? data;
      setMyBodies((prev) => [
        created && typeof created === 'object'
          ? created
          : {
              id: Date.now(),
              name: name.trim(),
              body_type: bodyType.trim(),
              description: description.trim(),
            },
        ...prev,
      ]);

      setName('');
      setDescription('');
    } catch {
      setError('Error de conexión al crear el cuerpo.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteBody(body) {
    const bodyId = resolveBodyId(body);
    if (!bodyId || deletingId !== null) return;

    setError('');
    setDeletingId(bodyId);

    try {
      const response = await fetch(`/api/bodies/${encodeURIComponent(bodyId)}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data?.error || data?.message || 'No se pudo borrar el cuerpo.');
        return;
      }

      setMyBodies((prev) =>
        prev.filter((item) => String(resolveBodyId(item)) !== String(bodyId))
      );
    } catch {
      setError('Error de conexión al borrar el cuerpo.');
    } finally {
      setDeletingId(null);
    }
  }

  if (authLoading) {
    return (
      <main className="space-page">
        <p>Comprobando sesión...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="space-page">
        <div className="space-card">
          <h1>Mis cuerpos</h1>
          <p>Inicia sesión o regístrate para crear nuevos cuerpos en tu perfil.</p>
          <Link to="/login">Iniciar sesión</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="space-page">
      <h1>Mis cuerpos</h1>

      <form onSubmit={handleCreateBody} className="space-form space-card">
        <div className="space-field">
          <label htmlFor="body-name">Nombre del cuerpo</label>
          <input
            id="body-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Kepler-186f"
          />
        </div>

        <div className="space-field">
          <label htmlFor="body-type">Tipo</label>
          <input
            id="body-type"
            type="text"
            value={bodyType}
            onChange={(e) => setBodyType(e.target.value)}
            placeholder="Planeta, Luna, Estrella..."
          />
        </div>

        <div className="space-field">
          <label htmlFor="body-summary">Descripción breve</label>
          <input
            id="body-summary"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe este cuerpo..."
          />
        </div>

        {error && (
          <p role="alert" className="space-error">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Creando...' : 'Crear cuerpo'}
        </button>
      </form>

      {loading ? (
        <p>Cargando cuerpos...</p>
      ) : (
        <ul className="space-list">
          {myBodies.map((body, index) => {
            const bodyId = resolveBodyId(body);
            const labelType = body.body_type || body.type || 'Cuerpo celeste';
            const labelDesc = body.description || body.summary || '';

            return (
              <li key={bodyId ?? index} className="space-list__item">
                <div>
                  <strong>{body.name}</strong> —{' '}
                  <span style={{ color: 'var(--accent-secondary)' }}>{labelType}</span>
                  {labelDesc && (
                    <p style={{ margin: '0.35rem 0 0', color: 'var(--text-secondary)' }}>
                      {labelDesc}
                    </p>
                  )}
                </div>

                {bodyId && (
                  <button
                    type="button"
                    className="space-btn-danger"
                    onClick={() => handleDeleteBody(body)}
                    disabled={deletingId === bodyId}
                  >
                    {deletingId === bodyId ? 'Borrando...' : 'Eliminar'}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}