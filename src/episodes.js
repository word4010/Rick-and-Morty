import { fetchEpisodes } from './js/api.js';
import { createEpisodesMarkup } from './js/create-episodes-markup.js';
import { initModalsListeners, openEpisodeModal } from './js/modals.js';
import { initTagsDrag } from './js/tags-drag.js';

const NAME_REGEX = /^[a-zA-Z0-9\s.'-]*$/;

const refs = {
  form: document.querySelector('.episodes-filters'),
  nameInput: document.querySelector('#episode-name-input'),
  seasonSelect: document.querySelector('#episode-season-select'),
  list: document.querySelector('[data-episodes-list]'),
  empty: document.querySelector('[data-episodes-empty]'),
  sentinel: document.querySelector('[data-episodes-sentinel]'),
  loader: document.querySelector('[data-episodes-loader]'),
};

const state = {
  filters: { name: '', episode: '' },
  page: 0,
  totalPages: 1,
  loading: false,
};

let timer = null;
let retryTimer = null;
let reqId = 0;

const setLoader = (v) => {
  if (refs.loader) refs.loader.hidden = !v;
};

const setEmpty = (v) => {
  if (refs.empty) refs.empty.hidden = !v;
  if (refs.list) refs.list.hidden = v;
};

const loadPage = async (reset = false) => {
  if (state.loading) return;
  if (!reset && state.page >= state.totalPages) return;

  clearTimeout(retryTimer);
  const id = ++reqId;
  state.loading = true;
  setLoader(true);

  try {
    const nextPage = reset ? 1 : state.page + 1;
    const { results = [], info = {} } = await fetchEpisodes({
      page: nextPage,
      ...state.filters,
    });
    if (id !== reqId) return;

    state.page = nextPage;
    state.totalPages = info.pages || 0;

    if (!results.length) {
      if (reset) {
        refs.list.innerHTML = '';
        setEmpty(true);
      }
      return;
    }

    setEmpty(false);
    const html = createEpisodesMarkup(results);
    if (reset) {
      refs.list.innerHTML = html;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      refs.list.insertAdjacentHTML('beforeend', html);
    }
  } catch (error) {
    if (id !== reqId) return;
    console.warn('[Episodes] Request failed, retrying:', error);

    if (reset) {
      retryTimer = setTimeout(() => {
        if (id === reqId) loadPage(true);
      }, 2500);
    } else if (refs.list && !refs.list.children.length) {
      setEmpty(true);
    }
  } finally {
    if (id === reqId) {
      state.loading = false;
      setLoader(false);
    }
  }
};

if (refs.sentinel) {
  new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting && state.page > 0 && state.page < state.totalPages) {
        loadPage(false);
      }
    },
    { rootMargin: '400px 0px' }
  ).observe(refs.sentinel);
}

const applyFilters = () => {
  const name = refs.nameInput?.value.trim() || '';
  if (!NAME_REGEX.test(name)) {
    refs.nameInput?.setCustomValidity("Only letters, numbers, spaces, . - '");
    refs.nameInput?.reportValidity();
    return;
  }
  refs.nameInput?.setCustomValidity('');

  const season = refs.seasonSelect?.value || 'all';
  state.filters = {
    name,
    episode: season === 'all' ? '' : season,
  };
  state.page = 0;
  state.totalPages = 1;
  loadPage(true);
};

refs.form?.addEventListener('submit', (e) => e.preventDefault());

refs.nameInput?.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(applyFilters, 300);
});

refs.seasonSelect?.addEventListener('change', applyFilters);

refs.list?.addEventListener('click', (event) => {
  const card = event.target.closest('[data-episode-id]');
  if (card) openEpisodeModal(card.dataset.episodeId);
});

initModalsListeners();
loadPage(true);

initTagsDrag();