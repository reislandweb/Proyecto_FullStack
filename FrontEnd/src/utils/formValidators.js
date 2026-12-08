const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;
const BODY_NAME_REGEX = /^[\p{L}\p{N}\s\-'.()]{2,80}$/u;
const BODY_TYPE_REGEX = /^[\p{L}\s-]{2,40}$/u;
const NUMBER_OR_EMPTY_REGEX = /^-?\d+(\.\d+)?$/;

export function sanitizeText(value, { collapseSpaces = true } = {}) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return collapseSpaces ? trimmed.replace(/\s+/g, ' ') : trimmed;
}

export function sanitizeEmail(value) {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase();
}

export function validateAuthForm(values, { mode = 'login' } = {}) {
  const sanitized = {
    name: sanitizeText(values.name || ''),
    email: sanitizeEmail(values.email || ''),
    password: typeof values.password === 'string' ? values.password.trim() : '',
  };

  const errors = {};

  if (mode === 'register' && !sanitized.name) {
    errors.name = 'El nombre es obligatorio.';
  }

  if (!sanitized.email) {
    errors.email = 'El correo electrónico es obligatorio.';
  } else if (!EMAIL_REGEX.test(sanitized.email)) {
    errors.email = 'Introduce un correo electrónico válido (debe incluir "@" y dominio).';
  }

  if (!sanitized.password) {
    errors.password = 'La contraseña no puede estar vacía ni contener solo espacios.';
  } else if (mode === 'register' && !PASSWORD_REGEX.test(sanitized.password)) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres, una letra y un número.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}

export function validateBodyForm(values) {
  const sanitized = {
    name: sanitizeText(values.name || ''),
    type: sanitizeText(values.type || ''),
    description: sanitizeText(values.description || '', { collapseSpaces: false }),
    distance: sanitizeText(values.distance || ''),
    imageUrl: sanitizeText(values.imageUrl || '', { collapseSpaces: false }),
  };

  const errors = {};

  if (!sanitized.name) {
    errors.name = 'El nombre del cuerpo celeste es obligatorio.';
  } else if (!BODY_NAME_REGEX.test(sanitized.name)) {
    errors.name = 'Usa entre 2 y 80 caracteres válidos en el nombre.';
  }

  if (!sanitized.type) {
    errors.type = 'El tipo o categoría del cuerpo es obligatorio.';
  } else if (!BODY_TYPE_REGEX.test(sanitized.type)) {
    errors.type = 'El tipo debe tener entre 2 y 40 letras.';
  }

  if (!sanitized.description) {
    errors.description = 'La descripción es obligatoria.';
  } else if (sanitized.description.length < 10) {
    errors.description = 'La descripción debe tener al menos 10 caracteres útiles.';
  }

  if (sanitized.distance && !NUMBER_OR_EMPTY_REGEX.test(sanitized.distance)) {
    errors.distance = 'La distancia debe ser un número válido (ej. 4.2 o 1500).';
  }

  if (sanitized.imageUrl) {
    try {
      const parsed = new URL(sanitized.imageUrl);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        errors.imageUrl = 'La URL de imagen debe usar http o https.';
      }
    } catch {
      errors.imageUrl = 'Introduce una URL de imagen válida.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}