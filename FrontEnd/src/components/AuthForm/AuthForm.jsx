import { useState } from 'react';
import { Link } from 'react-router-dom';

// [BACKEND] Ajusta estas rutas si tu backend usa otros endpoints para login, registro o Google OAuth
const GOOGLE_AUTH_URL = '/api/auth/google';

export default function AuthForm({ mode = 'login', onSubmit, loading = false, error = '' }) {
  const isRegister = mode === 'register';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setLocalError('');

    if (!email.trim() || !password.trim()) {
      setLocalError('Completa el correo y la contraseña.');
      return;
    }

    if (isRegister && !name.trim()) {
      setLocalError('Introduce tu nombre de usuario para registrarte.');
      return;
    }

    const payload = isRegister
      ? { username: name.trim(), email: email.trim(), password }
      : { email: email.trim(), password };

    if (typeof onSubmit === 'function') {
      await onSubmit(payload, mode);
    }
  }

  const shownError = localError || error;

  return (
    <section
      aria-label={isRegister ? 'Registro de usuario' : 'Inicio de sesión'}
      className="space-card"
      style={{ width: 'min(420px, 100%)', margin: '1.5rem auto' }}
    >
      <h2 style={{ marginTop: 0, marginBottom: '1.1rem' }}>
        {isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
      </h2>

      <form onSubmit={handleSubmit} noValidate className="space-form" style={{ marginBottom: '1rem' }}>
        {isRegister && (
          <div className="space-field">
            <label htmlFor="auth-name">Nombre de usuario</label>
            <input
              id="auth-name"
              name="username"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre de usuario"
              autoComplete="username"
            />
          </div>
        )}

        <div className="space-field">
          <label htmlFor="auth-email">Correo electrónico</label>
          <input
            id="auth-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            autoComplete="email"
          />
        </div>

        <div className="space-field">
          <label htmlFor="auth-password">Contraseña</label>
          <input
            id="auth-password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </div>

        {shownError && (
          <p role="alert" className="space-error">
            {shownError}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? 'Procesando...'
            : isRegister
              ? 'Registrarse'
              : 'Iniciar sesión'}
        </button>
      </form>

      <div style={{ marginBottom: '0.85rem', textAlign: 'center' }}>
        <a href={GOOGLE_AUTH_URL}>
          {isRegister ? 'Registrarse con Google' : 'Continuar con Google'}
        </a>
      </div>

      <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
        {isRegister ? (
          <p style={{ margin: 0 }}>
            ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            ¿No tienes cuenta? <Link to="/register">Registrarse</Link>
          </p>
        )}
      </div>
    </section>
  );
}