import { createClient } from 'fetchy';

const client = await createClient({
  baseUrl: 'https://jsonplaceholder.typicode.com',
  timeout: 3000 // мс
});

const { promise } = await client.get('/posts');
const result = await promise;
console.log(result);