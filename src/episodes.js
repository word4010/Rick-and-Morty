import './js/create-episodes-markup.js';
import { fetchEpisodes } from './js/api.js';
import { createEpisodesMarkup } from './js/create-episodes-markup.js';
import { initModalsListeners, openEpisodeModal } from './js/modals.js';

const STORAGE_KEY = 'rm_episodes_second_half';
const NAME_REGEX = /^[a-zA-Z0-9\s.'-]*$/;

const refs = {
  form: document.querySelector('.episodes-filters'),
  nameInput: document.querySelector('#episode-name-input'),
  seasonSelect: document.querySelector('#episode-season-select'),
  list: document.querySelector('[data-episodes-list]'),
  empty: document.querySelector('[data-episodes-empty]'),
  loadMoreBtn: document.querySelector('[data-episodes-load-more]'),
  container: document.querySelector('.catalog__container'),
};

const state = {
  filters: { name: '', episode: '' },
  apiPage: 1,
  totalApiPages: 0,
  loadMoreClicks: 0,
  isLoading: false,
  infiniteScrollEnabled: false,
};

let debounceTimer = null;
let sentinel = null;
let observer = null;

const isDesktop = () => window.matchMedia('(min-width: 1280px)').matches;

const saveSecondHalf = (items) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
};

const readSecondHalf = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const updateEmptyState = (isEmpty) => {
  if (refs.empty) refs.empty.hidden = !isEmpty;
  if (refs.list) refs.list.hidden = isEmpty;
};

const updateLoadMoreButton = () => {
  if (!refs.loadMoreBtn) return;
  const hasCachedHalf = !isDesktop() && readSecondHalf().length > 0;
  const hasMoreApiPages = state.apiPage < state.totalApiPages;
  const canLoadMore = hasCachedHalf || hasMoreApiPages;

  refs.loadMoreBtn.hidden = !canLoadMore;
  refs.loadMoreBtn.disabled = state.isLoading || !canLoadMore;
};

const renderCards = (items, { append = false } = {}) => {
  if (!refs.list) return;
  const markup = createEpisodesMarkup(items);
  if (append) {
    refs.list.insertAdjacentHTML('beforeend', markup);
  } else {
    refs.list.innerHTML = markup;
  }
};

const loadPage = async ({ reset = false } = {}) => {
  if (state.isLoading) return;
  state.isLoading = true;
  updateLoadMoreButton();

  try {
    if (reset) {
      state.apiPage = 1;
      state.loadMoreClicks = 0;
      saveSecondHalf([]);
    }

    const { results = [], info = {} } = await fetchEpisodes({
      page: state.apiPage,
      ...state.filters,
    });

    state.totalApiPages = info.pages || 0;

    if (!results.length) {
      renderCards([], { append: false });
      updateEmptyState(true);
      updateLoadMoreButton();
      return;
    }

    updateEmptyState(false);

    if (isDesktop()) {
      saveSecondHalf([]);
      renderCards(results, { append: !reset });
    } else {
      const firstHalf = results.slice(0, 10);
      const secondHalf = results.slice(10, 20);
      saveSecondHalf(secondHalf);
      renderCards(firstHalf, { append: !reset });
    }
  } catch {
    renderCards([], { append: false });
    updateEmptyState(true);
  } finally {
    state.isLoading = false;
    updateLoadMoreButton();
  }
};

const handleLoadMore = async () => {
  if (state.isLoading) return;
  state.loadMoreClicks += 1;

  if (!isDesktop() && state.loadMoreClicks % 2 === 1) {
    const cached = readSecondHalf();
    if (cached.length) {
      renderCards(cached, { append: true });
      saveSecondHalf([]);
      updateLoadMoreButton();
      return;
    }
  }

  if (state.apiPage >= state.totalApiPages) {
    updateLoadMoreButton();
    return;
  }

  state.apiPage += 1;
  await loadPage({ reset: false });
};

const syncFiltersFromForm = () => {
  const rawName = refs.nameInput?.value.trim() || '';
  if (!NAME_REGEX.test(rawName)) {
    refs.nameInput?.setCustomValidity('Only letters, numbers, spaces, . - \'');
    refs.nameInput?.reportValidity();
    return;
  }
  refs.nameInput?.setCustomValidity('');

  const season = refs.seasonSelect?.value || 'all';
  state.filters = {
    name: rawName,
    episode: season === 'all' ? '' : season,
  };

  loadPage({ reset: true });
};

const initInfiniteScroll = () => {
  if (!refs.container || !refs.loadMoreBtn) return;

  sentinel = document.createElement('div');
  sentinel.className = 'infinite-sentinel';
  sentinel.setAttribute('aria-hidden', 'true');
  refs.container.appendChild(sentinel);

  observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry?.isIntersecting || !state.infiniteScrollEnabled) return;
      if (!refs.loadMoreBtn.hidden && !refs.loadMoreBtn.disabled) {
        handleLoadMore();
      }
    },
    { rootMargin: '240px' }
  );

  observer.observe(sentinel);
};

refs.form?.addEventListener('submit', (e) => e.preventDefault());

refs.nameInput?.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(syncFiltersFromForm, 300);
});

refs.seasonSelect?.addEventListener('change', syncFiltersFromForm);

refs.loadMoreBtn?.addEventListener('click', () => {
  state.infiniteScrollEnabled = true;
  handleLoadMore();
});

refs.list?.addEventListener('click', (event) => {
  const card = event.target.closest('[data-episode-id]');
  if (card) openEpisodeModal(card.dataset.episodeId);
});

initModalsListeners();
initInfiniteScroll();
loadPage({ reset: true });
