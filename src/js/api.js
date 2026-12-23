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

const fetchJson = async (url, { emptyOn404 = false } = {}) => {
  if (responseCache.has(url)) {
    return responseCache.get(url);
  }

  const response = await fetch(url);

  if (response.status === 404 && emptyOn404) {
    const empty = {
      results: [],
      info: { count: 0, pages: 0, next: null, prev: null },
    };
    responseCache.set(url, empty);
    return empty;
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }

  const data = await response.json();
  responseCache.set(url, data);
  return data;
};

export const fetchCharacters = (params = {}) =>
  fetchJson(buildUrl('/character', params), { emptyOn404: true });

export const fetchEpisodes = (params = {}) =>
  fetchJson(buildUrl('/episode', params), { emptyOn404: true });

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
