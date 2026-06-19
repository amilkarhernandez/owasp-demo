import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import { API } from '../config.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: 'alice', password: 'password123' });
  const [mode, setMode] = useState('secure'); // 'vulnerable' | 'secure'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResponse(null);

    const endpoint = mode === 'vulnerable' ? '/api/vuln/login' : '/api/secure/login';

    try {
      const { data } = await axios.post(`${API}${endpoint}`, form);
      setResponse(data);
      if (data.success) {
        localStorage.setItem('owasp_user', JSON.stringify({
          name: data.user?.name || form.username,
          username: data.user?.username || form.username,
          role: data.user?.role || 'user',
          token: data.token
        }));
        setTimeout(() => navigate('/dashboard'), 1200);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Background decoration */}
      <div style={styles.bgCircle1} />
      <div style={styles.bgCircle2} />

      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>🏦</div>
          <div>
            <div style={styles.logoName}>SecureBank™</div>
            <div style={styles.logoTagline}>OWASP Top 10 Educational Demo</div>
          </div>
        </div>

        <h1 style={styles.title}>Welcome back</h1>
        <p style={styles.subtitle}>Sign in to your account</p>

        {/* Mode Toggle */}
        <div style={styles.modeToggle}>
          <span style={styles.modeLabel}>🔓 Demo Mode:</span>
          <div style={styles.modeButtons}>
            <button
              onClick={() => setMode('secure')}
              style={{ ...styles.modeBtn, ...(mode === 'secure' ? styles.modeBtnActive : styles.modeBtnGreen) }}
            >
              ✅ Secure
            </button>
            <button
              onClick={() => setMode('vulnerable')}
              style={{ ...styles.modeBtn, ...(mode === 'vulnerable' ? styles.modeBtnActiveRed : styles.modeBtnRed) }}
            >
              ⚠️ Vulnerable
            </button>
          </div>
        </div>

        {mode === 'vulnerable' && (
          <div style={styles.vulnBanner}>
            <strong>⚠️ Vulnerable mode:</strong> 
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Username</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter your username"
              autoComplete="username"
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div style={styles.errorBox}>
              ❌ {error}
            </div>
          )}

          {response && response.success && (
            <div style={response.injected ? styles.injectedBox : styles.successBox}>
              {response.injected ? '🚨 SQL Injection successful! Redirecting...' : '✅ Login successful! Redirecting...'}
            </div>
          )}

          <button type="submit" disabled={loading} style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}>
            {loading ? '⏳ Signing in...' : '→ Sign In'}
          </button>
        </form>

        {/* Hint */}
        <p style={styles.hint}>
          Demo credentials: <code style={styles.code}>alice / password123</code>
        </p>

        {/* Response preview */}
        {response && (
          <div style={styles.responsePreview}>
            <div style={styles.responseLabel}>API Response:</div>
            <pre style={styles.responseCode}>{JSON.stringify(response, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0a1628 0%, #1e3a5f 50%, #0f2040 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    position: 'relative',
    overflow: 'hidden'
  },
  bgCircle1: {
    position: 'absolute', top: '-100px', right: '-100px',
    width: '400px', height: '400px', borderRadius: '50%',
    background: 'rgba(37, 99, 235, 0.1)', pointerEvents: 'none'
  },
  bgCircle2: {
    position: 'absolute', bottom: '-150px', left: '-100px',
    width: '500px', height: '500px', borderRadius: '50%',
    background: 'rgba(0, 200, 255, 0.05)', pointerEvents: 'none'
  },
  card: {
    background: '#fff',
    borderRadius: '20px',
    padding: '40px',
    width: '100%',
    maxWidth: '460px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
    position: 'relative',
    zIndex: 1
  },
  logoWrap: { display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px' },
  logoIcon: { fontSize: '40px', lineHeight: 1 },
  logoName: { fontSize: '22px', fontWeight: '800', color: '#0a1628', letterSpacing: '-0.5px' },
  logoTagline: { fontSize: '11px', color: '#6b7280', letterSpacing: '0.5px', marginTop: '2px' },
  title: { fontSize: '26px', fontWeight: '700', color: '#111827', marginBottom: '6px' },
  subtitle: { fontSize: '15px', color: '#6b7280', marginBottom: '24px' },
  modeToggle: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: '#f9fafb', borderRadius: '10px', padding: '10px 14px',
    marginBottom: '16px', flexWrap: 'wrap'
  },
  modeLabel: { fontSize: '13px', fontWeight: '600', color: '#374151' },
  modeButtons: { display: 'flex', gap: '6px' },
  modeBtn: {
    padding: '5px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: '600',
    cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.15s'
  },
  modeBtnActive: { background: '#22c55e', color: '#fff', border: '2px solid #16a34a' },
  modeBtnGreen: { background: '#f0fdf4', color: '#15803d', border: '2px solid #bbf7d0' },
  modeBtnActiveRed: { background: '#ef4444', color: '#fff', border: '2px solid #dc2626' },
  modeBtnRed: { background: '#fef2f2', color: '#991b1b', border: '2px solid #fecaca' },
  vulnBanner: {
    background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '8px',
    padding: '10px 14px', fontSize: '13px', color: '#92400e', marginBottom: '16px', lineHeight: '1.5'
  },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#374151' },
  input: {
    padding: '11px 14px', borderRadius: '8px', border: '1.5px solid #e5e7eb',
    fontSize: '15px', color: '#111827', outline: 'none', transition: 'border-color 0.15s',
    background: '#fafafa'
  },
  errorBox: {
    background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px',
    padding: '10px 14px', fontSize: '14px', color: '#991b1b'
  },
  successBox: {
    background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px',
    padding: '10px 14px', fontSize: '14px', color: '#15803d', fontWeight: '600'
  },
  injectedBox: {
    background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '8px',
    padding: '10px 14px', fontSize: '14px', color: '#92400e', fontWeight: '600'
  },
  submitBtn: {
    padding: '13px', borderRadius: '10px',
    background: 'linear-gradient(135deg, #1e3a5f, #2563eb)',
    color: '#fff', fontWeight: '700', fontSize: '16px',
    border: 'none', cursor: 'pointer', marginTop: '4px',
    transition: 'opacity 0.15s, transform 0.1s',
    letterSpacing: '0.3px'
  },
  hint: { fontSize: '13px', color: '#9ca3af', marginTop: '16px', textAlign: 'center' },
  code: { background: '#f3f4f6', padding: '1px 6px', borderRadius: '4px', fontFamily: 'monospace', fontSize: '12px', color: '#1e40af' },
  responsePreview: {
    marginTop: '20px', border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden'
  },
  responseLabel: {
    padding: '8px 14px', background: '#f3f4f6', fontSize: '12px',
    fontWeight: '600', color: '#374151', borderBottom: '1px solid #e5e7eb'
  },
  responseCode: {
    padding: '12px 14px', fontSize: '11px', color: '#374151',
    fontFamily: 'monospace', overflowX: 'auto', maxHeight: '160px',
    overflowY: 'auto', background: '#fafafa', margin: 0
  }
};
