import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ user }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('owasp_user');
    navigate('/');
  };

  return (
    <header style={styles.nav}>
      <div style={styles.left}>
        <span style={styles.logo}>🏦</span>
        <div>
          <span style={styles.brand}>SecureBank™</span>
          <span style={styles.tagline}>OWASP Top 10 Demo</span>
        </div>
      </div>
      <div style={styles.right}>
        {user && (
          <>
            <div style={styles.userBadge}>
              <div style={styles.avatar}>{user.name?.[0] || 'U'}</div>
              <div style={styles.userInfo}>
                <span style={styles.userName}>{user.name}</span>
                <span style={styles.userRole}>{user.role}</span>
              </div>
            </div>
            <button onClick={handleLogout} style={styles.logoutBtn}>
              ↩ Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
}

const styles = {
  nav: {
    height: '60px',
    background: '#0a1628',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    flexShrink: 0
  },
  left: { display: 'flex', alignItems: 'center', gap: '12px' },
  logo: { fontSize: '28px' },
  brand: { display: 'block', fontSize: '18px', fontWeight: '800', color: '#fff', letterSpacing: '-0.3px' },
  tagline: { display: 'block', fontSize: '10px', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.5px', marginTop: '1px' },
  right: { display: 'flex', alignItems: 'center', gap: '16px' },
  userBadge: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: {
    width: '34px', height: '34px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #2563eb, #00c8ff)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '14px', fontWeight: '700', color: '#fff'
  },
  userInfo: { display: 'flex', flexDirection: 'column' },
  userName: { fontSize: '13px', fontWeight: '600', color: '#fff' },
  userRole: {
    fontSize: '10px', color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase', letterSpacing: '0.5px'
  },
  logoutBtn: {
    padding: '7px 14px', borderRadius: '7px',
    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
    color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: '600',
    cursor: 'pointer', transition: 'background 0.15s'
  }
};
