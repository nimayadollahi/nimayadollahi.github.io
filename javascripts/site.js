(() => {
  const background = document.querySelector('.ambient-background');
  if (!background || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
  let queued = false;
  let x = 8;
  let y = 20;
  window.addEventListener('pointermove', event => {
    x = Math.round(event.clientX / innerWidth * 100);
    y = Math.round(event.clientY / innerHeight * 100);
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      background.style.setProperty('--glow-x', `${x}%`);
      background.style.setProperty('--glow-y', `${y}%`);
      queued = false;
    });
  }, { passive: true });
})();
