import { getUrlWithQuery, sleep } from "./utils.js";

const MAX_RETRIES = 2;
const BASE_DELAY = 500;

export function createClient(config) {
  const {
    baseUrl = 'https://jsonplaceholder.typicode.com',
    headers: defaultHeaders = {},
    timeout,
    beforeRequest,
    afterResponse
  } = config;

  async function request(options) {
    let req = options;

    if (beforeRequest) {
      req = beforeRequest(req) || req;
    }

    const {
      url,
      method = 'GET',
      headers = {},
      body,
      query
    } = req;

    const fullUrl = baseUrl + url;
    const finalUrl = getUrlWithQuery(fullUrl, query);
    const mergedHeaders = { ...defaultHeaders, ...headers };
    const finalHeaders = normalizeHeaders(mergedHeaders, body);
    const controller = new AbortController();
    const signal = controller.signal;
    let timer = null;
    let abortedByTimeout = false;

    if (timeout) {
      timer = setTimeout(() => {
        abortedByTimeout = true;
        controller.abort();
      }, timeout);
    }

    const promise = (async () => {
      let result = null;

      const isRetryableMethod = method === 'GET' || method === 'HEAD';
      let attempt = 0;

      try {
        while (true) {
          try {
            const response = await fetch(finalUrl, {
              method,
              headers: finalHeaders,
              body: normalizeRequestBody(body, finalHeaders),
              signal
            });

            const contentType = response.headers.get('content-type');
            const data = contentType?.includes('application/json')
              ? await response.json()
              : await response.text();

            if (
              !response.ok &&
              response.status >= 500 &&
              isRetryableMethod &&
              attempt < MAX_RETRIES
            ) {
              attempt++;
              const delay = BASE_DELAY * 2 ** (attempt - 1);
              await sleep(delay);
              continue;
            }

            result = response.ok
              ? { ok: true, status: response.status, data }
              : {
                  ok: false,
                  status: response.status,
                  error: {
                    type: 'http',
                    message: 'HTTP error',
                    data
                  }
                };

            if (afterResponse) {
              result = afterResponse(result) || result;
            }

            return result;

          } catch (error) {
            if (error.name === 'AbortError') {
              result = {
                ok: false,
                status: null,
                error: {
                  type: 'abort',
                  message: 'Request aborted'
                }
              };
            } else if (isRetryableMethod && attempt < MAX_RETRIES) {
              attempt++;
              const delay = BASE_DELAY * 2 ** (attempt - 1);
              await sleep(delay);
              continue;
            } else {
              result = {
                ok: false,
                status: null,
                error: {
                  type: 'network',
                  message: error.message || 'Network error'
                }
              };
            }

            if (afterResponse) {
              result = afterResponse(result) || result;
            }

            return result;
          }
        }
      } finally {
        if (timer) clearTimeout(timer);
      }
    })();

    return {
      promise,
      cancel: () => controller.abort(),
    }
  }

  function get(url, options = {}) {
    return request({...options, url, method: 'GET'});
  }

  function post(url, body, options = {}) {
  return request({ ...options, url, method: 'POST', body });
}

function put(url, body, options = {}) {
  return request({ ...options, url, method: 'PUT', body });
}

function patch(url, body, options = {}) {
  return request({ ...options, url, method: 'PATCH', body });
}

  function del(url, options = {}) {
    return request({...options, url, method: 'DELETE'});
  }

  return {
    request,
    get,
    post,
    put,
    patch,
    del
  };
}

