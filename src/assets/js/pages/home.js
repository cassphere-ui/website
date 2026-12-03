import { initializeTheme } from '../shared/theme.js';

initializeTheme();

const artwork = document.querySelector('.hero-art');
const replay = artwork?.querySelector('.stack-replay');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (artwork && replay && typeof artwork.getAnimations === 'function' && !reducedMotion) {
  replay.hidden = false;
  replay.addEventListener('click', () => {
    // Reset the existing, finite CSS animations without recreating DOM content.
    for (const animation of artwork.getAnimations({ subtree: true })) {
      animation.currentTime = 0;
      animation.play();
    }
  });
}
