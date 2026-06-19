# 🏦 SecureBank™ — OWASP Top 10 Educational Demo

An interactive banking app demonstrating all 10 OWASP Top 10 vulnerabilities with live vulnerable and secure endpoints side by side.

## ⚠️ Disclaimer

**This application intentionally contains security vulnerabilities for educational purposes. Never use the "vulnerable" patterns in production code.**

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev        # or: npm start
# Runs on http://localhost:4000
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

### 3. Login
- Username: `alice` / Password: `password123`
- Toggle "Demo Mode" on the login page to use vulnerable or secure endpoints

---

## 📚 Vulnerabilities Covered

| ID   | Name                        | Severity | Demo                                      |
|------|-----------------------------|----------|-------------------------------------------|
| A01  | Injection (SQL)             | Critical | `' OR '1'='1` bypasses login              |
| A02  | Broken Authentication       | Critical | JWT with secret "123" and no expiry       |
| A03  | Sensitive Data Exposure     | High     | Full SSN/card numbers returned            |
| A04  | XML External Entities (XXE) | High     | `<!ENTITY xxe SYSTEM "file:///etc/passwd">`|
| A05  | Broken Access Control       | Critical | `?admin=true` grants admin access         |
| A06  | Security Misconfiguration   | High     | Stack traces + env vars leaked            |
| A07  | Cross-Site Scripting (XSS)  | High     | `<script>alert(document.cookie)</script>` |
| A08  | Insecure Deserialization    | Critical | `eval()` executes arbitrary code          |
| A09  | Vulnerable Components       | Medium   | Packages with known CVEs                  |
| A10  | Insufficient Logging        | Medium   | Transfers leave no audit trail            |

---

## 🔌 API Endpoints

All endpoints available at `http://localhost:4000`:

### Vulnerable
- `POST /api/vuln/login` — SQL injection
- `POST /api/vuln/auth` — Weak JWT
- `GET  /api/vuln/account` — Full PII
- `POST /api/vuln/xxe` — XXE parsing
- `GET  /api/vuln/admin` — `?admin=true`
- `GET  /api/vuln/config` — Stack trace leak
- `POST /api/vuln/message` — XSS
- `POST /api/vuln/deserialize` — eval()
- `GET  /api/vuln/components` — Outdated deps
- `POST /api/vuln/transfer` — No logging

### Secure
- `POST /api/secure/login` — Parameterized query
- `POST /api/secure/auth` — Strong JWT
- `GET  /api/secure/account` — Masked PII
- `POST /api/secure/xxe` — Entity blocked
- `GET  /api/secure/admin` — JWT role check
- `GET  /api/secure/config` — Generic error
- `POST /api/secure/message` — HTML escaped
- `POST /api/secure/deserialize` — JSON.parse
- `GET  /api/secure/components` — Updated deps
- `POST /api/secure/transfer` — Full audit log

---

## 🗂️ Project Structure

```
owasp-demo/
├── backend/
│   ├── index.js          # Express server with all 20 endpoints
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx           # Router
    │   ├── data/
    │   │   └── owaspData.js  # Vulnerability metadata
    │   ├── pages/
    │   │   ├── LoginPage.jsx       # Banking login UI
    │   │   ├── Dashboard.jsx       # Main layout
    │   │   └── VulnerabilityDemo.jsx # Interactive demo
    │   └── components/
    │       ├── Navbar.jsx          # Top navigation
    │       ├── VulnCard.jsx        # Sidebar vuln items
    │       ├── CodeBlock.jsx       # Syntax-highlighted code
    │       └── ResponsePanel.jsx   # API response display
    ├── index.html
    ├── package.json
    └── vite.config.js
```
