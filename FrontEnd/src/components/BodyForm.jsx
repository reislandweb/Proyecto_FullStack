import { useState } from 'react';
import { validateBodyForm } from '../utils/formValidators.js';

function buildInitialValues(initialData) {
  return {
    name: initialData?.name ?? '',
    type: initialData?.type ?? '',
    description: initialData?.description ?? '',
    distance:
      initialData?.distance !== undefined && initialData?.distance !== null
        ? String(initialData.distance)
        : '',
    imageUrl: initialData?.imageUrl ?? '',
  };
}

export default function BodyForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = '',
}) {
  const [values, setValues] = useState(() => buildInitialValues(initialData));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);

    if (touched[name]) {
      const { errors: nextErrors } = validateBodyForm(nextValues);
      setErrors((prev) => ({ ...prev, [name]: nextErrors[name] || '' }));
    }
  }

  function handleBlur(e) {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const { errors: nextErrors } = validateBodyForm(values);
    setErrors((prev) => ({ ...prev, [name]: nextErrors[name] || '' }));
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setTouched({
      name: true,
      type: true,
      description: true,
      distance: true,
      imageUrl: true,
    });

    const { isValid, errors: validationErrors, sanitized } = validateBodyForm(values);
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

      <div className="form-field">
        <label htmlFor="body-name">Nombre del cuerpo celeste</label>
        <input
          id="body-name"
          name="name"
          type="text"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'body-name-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.name && (
          <span id="body-name-error" role="alert" className="field-error">
            {errors.name}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="body-type">Tipo</label>
        <input
          id="body-type"
          name="type"
          type="text"
          placeholder="Ej. Planeta, Estrella, Nebulosa"
          value={values.type}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.type)}
          aria-describedby={errors.type ? 'body-type-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.type && (
          <span id="body-type-error" role="alert" className="field-error">
            {errors.type}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="body-description">Descripción</label>
        <textarea
          id="body-description"
          name="description"
          rows={4}
          value={values.description}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'body-description-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.description && (
          <span id="body-description-error" role="alert" className="field-error">
            {errors.description}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="body-distance">Distancia (opcional)</label>
        <input
          id="body-distance"
          name="distance"
          type="text"
          value={values.distance}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.distance)}
          aria-describedby={errors.distance ? 'body-distance-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.distance && (
          <span id="body-distance-error" role="alert" className="field-error">
            {errors.distance}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="body-image-url">URL de imagen (opcional)</label>
        <input
          id="body-image-url"
          name="imageUrl"
          type="url"
          value={values.imageUrl}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.imageUrl)}
          aria-describedby={errors.imageUrl ? 'body-image-url-error' : undefined}
          disabled={isSubmitting}
        />
        {errors.imageUrl && (
          <span id="body-image-url-error" role="alert" className="field-error">
            {errors.imageUrl}
          </span>
        )}
      </div>

      <div className="form-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? 'Guardando...'
            : initialData
              ? 'Guardar cambios'
              : 'Crear cuerpo'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}