// Vite exposes VITE_ variables to the browser. Never put secrets here.
export const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export async function apiRequest(path, { method = 'GET', body, protectedRequest = false } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: 'include', // The browser sends the HttpOnly session cookie.
      cache: 'no-store',
      ...(body === undefined ? {} : {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  if (response.status === 401 && protectedRequest) {
    window.dispatchEvent(new Event('auth:expired'));
  }
  // Logout returns no content, so there is no JSON to read.
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const fields = {};
    // Spring returns field errors separately from the general message.
    if (Array.isArray(data?.errors)) {
      for (const error of data.errors) {
        if (error.field) fields[error.field] = error.message;
      }
    }
    const message = response.status >= 500
      ? 'The server could not complete the request. Please try again.'
      : typeof data?.detail === 'string' ? data.detail : 'Please check the form fields and try again.';
    throw new ApiError(message, response.status, fields);
  }
  if (!data || typeof data !== 'object') {
    throw new ApiError('The server returned an unexpected response. Please try again.', 502);
  }
  return data;
}
