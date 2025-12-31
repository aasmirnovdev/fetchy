export function createClient(config) {
  const {
    baseUrl = '',
    headers: defaultHeaders = {},
    timeout
  } = config;

  function withQuery(url, query) {
    if (!query) return url;

    const params = new URLSearchParams(query);
    return `${url}?${params.toString()}`;
  }

  async function request(options) {
    const {
      url,
      method = 'GET',
      headers = {},
      body,
      query
    } = options;

    const fullUrl = baseUrl + url;
    const finalUrl = withQuery(fullUrl, query);
    const finalHeaders = {...defaultHeaders, ...headers};
    const controller = new AbortController();
    const signal = controller.signal;
    let timer = null;

    if (timeout) {
      timer = setTimeout(() => controller.abort(), timeout)
    }

    const promise = (async () => {
      try {
        const response = await fetch(finalUrl, {
          method,
          headers: finalHeaders,
          body,
          signal
        });

        const contentType = response.headers.get('content-type');
        const data = contentType?.includes('application/json')
          ? await response.json()
          : await response.text();

        if (!response.ok) {
          return {
            ok: false,
            status: response.status,
            error: {
              type: 'http',
              message: 'HTTP error',
              data
            }
          };
        }

        return {
          ok: true,
          status: response.status,
          data
        }
      } catch(error) {
        if (error.name === 'AbortError') {
          return {
            ok: false,
            status: null,
            error: {
              type: timeout ? 'timeout' : 'abort',
              message: 'Request aborted'
            }
          };
        }

        return {
          ok: false,
          status: 500,
          error: {
            type: 'network',
            message: error.message || 'Network error'
          }
        };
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
    return request({...options, url, method: 'POST', body: JSON.stringify(body)});
  }

  function put(url, body, options = {}) {
    return request({...options, url, method: 'PUT', body: JSON.stringify(body)});
  }

  function patch(url, body, options = {}) {
    return request({...options, url, method: 'PATCH', body: JSON.stringify(body)});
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
    del };
}

