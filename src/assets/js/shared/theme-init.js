/* Runs before styles load. Stored values are restricted to the two supported themes. */
(() => {
  let theme = 'light';
  try {
    theme = localStorage.getItem('cassphere-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    // Storage may be disabled. The page still has a usable default.
  }
  document.documentElement.dataset.theme = theme;
})();
