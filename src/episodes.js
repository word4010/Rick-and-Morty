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
  loader: document.querySelector('[data-episodes-loader]'),
};

const state = {
  filters: { name: '', episode: '' },
};

let timer = null;
let reqId = 0;
let activeController = null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const setLoader = (v) => {
  if (refs.loader) refs.loader.hidden = !v;
};

const setEmpty = (v) => {
  if (refs.empty) refs.empty.hidden = !v;
  if (refs.list) refs.list.hidden = v;
};

const animateCards = (startIndex = 0) => {
  const items = Array.from(refs.list?.children || []).slice(startIndex);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  items.forEach((item, index) => {
    item.animate(
      [
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      {
        duration: 380,
        delay: Math.min(index * 25, 350),
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'backwards',
      }
    );
  });
};

const fetchEpisodesPageWithRetry = async (params, signal, maxRetries = 2) => {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fetchEpisodes(params, { signal });
    } catch (error) {
      if (error.name === 'AbortError' || signal.aborted) throw error;
      if (attempt < maxRetries) {
        await sleep(1500);
        continue;
      }
      throw error;
    }
  }
};

const loadAllEpisodes = async () => {
  if (activeController) {
    activeController.abort();
  }

  const controller = new AbortController();
  activeController = controller;

  const id = ++reqId;
  setLoader(true);

  try {
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
      const data = await fetchEpisodesPageWithRetry(
        { page, ...state.filters },
        controller.signal
      );
      if (id !== reqId || controller.signal.aborted) return;

      const results = Array.isArray(data?.results) ? data.results : [];
      totalPages = Number(data?.info?.pages) || 0;

      if (!results.length) {
        if (page === 1) {
          if (refs.list) refs.list.innerHTML = '';
          setEmpty(true);
        }
        break;
      }

      setEmpty(false);
      const html = createEpisodesMarkup(results);

      if (page === 1) {
        if (refs.list) {
          refs.list.innerHTML = html;
          animateCards(0);
        }
        if (window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else if (refs.list) {
        const startIndex = refs.list.children.length;
        refs.list.insertAdjacentHTML('beforeend', html);
        animateCards(startIndex);
      }

      page += 1;
    }
  } catch (error) {
    if (error.name === 'AbortError' || id !== reqId) return;
    console.warn('[Episodes] Failed to load:', error);
    if (refs.list && !refs.list.children.length) {
      setEmpty(true);
    }
  } finally {
    if (id === reqId) {
      setLoader(false);
    }
  }
};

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
  loadAllEpisodes();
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
loadAllEpisodes();
initTagsDrag();