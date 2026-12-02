const path = require('path');

// Reads a whole number from the environment, or uses the fallback.
function number(name, fallback) {
  const value = process.env[name];
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a whole number above 0`);
  }
  return parsed;
}

module.exports = {
  port: number('PORT', 4000),
  // 0.0.0.0 lets a phone on the same Wi-Fi reach the API.
  host: process.env.HOST || '0.0.0.0',
  accessTokenSeconds: number('ACCESS_TOKEN_SECONDS', 30),
  refreshTokenSeconds: number('REFRESH_TOKEN_SECONDS', 600),
  maxPhotoBytes: 5 * 1024 * 1024,
  uploadDir: path.join(__dirname, '..', 'uploads'),
  // Test logins for local use only.
  users: [
    { email: 'driver@example.com', password: 'driver123' },
    { email: 'staff@example.com', password: 'staff123' },
  ],
};
