const { Router } = require('express');

// Helpers for trying out failure cases. For local testing only.
function testRoutes({ store }) {
  const router = Router();

  router.post('/drop-next-update', (req, res) => {
    store.requestDrop();
    res.json({ message: 'The next update will be saved and its response dropped' });
  });

  return router;
}

module.exports = { testRoutes };
