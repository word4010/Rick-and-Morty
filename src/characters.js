import { fetchCharacters } from './js/api.js';
import { createCharactersMarkup } from './js/create-characters-markup.js';
import { initModalsListeners, openCharacterModal } from './js/modals.js';

const NAME_REGEX = /^[a-zA-Z0-9\s.'-]*$/;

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
  page: 0,
  totalPages: 1,
  loading: false,
};

let timer = null;
let reqId = 0;

const setLoader = (v) => {
  if (refs.loader) refs.loader.hidden = !v;
};

const setEmpty = (v) => {
  if (refs.empty) refs.empty.hidden = !v;
  if (refs.list) refs.list.hidden = v;
};

const revealLoadedImages = () => {
  refs.list?.querySelectorAll('img').forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add('is-loaded');
      img.closest('.character-card__thumb')?.classList.remove('is-loading');
    }
  });
};

const loadPage = async (reset = false) => {
  if (state.loading) return;
  if (!reset && state.page >= state.totalPages) return;

  const id = ++reqId;
  state.loading = true;
  setLoader(true);

  try {
    const nextPage = reset ? 1 : state.page + 1;
    const { results = [], info = {} } = await fetchCharacters({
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
    const html = createCharactersMarkup(results);
    if (reset) {
      refs.list.innerHTML = html;
    } else {
      refs.list.insertAdjacentHTML('beforeend', html);
    }
    revealLoadedImages();
  } finally {
    if (id === reqId) {
      state.loading = false;
      setLoader(false);
    }
  }
};

refs.list?.addEventListener(
  'load',
  (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    img.classList.add('is-loaded');
    img.closest('.character-card__thumb')?.classList.remove('is-loading');
  },
  true
);

refs.list?.addEventListener(
  'error',
  (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const retries = Number(img.dataset.retries || 0);
    if (retries >= 3) {
      img.classList.add('is-loaded');
      img.closest('.character-card__thumb')?.classList.remove('is-loading');
      return;
    }
    img.dataset.retries = String(retries + 1);
    const baseSrc = img.dataset.baseSrc || img.src.split('?')[0];
    img.dataset.baseSrc = baseSrc;
    setTimeout(() => {
      if (img.isConnected) img.src = `${baseSrc}?retry=${retries + 1}`;
    }, 2000 * (retries + 1));
  },
  true
);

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

  state.filters = {
    name,
    status: refs.statusSelect?.value || '',
    species: refs.speciesSelect?.value || '',
    gender: refs.genderSelect?.value || '',
  };
  loadPage(true);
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
loadPage(true);
