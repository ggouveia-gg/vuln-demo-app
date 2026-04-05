/**
 * Application configuration
 * WARNING: Contains hardcoded credentials (intentional for security testing)
 */

// AWS Credentials
const AWS_ACCESS_KEY_ID = "AKIAIOSFODNN7EXAMPLE";
const AWS_SECRET_ACCESS_KEY = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";
const AWS_REGION = "sa-east-1";

// Stripe
const STRIPE_SECRET_KEY = "sk_live_4eC39HqLyjWDarjtT1zdp7dc";
const STRIPE_PUBLISHABLE_KEY = "pk_live_TYooMQauvdEDq54NiTphI7jx";

// Slack
const SLACK_BOT_TOKEN = "xoxb-123456789-123456789012-AbCdEfGhIjKlMnOpQrStUvWx";
const SLACK_WEBHOOK_URL = "https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX";

// Database
const DB_HOST = "10.10.0.11";
const DB_USER = "root";
const DB_PASS = "root123";
const DB_NAME = "testdb";

// JWT
const JWT_SECRET = "testcorp-jwt-secret-2024-super-insecure";

// SendGrid
const SENDGRID_API_KEY = "SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";

// GitHub Personal Access Token
const GITHUB_TOKEN = "ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";

// Google OAuth
const GOOGLE_CLIENT_SECRET = "GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx";

// Private RSA Key (intentionally exposed)
const PRIVATE_KEY = `-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA0Z3VS5JJcds3xfn/ygWyF8PbnGcm5uHN4l6v0BPxmvNHoJwi
ygHNZbFeJQVhN3KMp5J0EL7M11qR9BLIAqJ0FrK8eM7Ql9Vm+rH9JjG3ETkMlUT
0gDTYaZbxGQQ2GN5FDJ3ZWNB9Z8FT0F+3qRz1AbnWnYPEDAR0Mthm3sOdPfF3G3
UiEB4kPBQp0cAwiHoJ0p/Lf5ywOHWAheg5NU/bHn4RFGmxnF3rQVpG6kj3j14oF
DEMOKEYDEMOKEYDEMOKEYDEMOKEYDEMOKEYDEMOKEYDEMOKEYDEMOKEY0001
-----END RSA PRIVATE KEY-----`;

module.exports = {
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  AWS_REGION,
  STRIPE_SECRET_KEY,
  SLACK_BOT_TOKEN,
  DB_HOST, DB_USER, DB_PASS, DB_NAME,
  JWT_SECRET,
  SENDGRID_API_KEY,
  GITHUB_TOKEN,
  GOOGLE_CLIENT_SECRET,
  PRIVATE_KEY,
};
