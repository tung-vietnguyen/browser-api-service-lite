import { ApiError, ApiErrorPayload, RequestOptions } from './types';

function encodeBasicAuth(username: string, password: string): string {
  if (typeof btoa === 'function') {
    return btoa(`${username}:${password}`);
  }
  // Node fallback when tests run in Node
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(`${username}:${password}`).toString('base64');
  }
  throw new Error('No base64 encoder available');
}

export function createBasicAuthHeader(username: string, password: string): Record<string, string> {
  return { Authorization: `Basic ${encodeBasicAuth(username, password)}` };
}

function buildUrl(base?: string, path?: string, query?: Record<string, string | number | boolean>) {
  const url = path && /^(http|https):/.test(path) ? path : `${(base || '').replace(/\/$/, '')}/${(path || '').replace(/^\//, '')}`;
  if (!query || Object.keys(query).length === 0) return url;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => params.append(k, String(v)));
  return `${url}?${params.toString()}`;
}

export class ApiClient {
  baseUrl?: string;
  defaultHeaders: Record<string, string>;

  constructor(baseUrl?: string, defaultHeaders?: Record<string, string>) {
    this.baseUrl = baseUrl;
    this.defaultHeaders = defaultHeaders || {};
  }

  private async parseErrorResponse(response: Response): Promise<never> {
    const status = response.status;
    let body: unknown = null;
    try {
      body = await response.json();
    } catch (e) {
      try {
        body = await response.text();
      } catch (e2) {
        body = null;
      }
    }
    const payload: ApiErrorPayload = {
      status,
      message: (body && typeof body === 'object' && (body as any).message) || response.statusText || `HTTP ${status}`,
      body
    };
    throw new ApiError(payload);
  }

  private mergeHeaders(h?: Record<string, string>) {
    return Object.assign({}, this.defaultHeaders, h || {});
  }

  private async request<T>(method: string, path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    const url = buildUrl(this.baseUrl, path, opts?.query);
    const headers = this.mergeHeaders(opts?.headers);
    if (body != null && !(body instanceof FormData)) {
      headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    }
    const res = await fetch(url, {
      method,
      headers,
      body: body != null && !(body instanceof FormData) ? JSON.stringify(body) : (body as any),
      signal: opts?.signal
    });
    if (res.ok) {
      const text = await res.text();
      if (!text) return ({} as unknown) as T;
      try {
        return JSON.parse(text) as T;
      } catch (e) {
        // not json
        return (text as unknown) as T;
      }
    }
    return this.parseErrorResponse(res);
  }

  get<T>(path: string, opts?: RequestOptions): Promise<T> {
    return this.request<T>('GET', path, undefined, opts);
  }

  post<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.request<T>('POST', path, body, opts);
  }

  put<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.request<T>('PUT', path, body, opts);
  }

  delete<T>(path: string, opts?: RequestOptions): Promise<T> {
    return this.request<T>('DELETE', path, undefined, opts);
  }
}

export default ApiClient;
