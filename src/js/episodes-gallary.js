import Swiper from 'swiper';
import 'swiper/css';
const swiper = new Swiper('.mySwiper', {
  slidesPerView: 3,
  spaceBetween: 30,
  loop: true,
  autoplay: {
    delay: 1000,
  },
  centeredSlides: true,
  breakpoints: {
    320: {
      slidesPerView: 2,
    },
    768: {
      slidesPerView: 3.5,
    },
  },
});


console.log(swiper)