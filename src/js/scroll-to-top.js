const DEFAULT_TOP_OFFSET = 40; 
const DEFAULT_SHOW_AT = 100; 

const getScrollY = () =>
  window.scrollY || document.documentElement.scrollTop || 0;

export const scrollToCatalogTop = (
  target = '.catalog',
  { topOffset = DEFAULT_TOP_OFFSET, onlyIfBelow = false } = {}
) => {
  const section =
    typeof target === 'string' ? document.querySelector(target) : target;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const behavior = prefersReducedMotion ? 'auto' : 'smooth';
  const currentScroll = getScrollY();

  if (!section) {
    if (!onlyIfBelow || currentScroll > 0) {
      window.scrollTo({ top: 0, behavior });
    }
    return;
  }

  const catalogTop = Math.max(
    0,
    section.getBoundingClientRect().top + currentScroll - topOffset
  );

  if (onlyIfBelow && currentScroll <= catalogTop) {
    return;
  }

  const targetTop = currentScroll > catalogTop ? catalogTop : 0;

  window.scrollTo({
    top: targetTop,
    behavior,
  });
};

export const initScrollToTop = (
  targetSelector = '.catalog',
  { topOffset = DEFAULT_TOP_OFFSET, showAt = DEFAULT_SHOW_AT } = {}
) => {
  const button = document.querySelector('[data-scroll-top]');
  const section = document.querySelector(targetSelector);

  if (!button) return;

  let ticking = false;

  const updateVisibility = () => {
    ticking = false;
    const shouldShow = getScrollY() >= showAt;

    button.classList.toggle('is-visible', shouldShow);
    button.setAttribute('aria-hidden', String(!shouldShow));
    button.tabIndex = shouldShow ? 0 : -1;
  };

  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateVisibility);
  };

  button.addEventListener('click', () => {
    button.blur();
    scrollToCatalogTop(section, { topOffset });
  });

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  updateVisibility();
};