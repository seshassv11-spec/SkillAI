(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);

  function updateGlow(event) {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) {
      glow.classList.remove('is-visible');
      return;
    }

    if (event.target instanceof Element && event.target.closest('.login-page, .page, .sidebar')) {
      glow.classList.remove('is-visible');
      return;
    }

    glow.style.setProperty('--cursor-glow-x', `${event.clientX}px`);
    glow.style.setProperty('--cursor-glow-y', `${event.clientY}px`);
    glow.classList.add('is-visible');
  }

  document.addEventListener('pointermove', updateGlow, { passive: true });
  document.addEventListener('pointerleave', () => glow.classList.remove('is-visible'));
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) glow.classList.remove('is-visible');
  });
})();
