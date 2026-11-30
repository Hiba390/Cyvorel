// Runs before the page paints: the saved colour theme, or the device's preference.
(() => {
  let saved;
  try {
    saved = localStorage.getItem('cy-theme');
  } catch {
    // Storage is blocked: follow the device.
  }
  const dark =
    saved === 'dark' || (saved !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();
