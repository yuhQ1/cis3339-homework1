// Entry point: `node server.js` (or `npm start` from the project root).
const { PORT, MONGODB_URI } = require('./config');
const { createApp } = require('./app');
const { connectDatabase, disconnectDatabase } = require('./db');

const RETRY_DELAY_MS = 5000;
let retryTimer = null;
let shuttingDown = false;

// Keeps trying until MongoDB answers, so the server can be started before MongoDB.
// While it is down, API calls answer 503 and /api/health reports "disconnected".
async function connectWithRetry() {
  try {
    await connectDatabase(MONGODB_URI);
    console.log('Connected to MongoDB.');
  } catch (error) {
    if (shuttingDown) return;
    console.error(`Could not connect to MongoDB (${error.message}). Retrying in ${RETRY_DELAY_MS / 1000}s...`);
    console.error('Is MongoDB Community Edition running? Check MONGODB_URI in the .env file.');
    retryTimer = setTimeout(connectWithRetry, RETRY_DELAY_MS);
  }
}

const server = createApp().listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Change PORT in .env.` : error.message);
  process.exit(1);
});

connectWithRetry();

async function shutdown() {
  shuttingDown = true;
  clearTimeout(retryTimer);
  server.close();
  await disconnectDatabase().catch(() => {});
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
