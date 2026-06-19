export const owaspList = [
  {
    id: 'a01',
    code: 'A01',
    title: 'Injection',
    subtitle: 'SQL Injection',
    icon: '💉',
    severity: 'critical',
    color: '#dc2626',
    description: 'Las fallas de inyección ocurren cuando datos no confiables se envían a un intérprete como parte de un comando o consulta. Los datos hostiles del atacante pueden engañar al intérprete para que ejecute comandos no deseados o acceda a datos sin autorización.',
    impact: 'Compromiso total de la base de datos, bypass de autenticación, eliminación de datos',
    vulnEndpoint: '/api/vuln/login',
    secureEndpoint: '/api/secure/login',
    method: 'POST',
    defaultInput: { username: "' OR '1'='1", password: 'anything' },
    inputFields: [
      { name: 'username', label: 'Username', placeholder: "Try: ' OR '1'='1" },
      { name: 'password', label: 'Password', placeholder: 'Any password' }
    ],
    howItWorks: "El endpoint vulnerable construye la consulta SQL concatenando directamente la entrada del usuario: `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`. Al escribir `' OR '1'='1`, el atacante cierra la cadena y agrega una condición que siempre es verdadera, saltándose la autenticación por completo.",
    vulnCode: `// ⚠️ VULNERABLE - String concatenation
app.post('/api/vuln/login', (req, res) => {
  const { username, password } = req.body;
  
  // Direct string concatenation — NEVER do this!
  const query = \`SELECT * FROM users 
    WHERE username = '\${username}' 
    AND password = '\${password}'\`;
  
  // Attack input: ' OR '1'='1
  // Resulting query: WHERE username = '' OR '1'='1'
  // This ALWAYS evaluates to true!
  db.execute(query);
});`,
    secureCode: `// ✅ SECURE - Parameterized query
app.post('/api/secure/login', (req, res) => {
  const { username, password } = req.body;
  
  // Input is NEVER part of query structure
  const query = 'SELECT * FROM users WHERE username = $1';
  const params = [username]; // Passed separately
  
  // DB driver handles escaping automatically
  db.execute(query, params);
  
  // Then verify password with bcrypt
  bcrypt.compareSync(password, user.passwordHash);
});`
  },
  {
    id: 'a02',
    code: 'A02',
    title: 'Broken Authentication',
    subtitle: 'Weak JWT Tokens',
    icon: '🔓',
    severity: 'critical',
    color: '#ea580c',
    description: 'Las funciones de autenticación y gestión de sesiones frecuentemente se implementan de forma incorrecta, permitiendo a los atacantes comprometer contraseñas, claves o tokens de sesión, o explotar otras fallas para asumir la identidad de otros usuarios temporal o permanentemente.',
    impact: 'Secuestro de cuentas, escalamiento de privilegios, acceso no autorizado',
    vulnEndpoint: '/api/vuln/auth',
    secureEndpoint: '/api/secure/auth',
    method: 'POST',
    defaultInput: { username: 'alice', password: 'password123' },
    inputFields: [
      { name: 'username', label: 'Username', placeholder: 'alice' },
      { name: 'password', label: 'Password', placeholder: 'password123' }
    ],
    howItWorks: 'El endpoint vulnerable firma tokens JWT con el secreto débil "123" y sin expiración. Un atacante puede descifrar este secreto por fuerza bruta en milisegundos, y luego forjar tokens con cualquier rol (incluyendo "admin"). El endpoint seguro usa un secreto criptográficamente fuerte con expiración, emisor y audiencia.',
    vulnCode: `// ⚠️ VULNERABLE - Weak secret, no expiry
const WEAK_SECRET = '123'; // Brute-forceable in milliseconds!

app.post('/api/vuln/auth', (req, res) => {
  const { username } = req.body;
  
  // No password check, no expiry, weak secret
  const token = jwt.sign(
    { username, role: 'admin' }, // Any role!
    WEAK_SECRET                  // Secret is "123"!
  );
  // Token never expires!
});`,
    secureCode: `// ✅ SECURE - Strong secret, expiry, validated claims
const STRONG_SECRET = 'X9#mK2$pL8@nQ5^vR3&wJ7*hF4!cA6%';

app.post('/api/secure/auth', (req, res) => {
  const { username, password } = req.body;
  const user = db.findUser(username);
  
  // Verify password with bcrypt
  bcrypt.compareSync(password, user.passwordHash);
  
  // Strong secret, short expiry, bound claims
  const token = jwt.sign(
    { id: user.id, role: user.role }, // Role from DB only
    STRONG_SECRET,
    { 
      expiresIn: '15m',              // Short expiry
      issuer: 'securebank.demo',     // Issuer bound
      audience: 'securebank-app'     // Audience bound
    }
  );
});`
  },
  {
    id: 'a03',
    code: 'A03',
    title: 'Sensitive Data Exposure',
    subtitle: 'Unmasked PII',
    icon: '👁️',
    severity: 'high',
    color: '#d97706',
    description: 'Muchas aplicaciones web y APIs no protegen adecuadamente datos sensibles como información financiera, de salud y datos personales (PII). Los atacantes pueden robar o modificar estos datos débilmente protegidos para cometer fraude con tarjetas de crédito, robo de identidad u otros crímenes.',
    impact: 'Robo de identidad, fraude financiero, violaciones regulatorias (PCI-DSS, GDPR)',
    vulnEndpoint: '/api/vuln/account',
    secureEndpoint: '/api/secure/account',
    method: 'GET',
    defaultInput: {},
    inputFields: [],
    howItWorks: 'El endpoint vulnerable devuelve el registro completo del usuario desde la base de datos — SSN completo, número de tarjeta completo e incluso el hash de la contraseña. Una respuesta API debe seguir el principio de mínimo privilegio: solo devolver lo que el cliente realmente necesita, y enmascarar todo lo demás.',
    vulnCode: `// ⚠️ VULNERABLE - Returns all fields
app.get('/api/vuln/account', (req, res) => {
  const user = db.getUser(req.userId);
  
  // Dumps the entire DB row — everything exposed!
  res.json({
    ssn: user.ssn,              // '123-45-6789'
    cardNumber: user.cardNumber, // '4532015112830366'
    passwordHash: user.password, // '$2b$10$...'
    email: user.email,
    balance: user.balance
  });
});`,
    secureCode: `// ✅ SECURE - Mask sensitive fields
app.get('/api/secure/account', (req, res) => {
  const user = db.getUser(req.userId);
  
  res.json({
    // Only last 4 digits
    ssn: '***-**-' + user.ssn.slice(-4),
    cardNumber: '**** **** **** ' + user.cardNumber.slice(-4),
    // Partially masked email
    email: user.email.replace(/(.{2}).*@/, '$1***@'),
    balance: user.balance,
    // passwordHash: NEVER returned
  });
});`
  },
  {
    id: 'a04',
    code: 'A04',
    title: 'XML External Entities',
    subtitle: 'XXE Attack',
    icon: '📄',
    severity: 'high',
    color: '#7c3aed',
    description: 'Muchos procesadores XML antiguos o mal configurados evalúan referencias a entidades externas dentro de documentos XML. Las entidades externas pueden usarse para revelar archivos internos, realizar ataques SSRF (falsificación de peticiones del lado del servidor), escaneo de puertos y ejecución remota de código.',
    impact: 'Lectura de archivos del sistema (/etc/passwd), SSRF, denegación de servicio',
    vulnEndpoint: '/api/vuln/xxe',
    secureEndpoint: '/api/secure/xxe',
    method: 'POST',
    defaultInput: { xml: '<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><user><name>&xxe;</name></user>' },
    inputFields: [
      { name: 'xml', label: 'XML Payload', placeholder: '<?xml version="1.0"?>...', type: 'textarea' }
    ],
    howItWorks: 'Los ataques XXE inyectan una declaración de entidad externa (<!ENTITY xxe SYSTEM "file:///etc/passwd">) en el XML. Cuando el servidor lo parsea, lee el archivo referenciado y lo sustituye en el documento. El endpoint vulnerable procesa esto. El endpoint seguro bloquea cualquier XML que contenga declaraciones ENTITY, SYSTEM o PUBLIC antes de parsearlo.',
    vulnCode: `// ⚠️ VULNERABLE - External entities allowed
app.post('/api/vuln/xxe', (req, res) => {
  const xmlInput = req.body;
  
  // Default xml2js may process external entities!
  xml2js.parseString(xmlInput, (err, result) => {
    // If payload has <!ENTITY xxe SYSTEM "file:///etc/passwd">
    // The file contents are substituted into the result!
    res.json({ parsed: result });
  });
});`,
    secureCode: `// ✅ SECURE - Block external entity declarations
app.post('/api/secure/xxe', (req, res) => {
  const xml = req.body;
  
  // Reject XML with entity declarations entirely
  const dangerous = ['<!ENTITY', 'SYSTEM', 'PUBLIC'];
  if (dangerous.some(keyword => xml.includes(keyword))) {
    return res.status(400).json({
      error: 'External entities not allowed'
    });
  }
  
  // Then parse normally
  xml2js.parseString(xml, callback);
});`
  },
  {
    id: 'a05',
    code: 'A05',
    title: 'Broken Access Control',
    subtitle: 'IDOR & Privilege Escalation',
    icon: '🚧',
    severity: 'critical',
    color: '#dc2626',
    description: 'El control de acceso establece políticas para que los usuarios no puedan actuar fuera de sus permisos asignados. Las fallas típicamente llevan a la divulgación, modificación o destrucción no autorizada de datos, o a ejecutar funciones de negocio fuera de los límites del usuario.',
    impact: 'Acceso no autorizado a datos, escalamiento de privilegios, secuestro de cuentas',
    vulnEndpoint: '/api/vuln/admin',
    secureEndpoint: '/api/secure/admin',
    method: 'GET',
    defaultInput: { admin: 'true' },
    inputFields: [
      { name: 'admin', label: 'Admin Param', placeholder: 'true' }
    ],
    howItWorks: 'El endpoint vulnerable verifica un query parameter `?admin=true` para dar acceso admin. Cualquier usuario puede simplemente agregarlo a la URL. El endpoint seguro requiere un JWT válido con un claim de rol "admin" — un rol que solo el servidor asigna al momento de la creación, no controlable por el cliente.',
    vulnCode: `// ⚠️ VULNERABLE - Query param check
app.get('/api/vuln/admin', (req, res) => {
  // ANYONE can add ?admin=true to the URL!
  if (req.query.admin === 'true') {
    return res.json({
      adminData: getAllUsers(), // Full DB dump!
      serverConfig: process.env
    });
  }
});`,
    secureCode: `// ✅ SECURE - JWT role verification
app.get('/api/secure/admin', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, STRONG_SECRET);
    
    // Role must come from trusted token, not request
    if (decoded.role !== 'admin') {
      return res.status(403).json({
        error: 'Insufficient privileges'
      });
    }
    
    res.json({ adminData: '...' });
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});`
  },
  {
    id: 'a06',
    code: 'A06',
    title: 'Security Misconfiguration',
    subtitle: 'Information Leakage',
    icon: '⚙️',
    severity: 'high',
    color: '#0891b2',
    description: 'La mala configuración de seguridad es el problema más comúnmente visto. Resulta de configuraciones inseguras por defecto, configuraciones incompletas, almacenamiento en la nube abierto, headers HTTP mal configurados y mensajes de error verbosos que contienen información sensible.',
    impact: 'Divulgación de información del servidor, filtración de secretos, expansión de la superficie de ataque',
    vulnEndpoint: '/api/vuln/config',
    secureEndpoint: '/api/secure/config',
    method: 'GET',
    defaultInput: {},
    inputFields: [],
    howItWorks: 'El endpoint vulnerable captura un error y devuelve al cliente el stack trace completo, variables de entorno (incluyendo API keys y contraseñas de DB), e información del runtime de Node.js. Esto le da a los atacantes un mapa del sistema. El endpoint seguro registra todo internamente y devuelve solo un mensaje de error genérico.',
    vulnCode: `// ⚠️ VULNERABLE - Exposes internals
app.get('/api/vuln/config', (req, res) => {
  try {
    throw new Error('DB connection failed');
  } catch (err) {
    res.status(500).json({
      error: err.message,
      stack: err.stack,           // Full stack trace!
      env: {
        DB_PASSWORD: process.env.DB_PASSWORD, // Secrets!
        JWT_SECRET: process.env.JWT_SECRET,
        API_KEY: process.env.API_KEY
      },
      nodeVersion: process.version  // Version info!
    });
  }
});`,
    secureCode: `// ✅ SECURE - Generic errors only
app.get('/api/secure/config', (req, res) => {
  try {
    throw new Error('DB connection failed');
  } catch (err) {
    // Log internally — never to client
    logger.error({ 
      msg: err.message, 
      stack: err.stack,
      timestamp: new Date().toISOString()
    });
    
    // Generic response to client
    res.status(500).json({
      error: 'An error occurred. Please try again.',
      code: 'ERR_500'
      // No stack, no env, no version info
    });
  }
});`
  },
  {
    id: 'a07',
    code: 'A07',
    title: 'Cross-Site Scripting',
    subtitle: 'XSS Attack',
    icon: '📜',
    severity: 'high',
    color: '#be185d',
    description: 'Las fallas XSS ocurren cuando una aplicación incluye datos no confiables en una página web sin validación o escape adecuado. XSS permite a los atacantes ejecutar scripts en el navegador de la víctima, pudiendo secuestrar sesiones de usuario, desfigurar sitios web o redirigir a los usuarios a sitios maliciosos.',
    impact: 'Secuestro de sesiones, robo de credenciales, distribución de malware, desfiguración',
    vulnEndpoint: '/api/vuln/message',
    secureEndpoint: '/api/secure/message',
    method: 'POST',
    defaultInput: { message: '<script>alert("XSS! Cookie: " + document.cookie)</script>' },
    inputFields: [
      { name: 'message', label: 'Message Input', placeholder: '<script>alert("XSS")</script>' }
    ],
    howItWorks: 'El endpoint vulnerable toma la entrada del usuario y la inserta directamente en un string HTML sin escapar. Si el navegador de una víctima renderiza este HTML, la etiqueta <script> se ejecuta. El endpoint seguro convierte todos los caracteres especiales HTML a sus equivalentes de entidad (&lt; &gt; &amp;) para que se muestren como texto, no como markup.',
    vulnCode: `// ⚠️ VULNERABLE - Unescaped user input in HTML
app.post('/api/vuln/message', (req, res) => {
  const { message } = req.body;
  
  // Input embedded DIRECTLY into HTML!
  // <script>alert('XSS')</script> executes!
  const html = \`
    <div>Hello, \${message}! Welcome to SecureBank.
    </div>\`;
  
  res.json({ html });
});`,
    secureCode: `// ✅ SECURE - HTML entity escaping
app.post('/api/secure/message', (req, res) => {
  const { message } = req.body;
  
  // Convert special chars to HTML entities
  const safe = message
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')   // < → &lt;
    .replace(/>/g, '&gt;')   // > → &gt;
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
  
  // <script> becomes &lt;script&gt; — harmless text
  const html = \`<div>Hello, \${safe}!</div>\`;
  res.json({ html, sanitized: safe });
});`
  },
  {
    id: 'a08',
    code: 'A08',
    title: 'Insecure Deserialization',
    subtitle: 'Remote Code Execution',
    icon: '🧨',
    severity: 'critical',
    color: '#dc2626',
    description: 'La deserialización insegura frecuentemente lleva a la ejecución remota de código. Incluso cuando no lo hace, las fallas de deserialización pueden usarse para realizar ataques de repetición, ataques de inyección y escalamiento de privilegios.',
    impact: 'Ejecución remota de código, denegación de servicio, bypass de autenticación',
    vulnEndpoint: '/api/vuln/deserialize',
    secureEndpoint: '/api/secure/deserialize',
    method: 'POST',
    defaultInput: { data: '{"name": "Alice", "amount": 100}' },
    inputFields: [
      { name: 'data', label: 'Serialized Data', placeholder: '{"name": "Alice", "amount": 100}' }
    ],
    howItWorks: 'El endpoint vulnerable usa eval() para deserializar la entrada del usuario. eval() ejecuta cualquier JavaScript, así que un atacante puede enviar código como `require("child_process").execSync("ls /")` para ejecutar comandos del sistema. El endpoint seguro usa JSON.parse() que solo maneja datos (no código), y luego valida contra una lista blanca de claves esperadas.',
    vulnCode: `// ⚠️ VULNERABLE - eval() for deserialization
app.post('/api/vuln/deserialize', (req, res) => {
  const { data } = req.body;
  
  // eval() EXECUTES the string as JavaScript code!
  // Attack: {"a": require('child_process').execSync('cat /etc/passwd').toString()}
  const result = eval('(' + data + ')');
  
  res.json({ result });
  // This allows ARBITRARY CODE EXECUTION!
});`,
    secureCode: `// ✅ SECURE - JSON.parse + schema validation
app.post('/api/secure/deserialize', (req, res) => {
  const { data } = req.body;
  
  try {
    // JSON.parse only handles data, never code
    const parsed = JSON.parse(data);
    
    // Validate against expected schema (allowlist)
    const allowed = ['name', 'amount', 'currency'];
    const safe = {};
    for (const key of allowed) {
      if (parsed[key] !== undefined) safe[key] = parsed[key];
    }
    
    res.json({ result: safe }); // Only safe keys
  } catch {
    res.status(400).json({ error: 'Invalid JSON' });
  }
});`
  },
  {
    id: 'a09',
    code: 'A09',
    title: 'Vulnerable Components',
    subtitle: 'Outdated Dependencies',
    icon: '📦',
    severity: 'medium',
    color: '#ca8a04',
    description: 'Los componentes como librerías, frameworks y otros módulos de software se ejecutan con los mismos privilegios que la aplicación. Si un componente vulnerable es explotado, dicho ataque puede facilitar la pérdida grave de datos o la toma del servidor.',
    impact: 'Explotación de CVEs conocidos, ataques a la cadena de suministro, compromiso del sistema',
    vulnEndpoint: '/api/vuln/components',
    secureEndpoint: '/api/secure/components',
    method: 'GET',
    defaultInput: {},
    inputFields: [],
    howItWorks: 'El endpoint vulnerable muestra un inventario de dependencias con CVEs conocidos — paquetes desactualizados con exploits documentados públicamente. El endpoint seguro muestra los mismos paquetes actualizados a versiones parcheadas, junto con las prácticas de seguridad que los mantienen al día (escaneo automatizado, Dependabot, versiones fijadas).',
    vulnCode: `// ⚠️ VULNERABLE - Outdated package.json
{
  "dependencies": {
    "lodash": "4.17.4",      // CVE-2019-10744: prototype pollution
    "express": "4.16.0",     // CVE-2022-24999: open redirect  
    "jsonwebtoken": "8.5.1", // CVE-2022-23529: path traversal
    "minimist": "0.0.8",     // CVE-2021-44906: prototype pollution
    "qs": "6.5.2"            // CVE-2022-24999: prototype poisoning
  }
}
// Run: npm audit — shows CRITICAL vulnerabilities`,
    secureCode: `// ✅ SECURE - Updated package.json
{
  "dependencies": {
    "lodash": "4.17.21",     // ✅ Patched
    "express": "4.18.2",     // ✅ Patched
    "jsonwebtoken": "9.0.0", // ✅ Patched  
    "minimist": "1.2.8",     // ✅ Patched
    "qs": "6.11.2"           // ✅ Patched
  }
}
// Practices:
// - npm audit in CI/CD pipeline
// - Dependabot auto-PRs for patches
// - Monthly manual security review
// - Pinned exact versions (no ^, ~)`
  },
  {
    id: 'a10',
    code: 'A10',
    title: 'Insufficient Logging',
    subtitle: 'No Audit Trail',
    icon: '📋',
    severity: 'medium',
    color: '#0891b2',
    description: 'El registro y monitoreo insuficientes, junto con una integración inexistente o ineficaz con la respuesta a incidentes, permite a los atacantes seguir atacando sistemas, mantener persistencia, pivotar a más sistemas y manipular, extraer o destruir datos. La mayoría de estudios de brechas muestran que el tiempo para detectar una brecha es de más de 200 días.',
    impact: 'Brechas no detectadas, sin evidencia forense, incumplimiento regulatorio',
    vulnEndpoint: '/api/vuln/transfer',
    secureEndpoint: '/api/secure/transfer',
    method: 'POST',
    defaultInput: { from: 'alice', to: 'attacker', amount: '5000' },
    inputFields: [
      { name: 'from', label: 'From Account', placeholder: 'alice' },
      { name: 'to', label: 'To Account', placeholder: 'attacker' },
      { name: 'amount', label: 'Amount ($)', placeholder: '5000' }
    ],
    howItWorks: 'El endpoint vulnerable de transferencias realiza la operación en silencio — sin registrar quién, qué, cuándo o desde dónde. Un atacante puede vaciar cuentas sin dejar rastro forense. El endpoint seguro crea una entrada de log de auditoría estructurada para cada intento, capturando timestamp, dirección IP, user agent, y marca transferencias grandes o no autenticadas para revisión.',
    vulnCode: `// ⚠️ VULNERABLE - Silent transfer, no audit trail
app.post('/api/vuln/transfer', (req, res) => {
  const { from, to, amount } = req.body;
  
  // Transfer happens silently!
  // No authentication check
  // No logging of: WHO, WHEN, FROM WHERE
  // No anomaly detection
  // Attacker can drain all accounts
  // leaving ZERO forensic evidence
  
  performTransfer(from, to, amount);
  res.json({ success: true });
});`,
    secureCode: `// ✅ SECURE - Full audit trail
app.post('/api/secure/transfer', (req, res) => {
  const { from, to, amount } = req.body;
  
  const log = {
    event: 'TRANSFER_ATTEMPT',
    timestamp: new Date().toISOString(),
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    from, to, amount,
    authenticated: !!req.headers.authorization
  };
  
  // Flag suspicious activity
  if (amount > 10000) {
    log.event = 'TRANSFER_FLAGGED';
    alertSecurityTeam(log); // Notify immediately!
  }
  
  auditLogger.info(log); // Immutable audit log
  res.json({ success: true, logId: log.id });
});`
  }
];
