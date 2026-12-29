import { fetchCharacters } from './js/api.js';
import { createCharactersMarkup } from './js/create-characters-markup.js';
import { initModalsListeners, openCharacterModal } from './js/modals.js';
import { initTagsDrag } from './js/tags-drag.js';

const NAME_REGEX = /^[a-zA-Z0-9\s.'-]*$/;
const BATCH_SIZE = 8; 
const SCROLL_DELAY_MS = 1500;

const refs = {
  form: document.querySelector('.characters-filters'),
  nameInput: document.querySelector('#character-name-input'),
  statusSelect: document.querySelector('#character-status-select'),
  speciesSelect: document.querySelector('#character-species-select'),
  genderSelect: document.querySelector('#character-gender-select'),
  list: document.querySelector('[data-characters-list]'),
  empty: document.querySelector('[data-characters-empty]'),
  sentinel: document.querySelector('[data-characters-sentinel]'),
  loader: document.querySelector('[data-characters-loader]'),
};

const state = {
  filters: { name: '', status: '', species: '', gender: '' },
  buffer: [],
  apiPage: 0,
  totalPages: 1,
  loading: false,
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

const hasMore = () =>
  state.buffer.length > 0 || state.apiPage < state.totalPages;

const loadSingleImage = async (img, signal, maxRetries = 2) => {
  const baseSrc = img.dataset.src;
  if (!baseSrc || !img.isConnected || signal.aborted) return;
  img.removeAttribute('data-src');

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (!img.isConnected || signal.aborted) return;

    const ok = await new Promise((resolve) => {
      let settled = false;
      const done = (result) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        img.removeEventListener('load', onLoad);
        img.removeEventListener('error', onError);
        signal.removeEventListener('abort', onAbort);
        resolve(result);
      };

      const onLoad = () => done(true);
      const onError = () => done(false);
      const onAbort = () => done(true);

      const timeoutId = setTimeout(() => done(false), 6000);
      img.addEventListener('load', onLoad, { once: true });
      img.addEventListener('error', onError, { once: true });
      signal.addEventListener('abort', onAbort, { once: true });

      img.src = attempt === 0 ? baseSrc : `${baseSrc}?r=${attempt}`;
      if (img.complete && img.naturalWidth > 0) done(true);
    });

    if (ok || signal.aborted) {
      img.classList.add('is-loaded');
      img.closest('.character-card__thumb')?.classList.remove('is-loading');
      return;
    }

    if (attempt < maxRetries) {
      await sleep(2500);
    }
  }

  img.classList.add('is-loaded');
  img.closest('.character-card__thumb')?.classList.remove('is-loading');
};

const loadImagesInBatches = async (signal) => {
  const pending = Array.from(refs.list?.querySelectorAll('img[data-src]') || []);

  for (let i = 0; i < pending.length; i += 2) {
    if (signal.aborted) return;
    const pair = pending.slice(i, i + 2);
    await Promise.all(pair.map((img) => loadSingleImage(img, signal)));
    if (i + 2 < pending.length && !signal.aborted) {
      await sleep(200);
    }
  }
};

// Добираем данные с API в буфер (с повтором при ошибке)
const fillBuffer = async (signal) => {
  while (state.buffer.length < BATCH_SIZE && state.apiPage < state.totalPages) {
    if (signal.aborted) return;
    const nextPage = state.apiPage + 1;

    let data = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        data = await fetchCharacters(
          { page: nextPage, ...state.filters },
          { signal }
        );
        break;
      } catch (error) {
        if (error.name === 'AbortError' || signal.aborted) throw error;
        if (attempt < 2) {
          await sleep(2500);
        } else {
          throw error;
        }
      }
    }

    if (!data || signal.aborted) return;

    state.apiPage = nextPage;
    state.totalPages = data.info?.pages || 0;

    if (Array.isArray(data.results) && data.results.length) {
      state.buffer.push(...data.results);
    } else {
      break;
    }
  }
};

const loadNextBatch = async (reset = false) => {
  if (state.loading && !reset) return;
  if (!reset && !hasMore()) return;

  if (reset && activeController) {
    activeController.abort();
  }

  const controller = new AbortController();
  activeController = controller;

  const id = ++reqId;
  state.loading = true;
  setLoader(true);

  if (reset) {
    state.buffer = [];
    state.apiPage = 0;
    state.totalPages = 1;
  }

  try {
    if (!reset) {
      await sleep(SCROLL_DELAY_MS);
      if (id !== reqId || controller.signal.aborted) return;
    }

    await fillBuffer(controller.signal);
    if (id !== reqId || controller.signal.aborted) return;

    const batch = state.buffer.splice(0, BATCH_SIZE);

    if (!batch.length) {
      if (reset) {
        refs.list.innerHTML = '';
        setEmpty(true);
      }
      return;
    }

    setEmpty(false);
    const html = createCharactersMarkup(batch);
    if (reset) {
      refs.list.innerHTML = html;
    } else {
      refs.list.insertAdjacentHTML('beforeend', html);
    }

    await loadImagesInBatches(controller.signal);
  } catch (error) {
    if (error.name === 'AbortError' || id !== reqId) return;
    console.warn('[Characters] Failed to load:', error);
    if (reset && refs.list && !refs.list.children.length) {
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
      if (entries[0]?.isIntersecting && !state.loading && hasMore()) {
        loadNextBatch(false);
      }
    },
    { rootMargin: '0px' }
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

  state.filters = {
    name,
    status: refs.statusSelect?.value || '',
    species: refs.speciesSelect?.value || '',
    gender: refs.genderSelect?.value || '',
  };
  loadNextBatch(true);
};

refs.form?.addEventListener('submit', (e) => e.preventDefault());
refs.nameInput?.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(applyFilters, 400);
});
[refs.statusSelect, refs.speciesSelect, refs.genderSelect].forEach((el) =>
  el?.addEventListener('change', applyFilters)
);

refs.list?.addEventListener('click', (e) => {
  const card = e.target.closest('[data-character-id]');
  if (card) openCharacterModal(card.dataset.characterId);
});

initModalsListeners();
loadNextBatch(true);
initTagsDrag();