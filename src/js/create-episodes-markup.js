const SEASON_BG_URLS = {
  1: new URL('../img/Episodes/episodes-bg/season1.png', import.meta.url).href,
  2: new URL('../img/Episodes/episodes-bg/season2.png', import.meta.url).href,
  3: new URL('../img/Episodes/episodes-bg/season3.png', import.meta.url).href,
  4: new URL('../img/Episodes/episodes-bg/season4.png', import.meta.url).href,
  5: new URL('../img/Episodes/episodes-bg/season5.png', import.meta.url).href,
  6: new URL('../img/Episodes/episodes-bg/season6.png', import.meta.url).href,
};

const escapeHtml = (value = '') =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const getSeasonNumber = (code = '') => {
  const match = String(code).match(/S0?([1-6])/i);
  return match ? Number(match[1]) : 1;
};

export const createEpisodesMarkup = (episodes = []) =>
  episodes
    .map((episode) => {
      const seasonNumber = getSeasonNumber(episode.episode);
      const bgUrl = SEASON_BG_URLS[seasonNumber] || SEASON_BG_URLS[1];

      return `
        <li data-episode-id="${episode.id}">
          <article class="episode-card" style="--episode-bg: url('${escapeHtml(bgUrl)}');">
            <h3 class="episode-card__title">${escapeHtml(episode.name)}</h3>
            <div class="episode-card__meta">
              <div class="episode-card__info">
                <span class="episode-card__label">Season</span>
                <span class="episode-card__value">${seasonNumber}</span>
              </div>
              <div class="episode-card__info">
                <span class="episode-card__label">Air date</span>
                <span class="episode-card__value">${escapeHtml(episode.air_date)}</span>
              </div>
            </div>
          </article>
        </li>
      `;
    })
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
