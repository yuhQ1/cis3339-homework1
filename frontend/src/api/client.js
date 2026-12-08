// Small wrapper around fetch(): always talks to /api, always sends/receives JSON, and turns every
// failure (network down, 4xx, 5xx) into an ApiError with a message that is safe to show to the user.
export class ApiError extends Error {
  constructor(message, { status = 0, details = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details // field-level messages, e.g. { studentId: 'This student ID is already in use' }
  }
}

async function request(method, path, body) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Cannot reach the server. Check that the application is running and try again.')
  }

  let data = null
  const text = await response.text()
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }
  if (!response.ok) {
    throw new ApiError(data?.error || `The request failed (HTTP ${response.status}).`, {
      status: response.status,
      details: data?.details || {},
    })
  }
  return data
}

export const http = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  delete: (path) => request('DELETE', path),
}
