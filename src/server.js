/**
 * TestCorp Internal Web Application
 * WARNING: This application contains intentional vulnerabilities for security testing.
 * DO NOT deploy to production.
 */
const express = require("express");
const mysql = require("mysql");
const jwt = require("jsonwebtoken");
const { execSync, exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const crypto = require("crypto");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ═══════════════════════════════════════════════════════════════════
// HARDCODED CREDENTIALS (Secret Scanner findings)
// ═══════════════════════════════════════════════════════════════════
const JWT_SECRET = "testcorp-jwt-secret-2024-super-insecure";
const DB_PASSWORD = "root123";
const API_KEY = "ak_prod_SUPERSECRETAPIKEY123";

const db = mysql.createConnection({
  host: process.env.DB_HOST || "10.10.0.11",
  user: "root",
  password: DB_PASSWORD,
  database: "testdb",
});

// ═══════════════════════════════════════════════════════════════════
// SQL INJECTION (SAST Critical)
// ═══════════════════════════════════════════════════════════════════

// Vuln: String concatenation in SQL query
app.get("/api/users", (req, res) => {
  const name = req.query.name || "";
  const query = "SELECT * FROM users WHERE name = '" + name + "'";
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Vuln: Template literal in SQL (still injectable)
app.get("/api/users/:id", (req, res) => {
  const query = `SELECT * FROM users WHERE id = ${req.params.id}`;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results[0]);
  });
});

// Vuln: SQL injection in login
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(401).json({ error: "Invalid credentials" });
    const token = jwt.sign({ user_id: results[0].id, role: results[0].role }, JWT_SECRET);
    res.json({ token, user: results[0] });
  });
});

// ═══════════════════════════════════════════════════════════════════
// COMMAND INJECTION (SAST Critical)
// ═══════════════════════════════════════════════════════════════════

// Vuln: Direct command injection via execSync
app.get("/api/tools/ping", (req, res) => {
  const host = req.query.host || "127.0.0.1";
  try {
    const result = execSync("ping -c 1 " + host);
    res.json({ output: result.toString() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Vuln: Command injection via exec
app.get("/api/tools/dns", (req, res) => {
  const domain = req.query.domain;
  exec("nslookup " + domain, (err, stdout) => {
    res.json({ output: stdout || err?.message });
  });
});

// Vuln: Command injection in file operations
app.get("/api/tools/whois", (req, res) => {
  const target = req.query.target;
  const result = execSync(`whois ${target}`);
  res.send(result.toString());
});

// ═══════════════════════════════════════════════════════════════════
// XSS — Cross-Site Scripting (SAST High)
// ═══════════════════════════════════════════════════════════════════

// Vuln: Reflected XSS — user input directly in HTML
app.get("/search", (req, res) => {
  const q = req.query.q || "";
  res.send(`<html><body><h1>Search results for: ${q}</h1><p>No results found.</p></body></html>`);
});

// Vuln: Stored XSS — rendering user content without sanitization
app.get("/api/comments", (req, res) => {
  const query = "SELECT * FROM comments ORDER BY created_at DESC";
  db.query(query, (err, results) => {
    let html = "<h2>Comments</h2>";
    (results || []).forEach(c => {
      html += `<div class="comment"><strong>${c.author}</strong>: ${c.content}</div>`;
    });
    res.send(html);
  });
});

// ═══════════════════════════════════════════════════════════════════
// PATH TRAVERSAL (SAST High)
// ═══════════════════════════════════════════════════════════════════

// Vuln: Path traversal — no sanitization of filename
app.get("/api/files/download", (req, res) => {
  const filename = req.query.name;
  const filepath = "/data/uploads/" + filename;
  res.sendFile(filepath);
});

// Vuln: Another path traversal variant
app.get("/api/files/read", (req, res) => {
  const file = req.query.file;
  const content = fs.readFileSync(path.join("/var/www/data", file), "utf-8");
  res.json({ content });
});

// ═══════════════════════════════════════════════════════════════════
// SSRF — Server-Side Request Forgery (SAST High)
// ═══════════════════════════════════════════════════════════════════

// Vuln: SSRF — fetches arbitrary URLs from server-side
app.get("/api/proxy", async (req, res) => {
  const url = req.query.url;
  try {
    const response = await axios.get(url);
    res.json({ status: response.status, data: response.data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Vuln: SSRF via image URL
app.post("/api/avatar", async (req, res) => {
  const { image_url } = req.body;
  const response = await axios.get(image_url, { responseType: "arraybuffer" });
  fs.writeFileSync("/tmp/avatar.png", response.data);
  res.json({ saved: true });
});

// ═══════════════════════════════════════════════════════════════════
// INSECURE DESERIALIZATION (SAST High)
// ═══════════════════════════════════════════════════════════════════

// Vuln: eval() with user input
app.post("/api/calculate", (req, res) => {
  const { expression } = req.body;
  try {
    const result = eval(expression);
    res.json({ result });
  } catch (e) {
    res.status(400).json({ error: "Invalid expression" });
  }
});

// ═══════════════════════════════════════════════════════════════════
// BROKEN AUTH & CRYPTO (SAST Medium)
// ═══════════════════════════════════════════════════════════════════

// Vuln: Weak hashing (MD5 for passwords)
app.post("/api/register", (req, res) => {
  const { username, password, email } = req.body;
  const hashedPassword = crypto.createHash("md5").update(password).digest("hex");
  const query = `INSERT INTO users (username, password, email) VALUES ('${username}', '${hashedPassword}', '${email}')`;
  db.query(query, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ status: "created" });
  });
});

// Vuln: Weak JWT secret + no expiration
app.get("/api/admin", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // Vuln: No role check — any valid token gets admin access
    res.json({ admin: true, user: decoded });
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
});

// ═══════════════════════════════════════════════════════════════════
// INFORMATION DISCLOSURE (SAST Medium)
// ═══════════════════════════════════════════════════════════════════

// Vuln: Debug endpoint exposing environment
app.get("/api/debug", (req, res) => {
  res.json({
    env: process.env,
    cwd: process.cwd(),
    platform: process.platform,
    nodeVersion: process.version,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    db_config: { host: db.config.host, user: db.config.user, password: db.config.password },
  });
});

// Vuln: Stack trace in error responses
app.get("/api/error", (req, res) => {
  try {
    JSON.parse("invalid json{{{");
  } catch (e) {
    res.status(500).json({ error: e.message, stack: e.stack });
  }
});

// ═══════════════════════════════════════════════════════════════════
// INSECURE FILE UPLOAD (SAST Medium)
// ═══════════════════════════════════════════════════════════════════

// Vuln: No file type validation, no size limit
app.post("/api/upload", (req, res) => {
  const filename = req.headers["x-filename"] || "upload.bin";
  const filepath = "/tmp/uploads/" + filename; // Path traversal possible
  const writeStream = fs.createWriteStream(filepath);
  req.pipe(writeStream);
  writeStream.on("finish", () => {
    res.json({ path: filepath, size: fs.statSync(filepath).size });
  });
});

// ═══════════════════════════════════════════════════════════════════
// CORS MISCONFIGURATION (SAST Low)
// ═══════════════════════════════════════════════════════════════════

// Vuln: Reflects any origin
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE");
  next();
});

// ═══════════════════════════════════════════════════════════════════
// OPEN REDIRECT (SAST Medium)
// ═══════════════════════════════════════════════════════════════════

app.get("/redirect", (req, res) => {
  const url = req.query.url;
  res.redirect(url); // No validation of destination
});

// ═══════════════════════════════════════════════════════════════════
// START SERVER
// ═══════════════════════════════════════════════════════════════════

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`TestCorp app running on port ${PORT}`);
});
