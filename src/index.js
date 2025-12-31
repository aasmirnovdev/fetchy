import { createClient } from "./client.js";

const test = {
  "userId": 1,
    "id": 1,
    "title": "sunt aut facere repellat provident occaecati excepturi optio reprehenderit",
    "body": "quia et suscipit\nsuscipit recusandae consequuntur expedita et cum\nreprehenderit molestiae ut ut quas totam\nnostrum rerum est autem sunt rem eveniet architecto"
}

console.log(
  await createClient({baseUrl: 'https://jsonplaceholder.typicode.com', beforeRequest: () => console.log(123), afterResponse: () => console.log(123)})
  .get('/posts', {query: '_limit=10'})
);

// const { promise, cancel } = await createClient({baseUrl: 'https://jsonplaceholder.typicode.com'}).get('/posts');
// cancel();
// const result = await promise;
// console.log(result);
// console.log(
//   await createClient({baseUrl: 'https://jsonplaceholder.typicode.com'})
//   .post('/posts', {body: test})
// );

// console.log(
//   await createClient({baseUrl: 'https://httpbin.org/'})
//   .get('status/404')
// );

