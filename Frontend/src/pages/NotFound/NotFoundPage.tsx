interface NotFoundPageProps {
  onGoHome: () => void
}

export function NotFoundPage({ onGoHome }: NotFoundPageProps) {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
        background: '#f8fafc',
        color: '#0f172a',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          maxWidth: '400px',
          width: '100%',
          padding: '28px',
          borderRadius: '16px',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          textAlign: 'center',
        }}
      >
        <h1 style={{ margin: '0 0 8px', fontSize: '22px', fontWeight: 700 }}>
          Page Not Found
        </h1>
        <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#475569' }}>
          The page you requested does not exist.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          style={{
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            background: '#0f766e',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Back to Home
        </button>
      </div>
    </main>
  )
}
