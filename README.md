# fetchy

Лёгкая HTTP-библиотека поверх fetch с единым форматом ответа, таймаутом, отменой запросов и хуками.
Без магии. Без зависимостей. Только то, что реально нужно.


## Идея и задача

fetchy решает типичные проблемы fetch:

- нет таймаута
- неудобная обработка ошибок
- нет отмены «из коробки»
- разрозненный формат ответа
- много повторяющегося кода

Цель библиотеки — дать простой и предсказуемый API для HTTP-запросов, который удобно использовать в приложениях и библиотеках.


## Установка

npm install fetchy


## Базовое использование

```
  import { createClient } from 'fetchy';

  const client = createClient({
    baseUrl: 'https://jsonplaceholder.typicode.com'
  });

  const { promise } = client.get('/posts');

  const result = await promise;

  if (result.ok) {
    console.log(result.data);
  } else {
    console.error(result.error);
  }
```


## Формат ответа

```
  // успех
  {
    ok: true,
    status: number,
    data: any
  }

  // ошибка
  {
    ok: false,
    status: number | null,
    error: {
      type: 'http' | 'network' | 'timeout' | 'abort',
      message: string,
      data?: any
    }
  }
```


## Размер и преимущества

- ~ 2–3 KB (без зависимостей);
- работает в браузере и Node;
- ESM + CJS;
- предсказуемый API;
- легко расширять.


## Auto JSON

Если `body` — объект:
- автоматически добавляется `Content-Type: application/json`
- тело сериализуется через `JSON.stringify`
- ответ автоматически парсится как JSON

```js
client.post('/posts', { title: 'Hello' });