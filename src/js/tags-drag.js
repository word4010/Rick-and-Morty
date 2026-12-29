export const initTagsDrag = () => {
  const tags = document.querySelectorAll('.tags-ribbon__item');
  if (!tags.length) return;

  let topZ = 30;

  tags.forEach((tag) => {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let lastX = 0;

    tag.addEventListener('pointerdown', (e) => {
      isDragging = true;
      topZ += 1;
      tag.style.zIndex = topZ;
      tag.classList.add('is-dragging');
      tag.setPointerCapture(e.pointerId);

      startX = e.clientX - currentX;
      startY = e.clientY - currentY;
      lastX = e.clientX;
    });

    tag.addEventListener('pointermove', (e) => {
      if (!isDragging) return;

      currentX = e.clientX - startX;
      currentY = e.clientY - startY;

      const velocityX = e.clientX - lastX;
      const tilt = Math.max(-14, Math.min(14, velocityX * 0.8));
      lastX = e.clientX;

      tag.style.setProperty('--tx', `${currentX}px`);
      tag.style.setProperty('--ty', `${currentY}px`);
      tag.style.setProperty('--drag-rot', `${tilt}deg`);
    });

    const stopDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      tag.classList.remove('is-dragging');
      tag.style.setProperty('--drag-rot', '0deg');
      if (tag.hasPointerCapture(e.pointerId)) {
        tag.releasePointerCapture(e.pointerId);
      }
    };

    tag.addEventListener('pointerup', stopDrag);
    tag.addEventListener('pointercancel', stopDrag);

    tag.addEventListener('dblclick', () => {
      currentX = 0;
      currentY = 0;
      tag.style.setProperty('--tx', '0px');
      tag.style.setProperty('--ty', '0px');
    });
  });
};