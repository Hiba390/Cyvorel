// Runs before the page paints. The loading screen shows once per browser tab session,
// so moving between pages does not repeat it.
try {
  if (sessionStorage.getItem('cy-loaded')) {
    document.documentElement.classList.add('no-loader');
  } else {
    sessionStorage.setItem('cy-loaded', '1');
  }
} catch {
  // Storage is blocked: skip the loading screen rather than repeat it on every page.
  document.documentElement.classList.add('no-loader');
}
