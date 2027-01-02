import { fetchEpisodes } from './js/api.js';
import { createEpisodesMarkup } from './js/create-episodes-markup.js';
import { initModalsListeners, openEpisodeModal } from './js/modals.js';
import { initTagsDrag } from './js/tags-drag.js';
import { initScrollToTop, scrollToCatalogTop } from './js/scroll-to-top.js';

const NAME_REGEX = /^[a-zA-Z0-9\s.'-]*$/;
const SENTINEL_MARGIN = 200; 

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
  buffer: [],
  apiPage: 0,
  totalPages: 1,
  loading: false,
};

let timer = null;
let reqId = 0;
let activeController = null;

const getBatchSize = () => {
  if (window.innerWidth >= 1280) return 12; 
  if (window.innerWidth >= 768) return 6;  
  return 3;                                 
};

const setLoader = (v) => {
  if (refs.loader) refs.loader.hidden = !v;
};

const setEmpty = (v) => {
  if (refs.empty) refs.empty.hidden = !v;
  if (refs.list) refs.list.hidden = v;
};

const hasMore = () =>
  state.buffer.length > 0 || state.apiPage < state.totalPages;

const isSentinelVisible = () => {
  if (!refs.sentinel || refs.list?.hidden) return false;
  return (
    refs.sentinel.getBoundingClientRect().top <=
    window.innerHeight + SENTINEL_MARGIN
  );
};

const animateCards = (startIndex = 0) => {
  const items = Array.from(refs.list?.children || []).slice(startIndex);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  items.forEach((item, index) => {
    item.animate(
      [
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      {
        duration: 280,
        delay: Math.min(index * 18, 220),
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'backwards',
      }
    );
  });
};

const fillBuffer = async (batchSize, signal) => {
  while (state.buffer.length < batchSize && state.apiPage < state.totalPages) {
    if (signal.aborted) return;
    const nextPage = state.apiPage + 1;
    const data = await fetchEpisodes(
      { page: nextPage, ...state.filters },
      { signal }
    );
    if (!data || signal.aborted) return;

    state.apiPage = nextPage;
    state.totalPages = Number(data.info?.pages) || 0;

    if (Array.isArray(data.results) && data.results.length) {
      state.buffer.push(...data.results);
    } else {
      state.totalPages = state.apiPage;
      break;
    }
  }
};

const tryLoadMore = () => {
  if (!state.loading && hasMore() && isSentinelVisible()) {
    loadNextBatch(false);
  }
};

const loadNextBatch = async (reset = false, shouldScroll = false) => {
  if (state.loading && !reset) return;
  if (!reset && !hasMore()) return;

  if (reset && activeController) {
    activeController.abort();
  }

  const controller = new AbortController();
  activeController = controller;
  const id = ++reqId;
  const batchSize = getBatchSize();
  let hadError = false;

  state.loading = true;
  setLoader(true);

  if (reset) {
    state.buffer = [];
    state.apiPage = 0;
    state.totalPages = 1;
  }

  try {
    await fillBuffer(batchSize, controller.signal);
    if (id !== reqId || controller.signal.aborted) return;

    const batch = state.buffer.splice(0, batchSize);

    if (!batch.length) {
      if (reset) {
        if (refs.list) refs.list.innerHTML = '';
        setEmpty(true);
        if (shouldScroll) {
          scrollToCatalogTop('.episodes-section', { onlyIfBelow: true });
        }
      }
      return;
    }

    setEmpty(false);
    const html = createEpisodesMarkup(batch);

    if (reset) {
      if (refs.list) {
        refs.list.innerHTML = html;
        animateCards(0);
      }
      if (shouldScroll) {
        scrollToCatalogTop('.episodes-section', { onlyIfBelow: true });
      }
    } else if (refs.list) {
      const startIndex = refs.list.children.length;
      refs.list.insertAdjacentHTML('beforeend', html);
      animateCards(startIndex);
    }
  } catch (error) {
    if (error.name === 'AbortError' || id !== reqId) return;
    hadError = true;
    console.warn('[Episodes] Failed to load:', error);
    if (reset && refs.list && !refs.list.children.length) {
      setEmpty(true);
    }
  } finally {
    if (id === reqId) {
      state.loading = false;
      setLoader(false);
      if (!hadError && !(reset && shouldScroll)) {
        tryLoadMore();
      }
    }
  }
};

if (refs.sentinel) {
  new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) tryLoadMore();
    },
    { rootMargin: `0px 0px ${SENTINEL_MARGIN}px 0px` }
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
  loadNextBatch(true, true);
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
initScrollToTop('.episodes-section');
loadNextBatch(true, false);
initTagsDrag();