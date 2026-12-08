import { useState } from 'react';
import { validateAuthForm } from '../utils/formValidators.js';

export default function AuthForm({
  mode = 'login',
  onSubmit,
  isSubmitting = false,
  serverError = '',
}) {
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);

    if (touched[name]) {
      const { errors: nextErrors } = validateAuthForm(nextValues, { mode });
      setErrors((prev) => ({ ...prev, [name]: nextErrors[name] || '' }));
    }
  }

  function handleBlur(e) {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const { errors: nextErrors } = validateAuthForm(values, { mode });
    setErrors((prev) => ({ ...prev, [name]: nextErrors[name] || '' }));
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });

    const { isValid, errors: validationErrors, sanitized } = validateAuthForm(values, { mode });
    setErrors(validationErrors);

    if (!isValid) {
      return;
    }

    await onSubmit?.(sanitized);
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate>
      {serverError ? (
        <p role="alert" className="form-error-banner">
          {serverError}
        </p>
      ) : null}

      {mode === 'register' && (
        <div className="form-field">
          <label htmlFor="auth-name">Nombre</label>
          <input
            id="auth-name"
            name="name"
            type="text"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'auth-name-error' : undefined}
            disabled={isSubmitting}
          />
          {errors.name && (
            <span id="auth-name-error" role="alert" className="field-error">
              {errors.name}
            </span>
          )}
        </div>
      )}

      <div className="form-field">
        <label htmlFor="auth-email">Correo electrónico</label>
        <input
          id="auth-email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'auth-email-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.email && (
          <span id="auth-email-error" role="alert" className="field-error">
            {errors.email}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="auth-password">Contraseña</label>
        <input
          id="auth-password"
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'auth-password-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.password && (
          <span id="auth-password-error" role="alert" className="field-error">
            {errors.password}
          </span>
        )}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting
          ? 'Procesando...'
          : mode === 'register'
            ? 'Crear cuenta'
            : 'Iniciar sesión'}
      </button>
    </form>
  );
}