import { createClient } from 'fetchy';

const client = await createClient({
  baseUrl: 'https://jsonplaceholder.typicode.com'
});

const { promise, cancel } = await client.get('/posts');

setTimeout(() => {
  cancel();
}, 100);

const result = await promise;
console.log(result);
