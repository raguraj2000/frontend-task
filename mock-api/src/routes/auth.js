const { Router } = require('express');
const { ApiError } = require('../utils/errors');

function authRoutes({ users, accessTokens, refreshTokens }) {
  const router = Router();

  router.post('/login', (req, res) => {
    const { email, password } = req.body || {};
    // console.log(req.body);

    const user = users.find(
      (item) => item.email === email && item.password === password,
    );
    if (!user) throw new ApiError(401, 'Wrong email or password');

    res.json({
      accessToken: accessTokens.issue(user.email),
      refreshToken: refreshTokens.issue(user.email),
    });
  });

  // The refresh token keeps its original expiry time.
  router.post('/refresh', (req, res) => {
    const email = refreshTokens.verify((req.body || {}).refreshToken);
    if (!email) throw new ApiError(401, 'Refresh token is invalid or expired');

    res.json({ accessToken: accessTokens.issue(email) });
  });

  return router;
}

module.exports = { authRoutes };
