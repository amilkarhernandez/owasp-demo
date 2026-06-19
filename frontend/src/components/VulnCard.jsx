import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const severityColors = {
  critical: { bg: '#fef2f2', border: '#fecaca', text: '#dc2626', badge: '#ef4444' },
  high:     { bg: '#fff7ed', border: '#fed7aa', text: '#d97706', badge: '#f97316' },
  medium:   { bg: '#fefce8', border: '#fef08a', text: '#ca8a04', badge: '#eab308' },
  low:      { bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d', badge: '#22c55e' }
};

export default function VulnCard({ vuln }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isActive = id === vuln.id;
  const colors = severityColors[vuln.severity] || severityColors.medium;

  return (
    <button
      onClick={() => navigate(`/dashboard/owasp/${vuln.id}`)}
      style={{
        ...styles.card,
        background: isActive ? 'rgba(37,99,235,0.15)' : 'transparent',
        borderColor: isActive ? '#3b82f6' : 'transparent',
      }}
    >
      <div style={styles.row}>
        <span style={styles.icon}>{vuln.icon}</span>
        <div style={styles.content}>
          <div style={styles.top}>
            <span style={styles.code}>{vuln.code}</span>
            <span style={{
              ...styles.severity,
              background: colors.badge,
            }}>
              {vuln.severity}
            </span>
          </div>
          <div style={{ ...styles.title, color: isActive ? '#60a5fa' : '#e2e8f0' }}>{vuln.title}</div>
          <div style={styles.subtitle}>{vuln.subtitle}</div>
        </div>
      </div>
    </button>
  );
}

const styles = {
  card: {
    width: '100%', display: 'block', padding: '12px 14px',
    border: '1.5px solid transparent', borderRadius: '10px',
    cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
    marginBottom: '4px'
  },
  row: { display: 'flex', alignItems: 'flex-start', gap: '10px' },
  icon: { fontSize: '20px', marginTop: '2px', flexShrink: 0 },
  content: { flex: 1, minWidth: 0 },
  top: { display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' },
  code: {
    fontSize: '10px', fontWeight: '700', color: 'rgba(255,255,255,0.4)',
    fontFamily: 'monospace', letterSpacing: '0.5px'
  },
  severity: {
    fontSize: '9px', fontWeight: '700', color: '#fff', padding: '1px 6px',
    borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.5px'
  },
  title: { fontSize: '13px', fontWeight: '600', color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  subtitle: { fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '1px' }
};
