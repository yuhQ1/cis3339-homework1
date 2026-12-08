// Database connection helpers.
// Collections and indexes are created automatically: Model.init() builds every index declared in the
// schemas (which also creates the collection), so an empty or missing database needs no manual setup.
const mongoose = require('mongoose');
require('./models/Student');
require('./models/Course');
require('./models/Enrollment');

mongoose.set('strictQuery', true);

async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Check the .env file at the project root.');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
  // Create collections and unique indexes on first use (a no-op when they already exist).
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}

async function disconnectDatabase() {
  await mongoose.disconnect();
}

module.exports = { connectDatabase, disconnectDatabase, isDatabaseReady };
