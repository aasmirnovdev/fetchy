var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.js
var index_exports = {};
__export(index_exports, {
  createClient: () => createClient
});
module.exports = __toCommonJS(index_exports);

// src/utils.js
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// src/client.js
var MAX_RETRIES = 2;
var BASE_DELAY = 500;
function createClient(config) {
  const {
    baseUrl = "",
    headers: defaultHeaders = {},
    timeout,
    beforeRequest,
    afterResponse
  } = config;
  function withQuery(url, query) {
    if (!query) return url;
    const params = new URLSearchParams(query);
    return `${url}?${params.toString()}`;
  }
  async function request(options) {
    let req = options;
    if (beforeRequest) {
      req = beforeRequest(req) || req;
    }
    const {
      url,
      method = "GET",
      headers = {},
      body,
      query
    } = req;
    const fullUrl = baseUrl + url;
    const finalUrl = withQuery(fullUrl, query);
    const finalHeaders = { ...defaultHeaders, ...headers };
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
      const isRetryableMethod = method === "GET" || method === "HEAD";
      let attempt = 0;
      try {
        while (true) {
          try {
            const response = await fetch(finalUrl, {
              method,
              headers: finalHeaders,
              body,
              signal
            });
            const contentType = response.headers.get("content-type");
            const data = (contentType == null ? void 0 : contentType.includes("application/json")) ? await response.json() : await response.text();
            if (!response.ok && response.status >= 500 && isRetryableMethod && attempt < MAX_RETRIES) {
              attempt++;
              const delay = BASE_DELAY * 2 ** (attempt - 1);
              await sleep(delay);
              continue;
            }
            result = response.ok ? { ok: true, status: response.status, data } : {
              ok: false,
              status: response.status,
              error: {
                type: "http",
                message: "HTTP error",
                data
              }
            };
            if (afterResponse) {
              result = afterResponse(result) || result;
            }
            return result;
          } catch (error) {
            if (error.name === "AbortError") {
              result = {
                ok: false,
                status: null,
                error: {
                  type: "abort",
                  message: "Request aborted"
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
                  type: "network",
                  message: error.message || "Network error"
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
      cancel: () => controller.abort()
    };
  }
  function get(url, options = {}) {
    return request({ ...options, url, method: "GET" });
  }
  function post(url, body, options = {}) {
    return request({ ...options, url, method: "POST", body: JSON.stringify(body) });
  }
  function put(url, body, options = {}) {
    return request({ ...options, url, method: "PUT", body: JSON.stringify(body) });
  }
  function patch(url, body, options = {}) {
    return request({ ...options, url, method: "PATCH", body: JSON.stringify(body) });
  }
  function del(url, options = {}) {
    return request({ ...options, url, method: "DELETE" });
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createClient
});
//# sourceMappingURL=index.cjs.map