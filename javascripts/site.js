(() => {
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');
  const icon = button.querySelector('svg');
  const moon = '<path d="M20.7 13.1A8.7 8.7 0 0 1 10.9 3.3 8.8 8.8 0 1 0 20.7 13.1Z"/>';
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  function applyTheme(theme) {
    const dark = theme === 'dark';
    root.dataset.theme = theme;
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
    icon.innerHTML = dark ? sun : moon;
    document.querySelector('meta[name="theme-color"]').content = dark ? '#111b21' : '#f7f8f5';
  }
  let saved;
  try { saved = localStorage.getItem('theme'); } catch (_) { /* Storage may be unavailable. */ }
  applyTheme(saved === 'dark' || saved === 'light' ? saved : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (_) { /* Keep theme for this visit. */ }
  });
})();
