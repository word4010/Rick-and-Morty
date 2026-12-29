const characterItems = document.querySelectorAll('.main-characters__item');
const characterImgs = document.querySelectorAll('.main-characters__img');

characterItems.forEach(item => {
  item.addEventListener('click', () => {
    const target = item.dataset.character;

    characterItems.forEach(el => el.classList.remove('is-active'));
    characterImgs.forEach(img => {
      img.classList.toggle('is-active', img.dataset.characterImg === target);
    });

    item.classList.add('is-active');
  });
});