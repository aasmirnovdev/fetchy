function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getUrlWithQuery(url, query) {
  if (!query) return url;

  const params = new URLSearchParams(query);
  return `${url}?${params.toString()}`;
}

function normalizeRequestBody(body, headers = {}) {
  if (!body) return body;

  const contentType = headers['Content-Type'] || headers['content-type'];

  if (
    typeof body === 'object' &&
    !(body instanceof FormData) &&
    contentType?.includes('application/json')
  ) {
    return JSON.stringify(body);
  }

  return body;
}

function normalizeHeaders(headers = {}, body) {
  const result = { ...headers };

  if (
    body &&
    typeof body === 'object' &&
    !(body instanceof FormData) &&
    !result['Content-Type'] &&
    !result['content-type']
  ) {
    result['Content-Type'] = 'application/json';
  }

  return result;
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type');

  if (contentType?.includes('application/json')) {
    return response.json();
  }

  return response.text();
}

async function handleResponse(response) {
  const data = await parseResponse(response);

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: {
        type: 'http',
        message: response.statusText,
        data
      }
    };
  }

  return {
    ok: true,
    status: response.status,
    data
  };
}

export { sleep, getUrlWithQuery, normalizeRequestBody, handleResponse, normalizeHeaders };