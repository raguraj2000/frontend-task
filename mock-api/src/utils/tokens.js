const crypto = require('crypto');

// Random tokens held in memory with an expiry time.
function createTokenStore(lifetimeSeconds) {
  const tokens = new Map();

  return {
    issue(email) {
      const now = Date.now();
      for (const [token, entry] of tokens) {
        if (entry.expiresAt <= now) tokens.delete(token);
      }
      const token = crypto.randomBytes(32).toString('hex');
      tokens.set(token, { email, expiresAt: now + lifetimeSeconds * 1000 });
      return token;
    },

    // Returns the user's email, or null if the token is unknown or expired.
    verify(token) {
      const entry = tokens.get(token);
      if (!entry || entry.expiresAt <= Date.now()) return null;
      return entry.email;
    },
  };
}

module.exports = { createTokenStore };
