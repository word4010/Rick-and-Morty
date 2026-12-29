const HTML_ENTITIES = {
  '&': '\u0026amp;',
  '<': '\u0026lt;',
  '>': '\u0026gt;',
  '"': '\u0026quot;',
  "'": '\u0026#39;',
};

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

export const createCharactersMarkup = (characters = []) =>
  characters
    .map(
      (character) => `
      <li data-character-id="${character.id}">
        <div class="character-card__thumb is-loading">
          <img
            class="character-card__img"
            data-src="${escapeHtml(character.image)}"
            alt="${escapeHtml(character.name)}"
            width="300"
            height="300"
            decoding="async"
          />
        </div>
        <h3 class="character-card__name">${escapeHtml(character.name)}</h3>
        <p class="character-card__meta"><span>Origin:</span> ${escapeHtml(character.origin?.name || 'Unknown')}</p>
        <p class="character-card__meta"><span>Location:</span> ${escapeHtml(character.location?.name || 'Unknown')}</p>
      </li>
    `
    )
    .join('');

export const createModalEpisodesMarkup = (episodes = []) =>
  episodes
    .map(
      (ep) => `
      <li class="modal-episodes__item" data-episode-id="${ep.id}" style="cursor: pointer;">
        <h4 class="modal-episodes__name">${escapeHtml(ep.name)}</h4>
        <div class="modal-episodes__meta">
          <div>
            <span class="modal-info__label">Air date</span>
            <span class="modal-info__value">${escapeHtml(ep.air_date)}</span>
          </div>
          <div>
            <span class="modal-info__label">Episode</span>
            <span class="modal-info__value">${escapeHtml(ep.episode)}</span>
          </div>
        </div>
      </li>
    `
    )
    .join('');