// Loads configuration from the real .env file at the project root (one level above backend/).
// The path is explicit so the app finds it no matter which directory it is started from.
// Variables that are already set in the environment win over the file (useful for tests).
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

module.exports = {
  PORT,
  MONGODB_URI,
  FRONTEND_DIST: path.join(__dirname, '..', 'frontend', 'dist'),
};
