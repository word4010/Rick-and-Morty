import {
  fetchCharacterById,
  fetchEpisodeById,
  fetchByUrls,
} from './api.js';
import {
  createModalEpisodesMarkup,
} from './create-characters-markup.js';
import {
  createModalCharactersMarkup,
} from './create-episodes-markup.js';

const getRefs = () => ({
  charBackdrop: document.querySelector('[data-character-modal]'),
  epBackdrop: document.querySelector('[data-episode-modal]'),
});

let onKeyDownHandler = null;

const lockScroll = () => {
  document.body.style.overflow = 'hidden';
};

const unlockScroll = () => {
  const { charBackdrop, epBackdrop } = getRefs();
  const charClosed = !charBackdrop || charBackdrop.classList.contains('is-hidden');
  const epClosed = !epBackdrop || epBackdrop.classList.contains('is-hidden');
  if (charClosed && epClosed) {
    document.body.style.overflow = '';
  }
};

export const closeAllModals = () => {
  const { charBackdrop, epBackdrop } = getRefs();
  charBackdrop?.classList.add('is-hidden');
  epBackdrop?.classList.add('is-hidden');
  unlockScroll();
};

const showBackdrop = (backdrop) => {
  if (!backdrop) return;
  backdrop.classList.remove('is-hidden');
  lockScroll();
};

export const openCharacterModal = async (characterId) => {
  const { charBackdrop, epBackdrop } = getRefs();
  if (!charBackdrop) return;

  epBackdrop?.classList.add('is-hidden');
  showBackdrop(charBackdrop);

  const imgEl = charBackdrop.querySelector('[data-character-img]');
  const statusEl = charBackdrop.querySelector('[data-character-status]');
  const speciesEl = charBackdrop.querySelector('[data-character-species]');
  const genderEl = charBackdrop.querySelector('[data-character-gender]');
  const originEl = charBackdrop.querySelector('[data-character-origin]');
  const locationEl = charBackdrop.querySelector('[data-character-location]');
  const typeEl = charBackdrop.querySelector('[data-character-type]');
  const episodesListEl = charBackdrop.querySelector('[data-character-episodes]');

  if (statusEl) statusEl.textContent = 'Loading...';
  if (episodesListEl) episodesListEl.innerHTML = '';

  try {
    const character = await fetchCharacterById(characterId);
    if (imgEl) {
      imgEl.src = character.image;
      imgEl.alt = character.name;
    }
    if (statusEl) statusEl.textContent = character.status || 'Unknown';
    if (speciesEl) speciesEl.textContent = character.species || 'Unknown';
    if (genderEl) genderEl.textContent = character.gender || 'Unknown';
    if (originEl) originEl.textContent = character.origin?.name || 'Unknown';
    if (locationEl) locationEl.textContent = character.location?.name || 'Unknown';
    if (typeEl) typeEl.textContent = character.type || '—';

    const episodes = await fetchByUrls(character.episode || [], 15);
    if (episodesListEl) {
      episodesListEl.innerHTML = createModalEpisodesMarkup(episodes);
    }
  } catch {
    if (statusEl) statusEl.textContent = 'Error';
  }
};

export const openEpisodeModal = async (episodeId) => {
  const { charBackdrop, epBackdrop } = getRefs();
  if (!epBackdrop) return;

  charBackdrop?.classList.add('is-hidden');
  showBackdrop(epBackdrop);

  const titleEl = epBackdrop.querySelector('[data-episode-title]');
  const idEl = epBackdrop.querySelector('[data-episode-id]');
  const dateEl = epBackdrop.querySelector('[data-episode-date]');
  const charsListEl = epBackdrop.querySelector('[data-episode-characters]');

  if (titleEl) titleEl.textContent = 'Loading...';
  if (charsListEl) charsListEl.innerHTML = '';

  try {
    const episode = await fetchEpisodeById(episodeId);
    if (titleEl) titleEl.textContent = episode.name;
    if (idEl) idEl.textContent = `${episode.episode} (#${episode.id})`;
    if (dateEl) dateEl.textContent = episode.air_date;

    const characters = await fetchByUrls(episode.characters || [], 24);
    if (charsListEl) {
      charsListEl.innerHTML = createModalCharactersMarkup(characters);
    }
  } catch {
    if (titleEl) titleEl.textContent = 'Failed to load episode';
  }
};

export const initModalsListeners = () => {
  const { charBackdrop, epBackdrop } = getRefs();

  [charBackdrop, epBackdrop].forEach((backdrop) => {
    if (!backdrop) return;

    backdrop.addEventListener('click', (event) => {
      if (
        event.target === backdrop ||
        event.target.closest('[data-modal-close]')
      ) {
        closeAllModals();
      }
    });
  });

  charBackdrop
    ?.querySelector('[data-character-episodes]')
    ?.addEventListener('click', (event) => {
      const item = event.target.closest('[data-episode-id]');
      if (item) openEpisodeModal(item.dataset.episodeId);
    });

  epBackdrop
    ?.querySelector('[data-episode-characters]')
    ?.addEventListener('click', (event) => {
      const item = event.target.closest('[data-character-id]');
      if (item) openCharacterModal(item.dataset.characterId);
    });

  if (!onKeyDownHandler) {
    onKeyDownHandler = (event) => {
      if (event.key === 'Escape') closeAllModals();
    };
    document.addEventListener('keydown', onKeyDownHandler);
  }
};
