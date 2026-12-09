export default function WelcomeScreen({ onFinish }) {
  return (
    <main
      aria-label="Pantalla de bienvenida"
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'grid',
        placeItems: 'center',
        padding: '1.5rem',
        textAlign: 'center',
      }}
    >
      <div
        className="space-card"
        style={{
          width: 'min(440px, 100%)',
          padding: '2.25rem 1.75rem',
          borderColor: 'var(--space-border-accent)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            width: '72px',
            height: '72px',
            margin: '0 auto 1.25rem',
            borderRadius: '999px',
            border: '2px solid rgba(129, 140, 248, 0.45)',
            boxShadow:
              '0 0 28px rgba(129, 140, 248, 0.35), inset 0 0 18px rgba(56, 189, 248, 0.25)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <span
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '999px',
              background: 'radial-gradient(circle, #fef08a 0%, #f59e0b 75%)',
              boxShadow: '0 0 16px rgba(251, 191, 36, 0.85)',
            }}
          />
        </div>

        <p
          style={{
            margin: '0 0 0.4rem',
            fontSize: '0.78rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--accent-secondary)',
          }}
        >
          Explorador espacial
        </p>

        <h1 style={{ margin: '0 0 0.6rem', fontSize: '2rem', letterSpacing: '0.02em' }}>
          CosmosVault
        </h1>

        <p style={{ margin: '0 0 1.5rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Navega entre galaxias, adéntrate en la Vía Láctea y explora planetas en 3D.
        </p>

        <div
          aria-hidden="true"
          style={{
            width: '100%',
            height: '4px',
            borderRadius: '999px',
            background: 'rgba(148, 163, 184, 0.18)',
            overflow: 'hidden',
            marginBottom: '1rem',
          }}
        >
          <div
            style={{
              height: '100%',
              width: '100%',
              background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
              transformOrigin: 'left center',
              animation: 'welcomeProgress 5s linear forwards',
            }}
          />
        </div>

        <style>{`
          @keyframes welcomeProgress {
            from { transform: scaleX(0); }
            to { transform: scaleX(1); }
          }
        `}</style>

        {typeof onFinish === 'function' && (
          <button type="button" onClick={onFinish} style={{ fontSize: '0.85rem' }}>
            Entrar ahora
          </button>
        )}
      </div>
    </main>
  );
}