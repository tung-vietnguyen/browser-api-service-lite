export interface RequestOptions {
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean>;
  signal?: AbortSignal;
}

export interface ApiErrorPayload {
  status: number;
  message: string;
  code?: string;
  details?: unknown;
  body?: unknown;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;
  body?: unknown;

  constructor(payload: ApiErrorPayload) {
    super(payload.message || `HTTP ${payload.status}`);
    this.name = 'ApiError';
    this.status = payload.status;
    this.code = payload.code;
    this.details = payload.details;
    this.body = payload.body;
  }
}
