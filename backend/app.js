// Builds the Express application. server.js starts it; the tests start it on a random port.
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { FRONTEND_DIST } = require('./config');
const { isDatabaseReady } = require('./db');
const { requireDatabase, apiNotFound, errorHandler } = require('./middleware/errors');

function createApp({ frontendDist = FRONTEND_DIST } = {}) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // ----- REST API (all JSON) -----
  app.get('/api/health', (req, res) => {
    const ready = isDatabaseReady();
    res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'degraded', database: ready ? 'connected' : 'disconnected' });
  });
  app.use('/api', requireDatabase);
  app.use('/api/students', require('./routes/students'));
  app.use('/api/courses', require('./routes/courses'));
  app.use('/api/enrollments', require('./routes/enrollments'));
  app.use('/api', apiNotFound);

  // ----- Production frontend: the built Vue app in frontend/dist -----
  app.use(express.static(frontendDist));
  // Vue Router uses real URLs (/students, /courses ...). Any other GET returns index.html so that
  // refreshing a routed page works instead of returning 404.
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const indexFile = path.join(frontendDist, 'index.html');
    if (!fs.existsSync(indexFile)) {
      return res
        .status(503)
        .type('text/plain')
        .send('The frontend has not been built yet. Run "npm run build" from the project root, then restart the server.');
    }
    res.sendFile(indexFile);
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
