const escapeHtml = (value = '') =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const createEpisodesMarkup = (episodes = []) =>
  episodes
    .map(
      (episode) => `
      <li data-episode-id="${episode.id}">
        <article class="episode-card">
          <h3 class="episode-card__title">${escapeHtml(episode.name)}</h3>
          <div class="episode-card__meta">
            <div class="episode-card__info">
              <span class="episode-card__label">Episode</span>
              <span class="episode-card__value">${escapeHtml(episode.episode)}</span>
            </div>
            <div class="episode-card__info">
              <span class="episode-card__label">Air date</span>
              <span class="episode-card__value">${escapeHtml(episode.air_date)}</span>
            </div>
          </div>
        </article>
      </li>
    `
    )
    .join('');

export const createModalCharactersMarkup = (characters = []) =>
  characters
    .map(
      (char) => `
      <li class="modal-characters__item" data-character-id="${char.id}" style="cursor: pointer;">
        <img
          src="${escapeHtml(char.image)}"
          alt="${escapeHtml(char.name)}"
          class="modal-characters__avatar"
          loading="lazy"
        />
        <span class="modal-characters__name">${escapeHtml(char.name)}</span>
      </li>
    `
    )
    .join('');
