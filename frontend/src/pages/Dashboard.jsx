import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import VulnCard from '../components/VulnCard.jsx';
import VulnerabilityDemo from './VulnerabilityDemo.jsx';
import { owaspList } from '../data/owaspData.js';

export default function Dashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('owasp_user');
    if (!stored) { navigate('/'); return; }
    setUser(JSON.parse(stored));
  }, []);

  const activeVuln = owaspList.find(v => v.id === id) || null;

  const severityCounts = {
    critical: owaspList.filter(v => v.severity === 'critical').length,
    high: owaspList.filter(v => v.severity === 'high').length,
    medium: owaspList.filter(v => v.severity === 'medium').length,
  };

  return (
    <div style={styles.shell}>
      <Navbar user={user} />

      <div style={styles.body}>
        {/* Sidebar */}
        <aside style={{ ...styles.sidebar, width: sidebarOpen ? '260px' : '0', overflow: sidebarOpen ? 'visible' : 'hidden' }}>
          <div style={styles.sidebarInner}>
            {/* User card */}
            {user && (
              <div style={styles.userCard}>
                <div style={styles.userAvatar}>{user.name?.[0] || 'U'}</div>
                <div>
                  <div style={styles.userName}>{user.name}</div>
                  <div style={styles.userBalance}>$12,450.75</div>
                </div>
              </div>
            )}

            {/* Stats */}
            <div style={styles.statsRow}>
              <div style={{ ...styles.statBadge, background: '#3f0a0a', color: '#f87171' }}>
                <span style={styles.statNum}>{severityCounts.critical}</span>
                <span style={styles.statLabel}>Critical</span>
              </div>
              <div style={{ ...styles.statBadge, background: '#3f1c0a', color: '#fdba74' }}>
                <span style={styles.statNum}>{severityCounts.high}</span>
                <span style={styles.statLabel}>High</span>
              </div>
              <div style={{ ...styles.statBadge, background: '#3f3a0a', color: '#fde68a' }}>
                <span style={styles.statNum}>{severityCounts.medium}</span>
                <span style={styles.statLabel}>Medium</span>
              </div>
            </div>

            <div style={styles.sectionLabel}>OWASP TOP 10 VULNERABILITIES</div>

            {/* Vuln list */}
            <div style={styles.vulnList}>
              {owaspList.map(vuln => (
                <VulnCard key={vuln.id} vuln={vuln} />
              ))}
            </div>

            {/* Footer */}
            <div style={styles.sidebarFooter}>
              <div style={styles.footerBadge}>⚠️ Educational Purpose Only</div>
              <div style={styles.footerText}>Never use vulnerable patterns in production</div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main style={styles.main}>
          {!activeVuln ? (
            <WelcomeScreen user={user} onSelect={(id) => navigate(`/dashboard/owasp/${id}`)} />
          ) : (
            <VulnerabilityDemo vuln={activeVuln} />
          )}
        </main>
      </div>
    </div>
  );
}

function WelcomeScreen({ user, onSelect }) {
  return (
    <div style={wStyles.page}>
      {/* Hero */}
      <div style={wStyles.hero}>
        <div style={wStyles.heroIcon}>🏦</div>
        <h1 style={wStyles.heroTitle}>
          Welcome back, {user?.name?.split(' ')[0] || 'there'}!
        </h1>
        <p style={wStyles.heroSubtitle}>
          Explore the OWASP Top 10 vulnerabilities through interactive, hands-on demos.
          Each module has a live vulnerable endpoint and its secure counterpart.
        </p>
        <div style={wStyles.heroStats}>
          <div style={wStyles.heroStat}>
            <span style={wStyles.heroStatNum}>10</span>
            <span style={wStyles.heroStatLabel}>Vulnerabilities</span>
          </div>
          <div style={wStyles.heroDivider} />
          <div style={wStyles.heroStat}>
            <span style={wStyles.heroStatNum}>20</span>
            <span style={wStyles.heroStatLabel}>Live Endpoints</span>
          </div>
          <div style={wStyles.heroDivider} />
          <div style={wStyles.heroStat}>
            <span style={wStyles.heroStatNum}>100%</span>
            <span style={wStyles.heroStatLabel}>Interactive</span>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={wStyles.grid}>
        {owaspList.map(vuln => {
          const colors = {
            critical: { border: '#fecaca', bg: '#fef2f2', badge: '#ef4444' },
            high:     { border: '#fed7aa', bg: '#fff7ed', badge: '#f97316' },
            medium:   { border: '#fef08a', bg: '#fefce8', badge: '#eab308' },
          };
          const c = colors[vuln.severity] || colors.medium;
          return (
            <button
              key={vuln.id}
              onClick={() => onSelect(vuln.id)}
              style={{ ...wStyles.card, borderColor: c.border, background: '#fff' }}
            >
              <div style={wStyles.cardTop}>
                <span style={wStyles.cardIcon}>{vuln.icon}</span>
                <div>
                  <span style={wStyles.cardCode}>{vuln.code}</span>
                  <span style={{ ...wStyles.cardBadge, background: c.badge }}>{vuln.severity}</span>
                </div>
              </div>
              <div style={wStyles.cardTitle}>{vuln.title}</div>
              <div style={wStyles.cardSub}>{vuln.subtitle}</div>
              <div style={wStyles.cardExplore}>Explore →</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  shell: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' },
  body: { display: 'flex', flex: 1, overflow: 'hidden' },
  sidebar: {
    background: '#0f2040', borderRight: '1px solid rgba(255,255,255,0.06)',
    flexShrink: 0, transition: 'width 0.25s', display: 'flex', flexDirection: 'column',
    overflow: 'hidden'
  },
  sidebarInner: {
    width: '260px', height: '100%', overflowY: 'auto', display: 'flex',
    flexDirection: 'column', padding: '16px 12px'
  },
  userCard: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: 'rgba(255,255,255,0.07)', borderRadius: '10px',
    padding: '12px 14px', marginBottom: '12px'
  },
  userAvatar: {
    width: '36px', height: '36px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #2563eb, #00c8ff)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '15px', fontWeight: '700', color: '#fff', flexShrink: 0
  },
  userName: { fontSize: '13px', fontWeight: '600', color: '#e2e8f0' },
  userBalance: { fontSize: '12px', color: '#60a5fa', marginTop: '2px', fontWeight: '600' },
  statsRow: { display: 'flex', gap: '6px', marginBottom: '14px' },
  statBadge: { flex: 1, borderRadius: '8px', padding: '8px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' },
  statNum: { fontSize: '18px', fontWeight: '800', lineHeight: 1 },
  statLabel: { fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.5px', opacity: 0.7 },
  sectionLabel: { fontSize: '10px', fontWeight: '700', color: 'rgba(255,255,255,0.3)', letterSpacing: '1px', textTransform: 'uppercase', padding: '0 2px', marginBottom: '8px' },
  vulnList: { flex: 1 },
  sidebarFooter: { marginTop: '12px', padding: '10px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)' },
  footerBadge: { fontSize: '11px', fontWeight: '700', color: '#f87171', marginBottom: '4px' },
  footerText: { fontSize: '10px', color: 'rgba(255,255,255,0.4)', lineHeight: '1.4' },
  main: { flex: 1, overflowY: 'auto', background: '#f8fafc' }
};

const wStyles = {
  page: { padding: '32px', maxWidth: '1100px', margin: '0 auto' },
  hero: {
    background: 'linear-gradient(135deg, #0a1628 0%, #1e3a5f 100%)',
    borderRadius: '20px', padding: '40px', marginBottom: '28px', color: '#fff',
    textAlign: 'center', boxShadow: '0 10px 30px rgba(10,22,40,0.3)'
  },
  heroIcon: { fontSize: '48px', marginBottom: '16px' },
  heroTitle: { fontSize: '28px', fontWeight: '800', marginBottom: '12px', color: '#fff' },
  heroSubtitle: { fontSize: '15px', color: 'rgba(255,255,255,0.65)', maxWidth: '600px', margin: '0 auto 24px', lineHeight: '1.65' },
  heroStats: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '32px' },
  heroStat: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' },
  heroStatNum: { fontSize: '28px', fontWeight: '800', color: '#60a5fa' },
  heroStatLabel: { fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  heroDivider: { width: '1px', height: '40px', background: 'rgba(255,255,255,0.15)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '14px' },
  card: {
    borderRadius: '14px', border: '1.5px solid', padding: '18px',
    textAlign: 'left', cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  cardTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' },
  cardIcon: { fontSize: '24px' },
  cardCode: { display: 'block', fontSize: '10px', fontWeight: '700', color: '#9ca3af', fontFamily: 'monospace' },
  cardBadge: {
    display: 'block', fontSize: '9px', color: '#fff', padding: '1px 6px',
    borderRadius: '4px', fontWeight: '700', textTransform: 'uppercase',
    letterSpacing: '0.5px', marginTop: '3px', width: 'fit-content'
  },
  cardTitle: { fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '4px' },
  cardSub: { fontSize: '12px', color: '#6b7280', marginBottom: '12px' },
  cardExplore: { fontSize: '12px', fontWeight: '600', color: '#2563eb' }
};
