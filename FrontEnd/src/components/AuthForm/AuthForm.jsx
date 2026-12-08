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
    <section aria-label={isRegister ? 'Registro de usuario' : 'Inicio de sesión'}>
      <h2>{isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</h2>

      <form onSubmit={handleSubmit} noValidate>
        {isRegister && (
          <div>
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

        <div>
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

        <div>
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

        {shownError && <p role="alert">{shownError}</p>}

        <button type="submit" disabled={loading}>
          {loading
            ? 'Procesando...'
            : isRegister
              ? 'Registrarse'
              : 'Iniciar sesión'}
        </button>
      </form>

      <div>
        <a href={GOOGLE_AUTH_URL}>
          {isRegister ? 'Registrarse con Google' : 'Continuar con Google'}
        </a>
      </div>

      <div>
        {isRegister ? (
          <p>
            ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
          </p>
        ) : (
          <p>
            ¿No tienes cuenta? <Link to="/register">Registrarse</Link>
          </p>
        )}
      </div>
    </section>
  );
}