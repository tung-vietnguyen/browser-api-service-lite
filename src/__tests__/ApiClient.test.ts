import ApiClient, { createBasicAuthHeader } from '../ApiClient';
import { ApiError } from '../types';

describe('ApiClient', () => {
  beforeEach(() => {
    (global as any).fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('parses successful JSON GET responses', async () => {
    const mock = { ok: true, status: 200, text: async () => JSON.stringify({ hello: 'world' }) };
    (global as any).fetch.mockResolvedValue(mock);
    const c = new ApiClient('https://api.example');
    const res = await c.get<{ hello: string }>('path');
    expect(res.hello).toBe('world');
    expect((global as any).fetch).toHaveBeenCalled();
  });

  it('throws ApiError with parsed JSON body on non-2xx', async () => {
    const body = { message: 'bad request', code: 'BAD' };
    const mock = { ok: false, status: 400, statusText: 'Bad Request', json: async () => body, text: async () => JSON.stringify(body) };
    (global as any).fetch.mockResolvedValue(mock);
    const c = new ApiClient('https://api.example');
    await expect(c.get('path')).rejects.toThrow(ApiError);
    await expect(c.get('path')).rejects.toMatchObject({ status: 400 });
  });

  it('creates Basic Auth header', () => {
    const h = createBasicAuthHeader('u', 'p');
    expect(h.Authorization).toMatch(/Basic\s+[A-Za-z0-9+/=]+/);
  });
});
