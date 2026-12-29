import Swiper from 'swiper';
import { Autoplay, Mousewheel } from 'swiper/modules';
import 'swiper/css';

const sliderEl = document.querySelector('.js-gallary-swiper');

if (sliderEl) {
  if (sliderEl.swiper) {
    sliderEl.swiper.destroy(true, true);
  }

  const wrapperEl = sliderEl.querySelector('.swiper-wrapper');


  if (wrapperEl && !sliderEl.dataset.cloned) {
    const originals = Array.from(wrapperEl.children);
    if (originals.length > 0) {
      while (wrapperEl.children.length < 16) {
        const clones = originals.map((slide) => slide.cloneNode(true));
        wrapperEl.append(...clones);
      }
    }
    sliderEl.dataset.cloned = 'true';
  }

  new Swiper(sliderEl, {
    modules: [Autoplay, Mousewheel],
    slidesPerView: 1.4,
    spaceBetween: 16,
    centeredSlides: true,
    loop: true,
    loopAdditionalSlides: 2,
    loopPreventsSliding: true, 
    grabCursor: true,
    speed: 450,
    mousewheel: {
      forceToAxis: true,
      thresholdDelta: 20,
      thresholdTime: 450, 
    },
    autoplay: {
      delay: 3000,
      disableOnInteraction: true, 
      pauseOnMouseEnter: true,
    },
    breakpoints: {
      768: {
        slidesPerView: 2.4,
        spaceBetween: 24,
      },
      1280: {
        slidesPerView: 3.4,
        spaceBetween: 32,
      },
      1440: {
        slidesPerView: 4,
        spaceBetween: 32,
      },
    },
  });
}
