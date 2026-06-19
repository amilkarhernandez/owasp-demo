import React from 'react';

export default function ResponsePanel({ response, type, loading, error }) {
  const isVuln = type === 'vulnerable';

  const colors = isVuln
    ? { bg: '#1a0a0a', border: '#7f1d1d', label: '#ef4444', text: '#fca5a5', badge: '#dc2626' }
    : { bg: '#0a1a0a', border: '#14532d', label: '#22c55e', text: '#86efac', badge: '#16a34a' };

  const formatJson = (data) => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  };

  return (
    <div style={{ ...styles.panel, background: colors.bg, borderColor: colors.border }}>
      {/* Header */}
      <div style={{ ...styles.header, borderColor: colors.border }}>
        <div style={styles.headerLeft}>
          <span style={{ ...styles.badge, background: colors.badge }}>
            {isVuln ? '⚠️ VULNERABLE' : '✅ SECURE'}
          </span>
          <span style={{ ...styles.endpoint, color: colors.label }}>
            {isVuln ? '/api/vuln/...' : '/api/secure/...'}
          </span>
        </div>
        {(response || loading || error) && (
          <span style={{ ...styles.statusDot, background: error ? '#ef4444' : response ? colors.badge : '#6b7280' }} />
        )}
      </div>

      {/* Body */}
      <div style={styles.body}>
        {loading && (
          <div style={styles.loading}>
            <span style={styles.spinner}>⟳</span>
            <span style={{ color: '#6b7280' }}>Sending request...</span>
          </div>
        )}

        {!loading && !response && !error && (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>↑</div>
            <div style={{ color: '#4b5563', fontSize: '13px' }}>
              Click the button above to test this endpoint
            </div>
          </div>
        )}

        {!loading && error && (
          <div>
            <div style={styles.errorLabel}>Error Response:</div>
            <pre style={{ ...styles.pre, color: '#f87171' }}>{formatJson(error)}</pre>
          </div>
        )}

        {!loading && response && (
          <div>
            {response.injected && (
              <div style={styles.injectionAlert}>
                🚨 SQL Injection succeeded! Authentication completely bypassed.
              </div>
            )}
            {response.warning && (
              <div style={styles.warningBanner}>
                ⚠️ {response.warning}
              </div>
            )}
            <pre style={{ ...styles.pre, color: isVuln ? '#fca5a5' : '#86efac' }}>
              {formatJson(response)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  panel: {
    borderRadius: '10px', border: '1.5px solid', overflow: 'hidden',
    fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace"
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '10px 14px', borderBottom: '1px solid', background: 'rgba(255,255,255,0.03)'
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '10px' },
  badge: {
    padding: '3px 8px', borderRadius: '4px', fontSize: '10px',
    fontWeight: '700', color: '#fff', letterSpacing: '0.5px'
  },
  endpoint: { fontSize: '11px', fontFamily: 'monospace' },
  statusDot: { width: '8px', height: '8px', borderRadius: '50%' },
  body: { padding: '14px', minHeight: '120px' },
  loading: { display: 'flex', alignItems: 'center', gap: '10px', color: '#6b7280', fontSize: '13px' },
  spinner: { fontSize: '18px', animation: 'spin 1s linear infinite', display: 'inline-block', color: '#3b82f6' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80px', gap: '8px' },
  emptyIcon: { fontSize: '24px', color: '#374151' },
  errorLabel: { fontSize: '11px', fontWeight: '600', color: '#ef4444', marginBottom: '8px' },
  pre: { margin: 0, fontSize: '12px', lineHeight: '1.6', whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
  injectionAlert: {
    background: '#7f1d1d', border: '1px solid #991b1b', borderRadius: '6px',
    padding: '8px 12px', marginBottom: '10px', fontSize: '12px', color: '#fca5a5', fontFamily: 'sans-serif'
  },
  warningBanner: {
    background: '#431407', border: '1px solid #9a3412', borderRadius: '6px',
    padding: '8px 12px', marginBottom: '10px', fontSize: '12px', color: '#fdba74', fontFamily: 'sans-serif'
  }
};
