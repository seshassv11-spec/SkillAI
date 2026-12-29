(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let navigationPending = false;

  function navigateWithTransition(destination, replace = false) {
    if (navigationPending) return;
    navigationPending = true;

    const overlay = document.getElementById('pageTransition');
    if (overlay) overlay.classList.add('is-active');

    window.setTimeout(() => {
      if (replace) window.location.replace(destination);
      else window.location.assign(destination);
    }, prefersReducedMotion.matches ? 0 : 260);
  }

  window.navigateWithTransition = navigateWithTransition;

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin) return;
    if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;

    event.preventDefault();
    navigateWithTransition(destination.href);
  }, true);

  window.addEventListener('pageshow', () => {
    navigationPending = false;
    const overlay = document.getElementById('pageTransition');
    if (overlay) overlay.classList.remove('is-active');
  });
})();
