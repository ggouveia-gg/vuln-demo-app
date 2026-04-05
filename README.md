# TestCorp Web Application

> **WARNING**: This application contains intentional security vulnerabilities.
> It is designed for security testing and demo purposes only.
> **DO NOT deploy to production.**

## Vulnerabilities Included

### SAST (Static Analysis) Findings
- SQL Injection (3 instances — string concat, template literal, login bypass)
- Command Injection (3 instances — execSync, exec, template)
- Cross-Site Scripting / XSS (2 instances — reflected, stored)
- Path Traversal (2 instances — file download, file read)
- Server-Side Request Forgery / SSRF (2 instances — proxy, avatar)
- Insecure Deserialization (eval with user input)
- Weak Cryptography (MD5 password hashing)
- Open Redirect (unvalidated redirect)
- Information Disclosure (debug endpoint, stack traces)
- Insecure File Upload (no validation)
- CORS Misconfiguration (reflects any origin)

### SCA (Dependency) Vulnerabilities
- lodash 4.17.15 — Prototype Pollution (CVE-2020-28500)
- axios 0.21.0 — SSRF (CVE-2021-3749)
- tar 4.4.8 — Arbitrary File Overwrite (CVE-2021-32803)
- jsonwebtoken 8.5.0 — JWT Algorithm Confusion
- marked 0.3.6 — ReDoS + XSS (CVE-2017-17461)
- node-forge 0.9.0 — Prototype Pollution
- serialize-javascript 1.7.0 — XSS (CVE-2020-7660)
- handlebars 4.5.0 — Prototype Pollution RCE
- highlight.js 9.12.0 — ReDoS
- socket.io 2.3.0 — Resource Exhaustion
- Django 2.2.0 — Multiple CVEs (SQL injection, XSS, header injection)
- PyYAML 5.1 — Arbitrary Code Execution
- Jinja2 2.10 — Sandbox Escape
- Pillow 6.0.0 — Multiple Buffer Overflows

### Secret Scanner Findings
- AWS Access Key + Secret Key
- Stripe Secret Key
- Slack Bot Token + Webhook URL
- SendGrid API Key
- GitHub Personal Access Token
- Google OAuth Client Secret
- RSA Private Key
- Database credentials
- JWT Secret
- .env file with all secrets

### Python API Vulnerabilities
- SQL Injection (f-string)
- Command Injection (subprocess with shell=True)
- SSRF (unvalidated URL fetch)
- Insecure Deserialization (pickle.loads)
- Unsafe YAML (yaml.load without SafeLoader)
- Weak Crypto (MD5)
- Path Traversal
- Debug endpoint
