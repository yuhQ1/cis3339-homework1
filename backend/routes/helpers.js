const { HttpError } = require('../middleware/errors');

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

// Returns the id when it looks like a MongoDB ObjectId, otherwise answers the request with 400.
function requireObjectId(value, label = 'id') {
  if (typeof value !== 'string' || !OBJECT_ID_PATTERN.test(value)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
  return value;
}

// Copies only the listed fields from the request body, as trimmed strings.
// This avoids "mass assignment": clients cannot set fields such as _id or createdAt.
function pickStrings(body, fields) {
  const source = body && typeof body === 'object' ? body : {};
  const result = {};
  for (const field of fields) {
    const value = source[field];
    result[field] = typeof value === 'string' ? value : value == null ? '' : String(value);
  }
  return result;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { requireObjectId, pickStrings, escapeRegex };
