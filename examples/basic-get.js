import { createClient } from 'fetchy';

const client = createClient({
  baseUrl: 'https://jsonplaceholder.typicode.com'
});

const { promise } = await client.get('/posts/1');
const result = await promise;

console.log(result);
