const { ApiError } = require('../utils/errors');

function requireAuth(accessTokens) {
  return (req, res, next) => {
    const [scheme, token] = (req.get('authorization') || '').split(' ');
    const email = scheme === 'Bearer' && token ? accessTokens.verify(token) : null;
    if (!email) return next(new ApiError(401, 'Access token is missing, invalid or expired'));
    return next();
  };
}

module.exports = { requireAuth };
