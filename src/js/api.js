const BASE_URL = 'https://rickandmortyapi.com/api';
const responseCache = new Map();

const buildUrl = (endpoint, params = {}) => {
  const url = new URL(`${BASE_URL}${endpoint}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    const normalized = String(value).trim();
    if (normalized !== '' && normalized.toLowerCase() !== 'all') {
      url.searchParams.set(key, normalized);
    }
  });

  return url.toString();
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchJson = async (
  url,
  { emptyOn404 = false, retries = 2, timeout = 8000, signal } = {}
) => {
  if (responseCache.has(url)) {
    return responseCache.get(url);
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timeoutId);
        throw new DOMException('Aborted', 'AbortError');
      }
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
      const response = await fetch(url, { signal: controller.signal });

      if (response.status === 404 && emptyOn404) {
        const empty = {
          results: [],
          info: { count: 0, pages: 0, next: null, prev: null },
        };
        responseCache.set(url, empty);
        return empty;
      }

      if ((response.status === 429 || response.status >= 500) && attempt < retries) {
        await sleep(600 * (attempt + 1));
        continue;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${url}`);
      }

      const data = await response.json();
      responseCache.set(url, data);
      return data;
    } catch (error) {
      if (signal?.aborted) {
        throw error;
      }
      if (attempt < retries) {
        await sleep(600 * (attempt + 1));
        continue;
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onExternalAbort);
    }
  }
};

export const fetchCharacters = (params = {}, options = {}) =>
  fetchJson(buildUrl('/character', params), { emptyOn404: true, ...options });

export const fetchEpisodes = (params = {}, options = {}) =>
  fetchJson(buildUrl('/episode', params), { emptyOn404: true, ...options });

export const fetchCharacterById = (id) =>
  fetchJson(`${BASE_URL}/character/${id}`);

export const fetchEpisodeById = (id) =>
  fetchJson(`${BASE_URL}/episode/${id}`);

export const fetchByUrls = async (urls = [], limit = 20) => {
  const sliced = urls.slice(0, limit);
  if (!sliced.length) return [];

  const firstUrl = sliced[0];
  const resource = firstUrl.includes('/episode/') ? 'episode' : 'character';
  const ids = sliced.map((url) => url.split('/').pop()).filter(Boolean);

  if (!ids.length) return [];

  try {
    const data = await fetchJson(`${BASE_URL}/${resource}/${ids.join(',')}`);
    return Array.isArray(data) ? data : [data];
  } catch (error) {
    console.error('[API fetchByUrls]', error);
    return [];
  }
};