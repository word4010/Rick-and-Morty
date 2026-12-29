import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';

import 'swiper/css';

const swiper = new Swiper('.mySwiper', {
  modules: [Autoplay],

  slidesPerView: 1.5,
  spaceBetween: 15,

  loop: true,

  autoplay: {
    delay: 1000,
    disableOnInteraction: false,
  },

  centeredSlides: true,

  breakpoints: {
    468: {
      slidesPerView: 2,
    },
    768: {
      slidesPerView: 3,
    },
  },
});
