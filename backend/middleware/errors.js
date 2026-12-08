const mongoose = require('mongoose');
const { isDatabaseReady } = require('../db');

// An error that carries the HTTP status code and (optionally) per-field messages for the client.
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Reject API calls with 503 while MongoDB is unreachable instead of hanging.
function requireDatabase(req, res, next) {
  if (!isDatabaseReady()) {
    return res.status(503).json({ error: 'The database is not available right now. Make sure MongoDB is running.' });
  }
  next();
}

function apiNotFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Turns every error into the same JSON shape: { error: "message", details?: { field: "message" } }
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, ...(err.details && { details: err.details }) });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const details = {};
    for (const [field, issue] of Object.entries(err.errors)) {
      details[field] = issue.message;
    }
    return res.status(400).json({ error: 'Validation failed', details });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: 'Invalid identifier' });
  }
  if (err && err.code === 11000) {
    return res.status(409).json({ error: 'That record already exists' });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  if (err && (err.name === 'MongooseServerSelectionError' || err.name === 'MongoNetworkError')) {
    return res.status(503).json({ error: 'The database is not available right now. Make sure MongoDB is running.' });
  }
  console.error('Unexpected error:', err);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = { HttpError, requireDatabase, apiNotFound, errorHandler };
