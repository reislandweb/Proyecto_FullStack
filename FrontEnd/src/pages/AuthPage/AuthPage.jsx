import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthForm from '../../components/AuthForm/AuthForm.jsx';
import { useAuth } from '../../context/useAuth.js';

// [BACKEND] Ajusta /api/users y /api/auth/login si cambian tus rutas en el backend
export default function AuthPage({ mode = 'login' }) {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAuthSubmit(payload, currentMode) {
    setLoading(true);
    setError('');

    const isRegister = currentMode === 'register';
    const endpoint = isRegister ? '/api/users' : '/api/auth/login';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data?.message || 'No se pudo completar la autenticación.');
        return;
      }

      if (isRegister) {
        navigate('/login', { replace: true });
        return;
      }

      if (typeof refreshUser === 'function') {
        await refreshUser();
      }
      navigate('/', { replace: true });
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="space-page">
      <AuthForm mode={mode} onSubmit={handleAuthSubmit} loading={loading} error={error} />
    </main>
  );
}