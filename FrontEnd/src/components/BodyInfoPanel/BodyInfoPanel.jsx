export default function BodyInfoPanel({
  body,
  onClose,
  isAuthenticated = false,
  isFavorite = false,
  onToggleFavorite,
  isTogglingFavorite = false,
  loadingDetails = false,
}) {
  if (!body) return null;

  return (
    <aside aria-label={`Información de ${body.name}`}>
      <div>
        <h2>{body.name}</h2>
        <button type="button" onClick={onClose}>
          Cerrar
        </button>
      </div>

      {body.image_url && (
        <img src={body.image_url} alt={body.name} width="180" />
      )}

      {loadingDetails && <p>Cargando datos astronómicos...</p>}

      {body.type && (
        <p>
          <strong>Tipo:</strong> {body.type}
        </p>
      )}

      {body.gravity !== undefined && body.gravity !== null && body.gravity !== '' && (
        <p>
          <strong>Gravedad:</strong> {body.gravity} m/s²
        </p>
      )}

      {body.temperatureC !== undefined && body.temperatureC !== null && body.temperatureC !== '' && (
        <p>
          <strong>Temperatura media:</strong> {body.temperatureC} °C
        </p>
      )}

      {body.rotationPeriod && (
        <p>
          <strong>Rotación:</strong> {body.rotationPeriod}
        </p>
      )}

      {body.orbitPeriod && (
        <p>
          <strong>Órbita:</strong> {body.orbitPeriod}
        </p>
      )}

      {body.moonsList && (
        <p>
          <strong>Lunas:</strong> {body.moonsList}
        </p>
      )}

      {body.distance !== undefined && body.distance !== null && body.distance !== '' && (
        <p>
          <strong>Distancia orbital (3D):</strong> {body.distance}
        </p>
      )}

      {body.summary && <p>{body.summary}</p>}
      {body.details && <p>{body.details}</p>}

      {body.moon && (
        <div>
          <h3>Satélite principal: {body.moon.name}</h3>
          <p>{body.moon.summary}</p>
        </div>
      )}

      {isAuthenticated && typeof onToggleFavorite === 'function' ? (
        <button
          type="button"
          onClick={() => onToggleFavorite(body)}
          disabled={isTogglingFavorite}
        >
          {isTogglingFavorite
            ? 'Guardando...'
            : isFavorite
              ? 'Quitar de favoritos'
              : 'Añadir a favoritos'}
        </button>
      ) : (
        <p>Inicia sesión o regístrate para guardar favoritos o crear nuevos cuerpos.</p>
      )}
    </aside>
  );
}