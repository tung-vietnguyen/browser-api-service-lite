# browser-api-service-lite

Lightweight browser fetch API client with structured errors and Basic Auth helper.

Quick example

```ts
import ApiClient, { createBasicAuthHeader } from 'browser-api-service-lite';

const client = new ApiClient('https://api.example', { 'X-App': 'demo' });
const auth = createBasicAuthHeader('user', 'pass');
const res = await client.post('/login', { foo: 'bar' }, { headers: auth });
```

See `src` for types and source. Build with `npm run build`. Tests: `npm test`.
