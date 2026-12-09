import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/useAuth.js';

// [BACKEND] Ajusta /api/users si tu prefijo de usuarios es distinto
const USERS_API = '/api/users';

function extractApiError(data, fallbackMessage) {
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((err) => err.msg || err.message).filter(Boolean).join(' · ');
  }
  return data?.message || data?.error || fallbackMessage;
}

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Estado del formulario (crear o editar)
  const [editingEmail, setEditingEmail] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isAdmin = user?.role === 'admin';

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(USERS_API, {
        method: 'GET',
        credentials: 'include',
      });
      const data = await response.json().catch(() => []);

      if (!response.ok) {
        setError(extractApiError(data, 'No se pudieron cargar los usuarios.'));
        setUsers([]);
        return;
      }

      if (Array.isArray(data)) {
        setUsers(data);
      } else if (Array.isArray(data?.users)) {
        setUsers(data.users);
      } else if (data && typeof data === 'object' && data.email) {
        setUsers([data]);
      } else {
        setUsers([]);
      }
    } catch {
      setError('Error de conexión al obtener usuarios.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !isAdmin) return;

    let cancelled = false;

    async function fetchInitialUsers() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(USERS_API, {
          method: 'GET',
          credentials: 'include',
        });
        const data = await response.json().catch(() => []);

        if (cancelled) return;

        if (!response.ok) {
          setError(extractApiError(data, 'No se pudieron cargar los usuarios.'));
          setUsers([]);
          return;
        }

        if (Array.isArray(data)) {
          setUsers(data);
        } else if (Array.isArray(data?.users)) {
          setUsers(data.users);
        } else if (data && typeof data === 'object' && data.email) {
          setUsers([data]);
        } else {
          setUsers([]);
        }
      } catch {
        if (!cancelled) {
          setError('Error de conexión al obtener usuarios.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInitialUsers();

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAdmin]);

  function resetForm() {
    setEditingEmail('');
    setUsername('');
    setEmail('');
    setPassword('');
  }

  function startEdit(targetUser) {
    setError('');
    setNotice('');
    setEditingEmail(targetUser.email || '');
    setUsername(targetUser.username || '');
    setEmail(targetUser.email || '');
    setPassword('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    const cleanUsername = username.trim();
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanUsername || !cleanEmail) {
      setError('Completa el nombre de usuario y el correo.');
      return;
    }

    if (!editingEmail && !cleanPassword) {
      setError('Introduce una contraseña para crear el usuario.');
      return;
    }

    setSubmitting(true);
    try {
      const isEditing = Boolean(editingEmail);
      const payload = isEditing
        ? {
            username: cleanUsername,
            email: cleanEmail,
            ...(cleanPassword ? { password: cleanPassword } : {}),
          }
        : {
            username: cleanUsername,
            email: cleanEmail,
            password: cleanPassword,
          };

      const response = await fetch(USERS_API, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(
          extractApiError(
            data,
            isEditing ? 'No se pudo actualizar el usuario.' : 'No se pudo crear el usuario.'
          )
        );
        return;
      }

      setNotice(
        data?.message ||
          (isEditing ? 'Usuario actualizado correctamente.' : 'Usuario creado correctamente.')
      );
      resetForm();
      await loadUsers();
    } catch {
      setError('Error de conexión al guardar el usuario.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(targetEmail) {
    if (!targetEmail) return;
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      const response = await fetch(USERS_API, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: targetEmail }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(extractApiError(data, 'No se pudo eliminar el usuario.'));
        return;
      }

      if (editingEmail === targetEmail) {
        resetForm();
      }
      setNotice(data?.message || 'Usuario eliminado correctamente.');
      await loadUsers();
    } catch {
      setError('Error de conexión al eliminar el usuario.');
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading) {
    return (
      <main className="space-page">
        <p>Comprobando sesión...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="space-page">
        <div className="space-card">
          <h2>Acceso restringido</h2>
          <p>Inicia sesión para acceder al panel de administración.</p>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="space-page">
        <div className="space-card">
          <h2>Acceso denegado</h2>
          <p>Esta sección está disponible únicamente para administradores.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="space-page">
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        <h1 style={{ margin: 0 }}>Panel de Administración</h1>
        <button type="button" onClick={loadUsers} disabled={loading || submitting}>
          {loading ? 'Cargando...' : 'Actualizar lista'}
        </button>
      </header>

      {error && (
        <p role="alert" className="space-error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" style={{ color: 'var(--accent-secondary)', margin: '0.5rem 0' }}>
          {notice}
        </p>
      )}

      <section
        aria-label={editingEmail ? 'Editar usuario' : 'Crear usuario'}
        className="space-card"
        style={{ marginBottom: '1.5rem' }}
      >
        <h2 style={{ marginTop: 0, marginBottom: '1rem' }}>
          {editingEmail ? `Editando: ${editingEmail}` : 'Crear nuevo usuario'}
        </h2>
        <form onSubmit={handleSubmit} noValidate className="space-form" style={{ marginBottom: 0 }}>
          <div className="space-field">
            <label htmlFor="admin-username">Nombre de usuario</label>
            <input
              id="admin-username"
              name="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej. usuario_test"
            />
          </div>

          <div className="space-field">
            <label htmlFor="admin-email">Correo electrónico</label>
            <input
              id="admin-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
            />
          </div>

          <div className="space-field">
            <label htmlFor="admin-password">
              Contraseña {editingEmail ? '(déjala vacía si no quieres cambiarla)' : ''}
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mín. 8 chars, Mayús, minús y número"
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <button type="submit" disabled={submitting}>
              {submitting
                ? 'Guardando...'
                : editingEmail
                  ? 'Guardar cambios'
                  : 'Crear usuario'}
            </button>

            {editingEmail && (
              <button type="button" onClick={resetForm} disabled={submitting}>
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      <section aria-label="Listado de usuarios" className="space-card">
        <h2 style={{ marginTop: 0, marginBottom: '1rem' }}>Usuarios registrados</h2>

        {loading && users.length === 0 ? (
          <p>Cargando usuarios...</p>
        ) : users.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            No hay usuarios para mostrar.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--space-border)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.6rem' }}>ID</th>
                  <th style={{ padding: '0.6rem' }}>Usuario</th>
                  <th style={{ padding: '0.6rem' }}>Email</th>
                  <th style={{ padding: '0.6rem' }}>Rol</th>
                  <th style={{ padding: '0.6rem' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item, idx) => {
                  const rowKey = item.users_id ?? item.id ?? item.email ?? idx;
                  const rowId = item.users_id ?? item.id ?? '-';
                  return (
                    <tr
                      key={rowKey}
                      style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.12)' }}
                    >
                      <td style={{ padding: '0.6rem' }}>{rowId}</td>
                      <td style={{ padding: '0.6rem' }}>{item.username || '-'}</td>
                      <td style={{ padding: '0.6rem' }}>{item.email || '-'}</td>
                      <td style={{ padding: '0.6rem' }}>{item.role || 'user'}</td>
                      <td style={{ padding: '0.6rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          disabled={submitting}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="space-btn-danger"
                          onClick={() => handleDelete(item.email)}
                          disabled={submitting || !item.email}
                        >
                          Borrar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}