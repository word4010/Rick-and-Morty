const BASE_URL = 'https://rickandmortyapi.com/api';

const request = async (endpoint, params = {}) => {
  const url = new URL(`${BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      url.searchParams.set(key, String(value).trim());
    }
  });

  const response = await fetch(url);
  if (response.status === 404) {
    return { results: [], info: { pages: 0, count: 0, next: null, prev: null } };
  }
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
};

export const fetchCharacters = (params = {}) => request('/character', params);
export const fetchEpisodes = (params = {}) => request('/episode', params);
export const fetchCharacterById = (id) => request(`/character/${id}`);
export const fetchEpisodeById = (id) => request(`/episode/${id}`);

export const fetchByUrls = async (urls = [], limit = 20) => {
  const sliced = urls.slice(0, limit);
  const settled = await Promise.allSettled(
    sliced.map(async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed: ${url}`);
      return res.json();
    })
  );

  return settled
    .filter((item) => item.status === 'fulfilled')
    .map((item) => item.value);
};
