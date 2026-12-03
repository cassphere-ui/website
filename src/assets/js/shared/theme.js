/** Synchronize the preference and accessible controls on either page. */
export function initializeTheme() {
  const root = document.documentElement;
  const button = document.querySelector('#theme, #themeToggle');
  if (!button) return;

  function describeTheme() {
    const dark = root.dataset.theme === 'dark';
    const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(dark));
    button.title = label;
    const icon = button.querySelector('.theme-icon');
    const caption = button.querySelector('.theme-label');
    if (icon && caption) {
      icon.textContent = dark ? '☀' : '☾';
      caption.textContent = dark ? 'Light' : 'Dark';
    } else {
      button.textContent = dark ? '☀' : '◐';
    }
    const browserColor = document.getElementById('themeColor');
    if (browserColor) browserColor.content = dark ? '#11181A' : '#FEFEFE';
  }

  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('cassphere-theme', root.dataset.theme);
    } catch {
      // Theme switching does not depend on persistent storage.
    }
    describeTheme();
  });
  describeTheme();
}
