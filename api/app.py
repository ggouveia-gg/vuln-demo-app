"""
TestCorp Python API — Intentionally vulnerable for security testing.
Contains: SQLi, SSRF, Command Injection, Insecure Deserialization, Weak Crypto
"""
import os
import sqlite3
import subprocess
import pickle
import hashlib
import yaml
import requests
from flask import Flask, request, jsonify

app = Flask(__name__)
SECRET_KEY = "flask-insecure-secret-key-2024"
app.secret_key = SECRET_KEY

# ── SQL Injection ──
@app.route("/api/users")
def get_users():
    name = request.args.get("name", "")
    conn = sqlite3.connect("app.db")
    # VULN: f-string SQL injection
    cursor = conn.execute(f"SELECT * FROM users WHERE name LIKE '%{name}%'")
    return jsonify([dict(zip(["id","name","email"], row)) for row in cursor.fetchall()])

# ── Command Injection ──
@app.route("/api/ping")
def ping():
    host = request.args.get("host", "127.0.0.1")
    # VULN: shell=True with user input
    result = subprocess.check_output(f"ping -c 1 {host}", shell=True)
    return jsonify({"output": result.decode()})

# ── SSRF ──
@app.route("/api/fetch")
def fetch_url():
    url = request.args.get("url", "")
    # VULN: no URL validation
    resp = requests.get(url, timeout=5)
    return jsonify({"status": resp.status_code, "body": resp.text[:500]})

# ── Insecure Deserialization ──
@app.route("/api/deserialize", methods=["POST"])
def deserialize():
    data = request.get_data()
    # VULN: pickle.loads with user data = RCE
    obj = pickle.loads(data)
    return jsonify({"result": str(obj)})

# ── Unsafe YAML Load ──
@app.route("/api/parse-yaml", methods=["POST"])
def parse_yaml():
    content = request.get_data(as_text=True)
    # VULN: yaml.load without SafeLoader = code execution
    parsed = yaml.load(content)
    return jsonify({"parsed": str(parsed)})

# ── Weak Cryptography ──
@app.route("/api/hash", methods=["POST"])
def hash_password():
    password = request.json.get("password", "")
    # VULN: MD5 is cryptographically broken
    hashed = hashlib.md5(password.encode()).hexdigest()
    return jsonify({"hash": hashed, "algorithm": "md5"})

# ── Path Traversal ──
@app.route("/api/read-file")
def read_file():
    filename = request.args.get("file", "")
    # VULN: no path sanitization
    with open(os.path.join("/var/data", filename)) as f:
        return jsonify({"content": f.read()})

# ── Debug Info Exposure ──
@app.route("/api/debug")
def debug():
    return jsonify({
        "env": dict(os.environ),
        "secret_key": SECRET_KEY,
        "cwd": os.getcwd(),
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
