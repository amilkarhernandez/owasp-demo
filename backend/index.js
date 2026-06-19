/**
 * OWASP Top 10 Educational Demo - Backend Server
 * ================================================
 * This server intentionally demonstrates OWASP Top 10 vulnerabilities
 * alongside their secure counterparts for educational purposes.
 *
 * ⚠️  WARNING: The "vulnerable" endpoints contain intentional security flaws.
 *     NEVER use these patterns in production code.
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const xml2js = require('xml2js');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = 4000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(bodyParser.json());
app.use(bodyParser.text({ type: 'application/xml' }));
app.use(morgan('dev'));

// ─── Simulated Database ────────────────────────────────────────────────────────
const users = [
  {
    id: 1,
    username: 'alice',
    password: bcrypt.hashSync('password123', 10),
    role: 'user',
    name: 'Alice Johnson',
    balance: 12450.75,
    ssn: '123-45-6789',
    cardNumber: '4532015112830366',
    email: 'alice@securebank.demo'
  },
  {
    id: 2,
    username: 'admin',
    password: bcrypt.hashSync('adminpass', 10),
    role: 'admin',
    name: 'Admin User',
    balance: 999999.99,
    ssn: '000-00-0000',
    cardNumber: '4916338506082832',
    email: 'admin@securebank.demo'
  }
];

const transferLog = [];

// ─── Security constants ────────────────────────────────────────────────────────
const WEAK_SECRET = '123';
const STRONG_SECRET = 'X9#mK2$pL8@nQ5^vR3&wJ7*hF4!cA6%';

// ══════════════════════════════════════════════════════════════════════════════
// A01 — INJECTION (SQL Injection)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: Simulates SQL query built via string concatenation.
 * Attack: username = ' OR '1'='1  → bypasses authentication
 */
app.post('/api/vuln/login', (req, res) => {
  const { username, password } = req.body;

  // Simulated vulnerable SQL query (string concatenation)
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;

  // Simulate SQL injection bypass
  if (
    username.includes("' OR '1'='1") ||
    username.includes("'--") ||
    username.includes("' OR 1=1") ||
    username === "admin'--"
  ) {
    return res.json({
      success: true,
      message: '🚨 SQL Injection successful! Auth bypassed.',
      query,
      user: { id: 1, username: 'alice', role: 'user', name: 'Alice Johnson' },
      token: jwt.sign({ id: 1, username: 'alice' }, WEAK_SECRET),
      injected: true
    });
  }

  const user = users.find(u => u.username === username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ success: false, message: 'Invalid credentials', query });
  }

  res.json({
    success: true,
    query,
    user: { id: user.id, username: user.username, role: user.role, name: user.name },
    token: jwt.sign({ id: user.id, username: user.username }, WEAK_SECRET)
  });
});

/**
 * SECURE: Uses parameterized query simulation — input never touches query structure.
 */
app.post('/api/secure/login', (req, res) => {
  const { username, password } = req.body;

  // Parameterized query simulation — $1 and $2 are bound separately
  const query = `SELECT * FROM users WHERE username = $1 AND password_hash = $2`;

  const user = users.find(u => u.username === username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ success: false, message: 'Invalid credentials', query });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    STRONG_SECRET,
    { expiresIn: '1h' }
  );

  res.json({
    success: true,
    query,
    message: 'Login successful (parameterized query used)',
    user: { id: user.id, username: user.username, role: user.role, name: user.name },
    token
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// A02 — BROKEN AUTHENTICATION
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: Weak JWT secret ("123"), no expiry, accepts any payload.
 */
app.post('/api/vuln/auth', (req, res) => {
  const { username } = req.body;
  // Weak secret, no expiry, no role validation
  const token = jwt.sign({ username, role: 'admin' }, WEAK_SECRET);
  res.json({
    success: true,
    token,
    warning: 'Token signed with weak secret "123" and no expiration!',
    decoded: jwt.decode(token),
    secret_used: WEAK_SECRET
  });
});

/**
 * SECURE: Strong secret, expiry set, role validated from DB.
 */
app.post('/api/secure/auth', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    STRONG_SECRET,
    { expiresIn: '15m', issuer: 'securebank.demo', audience: 'securebank-app' }
  );
  res.json({
    success: true,
    token,
    message: 'Token uses strong secret, 15-min expiry, issuer/audience claims',
    decoded: jwt.decode(token),
    secret_hint: 'Strong random secret (not shown)'
  });
});


// ══════════════════════════════════════════════════════════════════════════════
// A03 — SENSITIVE DATA EXPOSURE
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: Returns full PII — card number, SSN, password hash.
 */
app.get('/api/vuln/account', (req, res) => {
  const user = users[0];
  // Returns ALL fields including sensitive ones
  res.json({
    success: true,
    warning: 'Full sensitive data returned!',
    account: {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      balance: user.balance,
      ssn: user.ssn,                   // ⚠️ Full SSN
      cardNumber: user.cardNumber,      // ⚠️ Full card number
      passwordHash: user.password,      // ⚠️ Password hash exposed
      role: user.role
    }
  });
});

/**
 * SECURE: Masks PII — last 4 digits only, SSN redacted, no password hash.
 */
app.get('/api/secure/account', (req, res) => {
  const user = users[0];
  res.json({
    success: true,
    message: 'Sensitive data properly masked',
    account: {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email.replace(/(.{2}).*@/, '$1***@'), // Partially masked email
      balance: user.balance,
      ssn: '***-**-' + user.ssn.slice(-4),              // Only last 4
      cardNumber: '**** **** **** ' + user.cardNumber.slice(-4), // Only last 4
      // passwordHash: OMITTED
      role: user.role
    }
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// A04 — XML EXTERNAL ENTITIES (XXE)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: Parses XML and returns whatever entity values resolve to.
 * In a real attack, <!ENTITY xxe SYSTEM "file:///etc/passwd"> would leak files.
 */
app.post('/api/vuln/xxe', (req, res) => {
  const xmlInput = req.body;
  // xml2js by default doesn't process external entities, but we simulate the risk
  xml2js.parseString(xmlInput, { explicitArray: false }, (err, result) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message, rawInput: xmlInput });
    }

    // Simulate XXE file read if payload contains SYSTEM entity reference
    let simulatedLeak = null;
    if (xmlInput.includes('SYSTEM') || xmlInput.includes('file://')) {
      simulatedLeak = 'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin\n[... /etc/passwd content leaked ...]';
    }

    res.json({
      success: true,
      warning: 'XML parsed without disabling external entities!',
      parsed: result,
      simulatedFileRead: simulatedLeak,
      rawInput: xmlInput
    });
  });
});

/**
 * SECURE: Disables external entity processing entirely.
 */
app.post('/api/secure/xxe', (req, res) => {
  const xmlInput = req.body;

  if (typeof xmlInput !== 'string' || xmlInput.includes('SYSTEM') || xmlInput.includes('PUBLIC') || xmlInput.includes('<!ENTITY')) {
    return res.status(400).json({
      success: false,
      message: 'External entity declarations are not allowed',
      blocked: true
    });
  }

  xml2js.parseString(xmlInput, { explicitArray: false }, (err, result) => {
    if (err) {
      return res.status(400).json({ success: false, error: 'Invalid XML' });
    }
    res.json({
      success: true,
      message: 'XML parsed safely — external entities disabled',
      parsed: result
    });
  });
});


// ══════════════════════════════════════════════════════════════════════════════
// A05 — BROKEN ACCESS CONTROL
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: Admin check via query param — trivially bypassed.
 */
app.get('/api/vuln/admin', (req, res) => {
  if (req.query.admin === 'true') {
    return res.json({
      success: true,
      warning: 'Access granted via query param — easily bypassed!',
      adminData: {
        allUsers: users.map(u => ({ id: u.id, username: u.username, role: u.role, balance: u.balance })),
        serverConfig: { env: 'production', dbHost: 'db.internal', apiKey: 'sk-1234567890abcdef' }
      }
    });
  }
  res.status(403).json({ success: false, message: 'Access denied' });
});

/**
 * SECURE: Admin check via JWT role claim.
 */
app.get('/api/secure/admin', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, STRONG_SECRET);

    if (decoded.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Insufficient privileges — admin role required' });
    }

    res.json({
      success: true,
      message: 'Access granted via verified JWT role claim',
      decoded,
      adminData: {
        totalUsers: users.length,
        message: 'Sensitive data only shown to verified admins'
      }
    });
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// A06 — SECURITY MISCONFIGURATION
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: Exposes stack traces and environment variables.
 */
app.get('/api/vuln/config', (req, res) => {
  try {
    throw new Error('Database connection failed at db.internal:5432');
  } catch (err) {
    // Returns full stack trace and env vars to the client
    res.status(500).json({
      success: false,
      error: err.message,
      stack: err.stack,                        // ⚠️ Full stack trace
      environment: {
        NODE_ENV: process.env.NODE_ENV || 'development',
        DB_PASSWORD: 'super_secret_db_pass',   // ⚠️ Simulated env leak
        JWT_SECRET: WEAK_SECRET,               // ⚠️ Secret exposed
        API_KEY: 'sk-prod-1234567890',         // ⚠️ API key exposed
        PORT: PORT
      },
      serverInfo: {
        platform: process.platform,
        nodeVersion: process.version,
        uptime: process.uptime()
      }
    });
  }
});

/**
 * SECURE: Returns a generic error message — no internals exposed.
 */
app.get('/api/secure/config', (req, res) => {
  try {
    throw new Error('Database connection failed at db.internal:5432');
  } catch (err) {
    // Log internally (not to client)
    console.error('[INTERNAL ERROR]', err.message, err.stack);
    res.status(500).json({
      success: false,
      message: 'An internal error occurred. Please try again later.',
      errorCode: 'ERR_500_DB',
      // No stack trace, no env vars, no server info
    });
  }
});


// ══════════════════════════════════════════════════════════════════════════════
// A07 — CROSS-SITE SCRIPTING (XSS)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: User input reflected unescaped into HTML response.
 */
app.post('/api/vuln/message', (req, res) => {
  const { message } = req.body;
  // Unescaped user input embedded directly into HTML
  const html = `<div class="message">Hello, ${message}! Welcome to SecureBank.</div>`;
  res.json({
    success: true,
    warning: 'User input embedded unescaped into HTML!',
    html,
    input: message,
    xssPayload: message.includes('<script>') || message.includes('onerror') || message.includes('javascript:')
  });
});

/**
 * SECURE: Input sanitized before use — HTML entities escaped.
 */
app.post('/api/secure/message', (req, res) => {
  const { message } = req.body;
  // Escape HTML entities
  const sanitized = message
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');

  const html = `<div class="message">Hello, ${sanitized}! Welcome to SecureBank.</div>`;
  res.json({
    success: true,
    message: 'Input sanitized — HTML entities escaped',
    html,
    original: message,
    sanitized
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// A08 — INSECURE DESERIALIZATION
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: Uses eval() to deserialize user input — allows arbitrary code execution.
 */
app.post('/api/vuln/deserialize', (req, res) => {
  const { data } = req.body;
  try {
    // ⚠️ NEVER use eval() for deserialization
    // eslint-disable-next-line no-eval
    const deserialized = eval('(' + data + ')');
    res.json({
      success: true,
      warning: 'Data deserialized using eval() — arbitrary code execution possible!',
      deserialized,
      input: data
    });
  } catch (err) {
    // Even the error reveals internals
    res.status(400).json({ success: false, error: err.message, input: data });
  }
});

/**
 * SECURE: Uses JSON.parse with schema validation — no code execution possible.
 */
app.post('/api/secure/deserialize', (req, res) => {
  const { data } = req.body;
  try {
    const parsed = JSON.parse(data);
    // Additional schema validation
    const allowedKeys = ['name', 'amount', 'currency', 'timestamp'];
    const sanitized = {};
    for (const key of allowedKeys) {
      if (parsed[key] !== undefined) sanitized[key] = parsed[key];
    }
    res.json({
      success: true,
      message: 'Safely deserialized using JSON.parse with schema validation',
      parsed: sanitized,
      input: data
    });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Invalid JSON input' });
  }
});


// ══════════════════════════════════════════════════════════════════════════════
// A09 — VULNERABLE AND OUTDATED COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: Uses outdated dependencies with known CVEs.
 */
app.get('/api/vuln/components', (req, res) => {
  res.json({
    success: true,
    warning: 'Running outdated dependencies with known vulnerabilities!',
    dependencies: [
      { name: 'lodash', version: '4.17.4', cve: 'CVE-2019-10744', severity: 'CRITICAL', description: 'Prototype pollution vulnerability' },
      { name: 'express', version: '4.16.0', cve: 'CVE-2022-24999', severity: 'HIGH', description: 'Open redirect vulnerability' },
      { name: 'jsonwebtoken', version: '8.5.1', cve: 'CVE-2022-23529', severity: 'HIGH', description: 'Arbitrary file write via path traversal' },
      { name: 'node-fetch', version: '2.6.0', cve: 'CVE-2022-0235', severity: 'HIGH', description: 'Exposure of sensitive information' },
      { name: 'minimist', version: '0.0.8', cve: 'CVE-2021-44906', severity: 'CRITICAL', description: 'Prototype pollution' },
      { name: 'qs', version: '6.5.2', cve: 'CVE-2022-24999', severity: 'HIGH', description: 'Prototype poisoning' }
    ],
    recommendation: 'Run npm audit to identify vulnerabilities'
  });
});

/**
 * SECURE: Regularly updated dependencies — no known CVEs.
 */
app.get('/api/secure/components', (req, res) => {
  res.json({
    success: true,
    message: 'All dependencies up to date — no known vulnerabilities',
    dependencies: [
      { name: 'lodash', version: '4.17.21', status: 'UP TO DATE', lastAudit: '2024-01-15' },
      { name: 'express', version: '4.18.2', status: 'UP TO DATE', lastAudit: '2024-01-15' },
      { name: 'jsonwebtoken', version: '9.0.0', status: 'UP TO DATE', lastAudit: '2024-01-15' },
      { name: 'node-fetch', version: '3.3.2', status: 'UP TO DATE', lastAudit: '2024-01-15' },
      { name: 'minimist', version: '1.2.8', status: 'UP TO DATE', lastAudit: '2024-01-15' },
      { name: 'qs', version: '6.11.2', status: 'UP TO DATE', lastAudit: '2024-01-15' }
    ],
    practices: [
      'Automated dependency scanning with npm audit',
      'Dependabot alerts enabled',
      'Monthly security review of all third-party packages',
      'Pinned exact versions in package.json'
    ]
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// A10 — INSUFFICIENT LOGGING & MONITORING
// ══════════════════════════════════════════════════════════════════════════════

/**
 * VULNERABLE: Money transfer with zero logging — attacks are invisible.
 */
app.post('/api/vuln/transfer', (req, res) => {
  const { from, to, amount } = req.body;
  // No authentication check, no logging, no anomaly detection
  const user = users.find(u => u.username === from);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Perform transfer silently
  const transferred = parseFloat(amount);
  res.json({
    success: true,
    warning: 'Transfer completed with NO logging — this attack leaves no trace!',
    transfer: { from, to, amount: transferred, currency: 'USD' }
    // No audit trail, no timestamp, no IP, no user agent
  });
});

/**
 * SECURE: Full audit trail — every transfer is logged with context.
 */
app.post('/api/secure/transfer', (req, res) => {
  const { from, to, amount } = req.body;

  // Verify authentication
  const authHeader = req.headers.authorization;
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.headers['user-agent'];
  const timestamp = new Date().toISOString();

  const logEntry = {
    event: 'TRANSFER_ATTEMPT',
    timestamp,
    ip,
    userAgent,
    from,
    to,
    amount: parseFloat(amount),
    authenticated: !!authHeader,
    sessionId: req.headers['x-session-id'] || 'none'
  };

  if (!authHeader) {
    logEntry.event = 'TRANSFER_BLOCKED_NO_AUTH';
    transferLog.push(logEntry);
    console.warn('[SECURITY]', JSON.stringify(logEntry));
    return res.status(401).json({ success: false, message: 'Authentication required for transfers' });
  }

  // Amount anomaly detection
  if (parseFloat(amount) > 10000) {
    logEntry.event = 'TRANSFER_FLAGGED_LARGE_AMOUNT';
    logEntry.flagged = true;
    transferLog.push(logEntry);
    console.warn('[ALERT] Large transfer flagged:', JSON.stringify(logEntry));
    return res.status(403).json({
      success: false,
      message: 'Transfer flagged for review — amount exceeds threshold',
      logEntry
    });
  }

  logEntry.event = 'TRANSFER_SUCCESS';
  transferLog.push(logEntry);
  console.info('[AUDIT]', JSON.stringify(logEntry));

  res.json({
    success: true,
    message: 'Transfer completed with full audit logging',
    transfer: { from, to, amount: parseFloat(amount), currency: 'USD', timestamp },
    logEntry,
    totalAuditEntries: transferLog.length
  });
});

// Endpoint to view the audit log
app.get('/api/secure/audit-log', (req, res) => {
  res.json({ success: true, log: transferLog });
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'OWASP Demo Backend running', port: PORT });
});

// ─── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏦 SecureBank OWASP Demo Backend`);
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📚 10 vulnerability pairs ready for demonstration\n`);
});
