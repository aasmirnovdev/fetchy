import { createClient } from 'fetchy';

const client =  await createClient({
  beforeRequest(req) {
    console.log('→', req.method, req.url);
    return req;
  },
  afterResponse(res) {
    console.log('←', res.status);
    return res;
  }
});

const { promise } = client.get('/posts');
await promise;