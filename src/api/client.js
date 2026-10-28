import { apiConfig } from './config.js';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'REQUEST_ERROR', details = null, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function readCsrfCookie() {
  if (typeof document === 'undefined') return '';
  try {
    const cookie = document.cookie.split('; ').find((value) => value.startsWith('XSRF-TOKEN='));
    return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : '';
  } catch { return ''; }
}

export function createApiClient({ baseUrl = '/api', timeoutMs = 10000, fetchImpl = globalThis.fetch,
  credentials = 'include', getCsrfToken = readCsrfCookie } = {}) {
  let accessToken = '';
  const prefix = baseUrl.replace(/\/+$/, '');

  async function request(path, { method = 'GET', query, body, headers: extraHeaders, signal,
    timeoutMs: requestTimeout = timeoutMs } = {}) {
    if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
      throw new TypeError('API paths must start with one slash and be relative to the configured API base URL.');
    }
    if (!Number.isFinite(requestTimeout) || requestTimeout <= 0) throw new TypeError('API timeout must be positive.');
    if (signal?.aborted) throw new ApiError('Request cancelled.', { code: 'ABORTED' });
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query ?? {})) {
      for (const entry of Array.isArray(value) ? value : [value]) {
        if (entry !== undefined && entry !== null) params.append(key, String(entry));
      }
    }
    const queryString = params.toString();
    const url = `${prefix}${path}${queryString ? `${path.includes('?') ? '&' : '?'}${queryString}` : ''}`;
    const headers = new Headers(extraHeaders);
    if (!headers.has('Accept')) headers.set('Accept', 'application/json');
    if (accessToken && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${accessToken}`);
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())) {
      const csrfToken = getCsrfToken();
      if (csrfToken && !headers.has('X-XSRF-TOKEN')) headers.set('X-XSRF-TOKEN', csrfToken);
    }
    let payload;
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      payload = body;
      // The browser supplies the multipart boundary.
      headers.delete('Content-Type');
    } else if (body !== undefined) {
      payload = JSON.stringify(body);
      if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    }
    const controller = new AbortController();
    const abort = () => controller.abort();
    signal?.addEventListener('abort', abort, { once: true });
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, requestTimeout);
    try {
      const response = await fetchImpl(url, { method, headers, body: payload, credentials, signal: controller.signal });
      const text = await response.text();
      let data = null;
      if (text.trim()) {
        try { data = JSON.parse(text); }
        catch (cause) {
          if (response.ok) throw new ApiError('Expected a JSON response. Check the API base URL and backend response.', {
            status: response.status, code: 'INVALID_RESPONSE', cause,
          });
        }
      }
      if (!response.ok) {
        const error = data?.error && typeof data.error === 'object' ? data.error : data;
        throw new ApiError(typeof error?.message === 'string' ? error.message : `Request failed (${response.status}).`, {
          status: response.status, code: typeof error?.code === 'string' ? error.code : `HTTP_${response.status}`, details: data,
        });
      }
      return response.status === 204 || response.status === 205 || !text.trim() ? undefined : data;
    } catch (cause) {
      if (cause instanceof ApiError) throw cause;
      if (signal?.aborted) throw new ApiError('Request cancelled.', { code: 'ABORTED', cause });
      if (timedOut) throw new ApiError('The server took too long to respond.', { code: 'TIMEOUT', cause });
      throw new ApiError('Cannot reach the server. Please try again.', { code: 'NETWORK_ERROR', cause });
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  }

  return {
    request,
    get: (path, options) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
    // Optional Bearer-token integration. No credentials are written to browser storage.
    setAccessToken: (token) => { accessToken = typeof token === 'string' ? token : ''; },
  };
}

// Creating this client makes no requests. Pages are not connected to it yet.
export const apiClient = createApiClient(apiConfig);
