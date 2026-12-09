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

  const title = body.name || 'Cuerpo celeste';
  const bodyType = body.type || body.body_type || 'Cuerpo celeste';
  const description =
    body.details ||
    body.summary ||
    body.description ||
    'Explorando este cuerpo en el espacio.';
  const imageUrl = body.image_url || body.image || '';

  return (
    <aside
      aria-label={`Detalles de ${title}`}
      style={{
        position: 'fixed',
        top: '72px',
        right: '16px',
        width: 'min(360px, calc(100vw - 32px))',
        maxHeight: 'calc(100vh - 96px)',
        overflowY: 'auto',
        zIndex: 20,
        background: 'rgba(9, 14, 28, 0.88)',
        border: '1px solid rgba(129, 140, 248, 0.35)',
        borderRadius: '16px',
        padding: '16px',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 18px 40px rgba(0, 0, 0, 0.55)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '10px',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.75rem',
              color: '#38bdf8',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: '4px',
            }}
          >
            {bodyType}
          </span>
          <h2 style={{ margin: 0, fontSize: '1.35rem', lineHeight: 1.2 }}>{title}</h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar panel de información"
          style={{ padding: '0.35rem 0.65rem', fontSize: '0.875rem' }}
        >
          ✕
        </button>
      </div>

      {imageUrl && (
        <div style={{ marginBottom: '12px' }}>
          <img
            src={imageUrl}
            alt={title}
            style={{
              width: '100%',
              height: '150px',
              objectFit: 'cover',
              borderRadius: '10px',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              display: 'block',
            }}
          />
        </div>
      )}

      {loadingDetails ? (
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: '0 0 12px' }}>
          Cargando datos astronómicos...
        </p>
      ) : (
        <p
          style={{
            color: '#e2e8f0',
            fontSize: '0.92rem',
            lineHeight: 1.5,
            margin: '0 0 14px',
          }}
        >
          {description}
        </p>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: '8px',
          marginBottom: '14px',
          fontSize: '0.82rem',
        }}
      >
        {body.gravity && (
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(148, 163, 184, 0.16)',
              borderRadius: '10px',
              padding: '8px 10px',
            }}
          >
            <div style={{ color: '#94a3b8' }}>Gravedad</div>
            <strong>{body.gravity}</strong>
          </div>
        )}

        {body.temperatureC !== undefined && body.temperatureC !== null && (
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(148, 163, 184, 0.16)',
              borderRadius: '10px',
              padding: '8px 10px',
            }}
          >
            <div style={{ color: '#94a3b8' }}>Temperatura</div>
            <strong>{body.temperatureC} °C</strong>
          </div>
        )}

        {body.rotationPeriod && (
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(148, 163, 184, 0.16)',
              borderRadius: '10px',
              padding: '8px 10px',
            }}
          >
            <div style={{ color: '#94a3b8' }}>Rotación</div>
            <strong>{body.rotationPeriod}</strong>
          </div>
        )}

        {body.orbitPeriod && (
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(148, 163, 184, 0.16)',
              borderRadius: '10px',
              padding: '8px 10px',
            }}
          >
            <div style={{ color: '#94a3b8' }}>Órbita</div>
            <strong>{body.orbitPeriod}</strong>
          </div>
        )}
      </div>

      {isAuthenticated && typeof onToggleFavorite === 'function' && (
        <button
          type="button"
          onClick={() => onToggleFavorite(body)}
          disabled={isTogglingFavorite}
          style={{
            width: '100%',
            borderColor: isFavorite
              ? 'rgba(251, 191, 36, 0.6)'
              : 'rgba(129, 140, 248, 0.45)',
          }}
        >
          {isTogglingFavorite
            ? 'Guardando...'
            : isFavorite
              ? '★ Quitar de favoritos'
              : '☆ Guardar en favoritos'}
        </button>
      )}
    </aside>
  );
}