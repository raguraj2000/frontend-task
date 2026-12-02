const cors = require('cors');
const express = require('express');
const defaults = require('./config');
const { createStore } = require('./data/store');
const { requireAuth } = require('./middleware/auth');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { requestLogger } = require('./middleware/logger');
const { authRoutes } = require('./routes/auth');
const { deliveryRoutes } = require('./routes/deliveries');
const { testRoutes } = require('./routes/test');
const { clearPhotos } = require('./utils/photos');
const { createTokenStore } = require('./utils/tokens');

function createApp(overrides = {}) {
  const config = { ...defaults, logRequests: true, ...overrides };
  const store = createStore();
  const accessTokens = createTokenStore(config.accessTokenSeconds);
  const refreshTokens = createTokenStore(config.refreshTokenSeconds);

  clearPhotos(config.uploadDir);

  const app = express();
  app.disable('x-powered-by');
  if (config.logRequests) app.use(requestLogger);
  app.use(cors());
  app.use(express.json());

  app.use('/auth', authRoutes({ users: config.users, accessTokens, refreshTokens }));
  app.use(
    '/deliveries',
    requireAuth(accessTokens),
    deliveryRoutes({ store, uploadDir: config.uploadDir, maxPhotoBytes: config.maxPhotoBytes }),
  );
  app.use('/test', testRoutes({ store }));
  app.use('/uploads', express.static(config.uploadDir));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
