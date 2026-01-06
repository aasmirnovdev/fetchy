function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getUrlWithQuery(url, query) {
  if (!query) return url;

  const params = new URLSearchParams(query);
  return `${url}?${params.toString()}`;
}

export { sleep, getUrlWithQuery };