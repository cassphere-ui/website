import { initializeTheme } from '../shared/theme.js';
import { initializeNavigation } from '../features/navigation.js';
import { initializeDemoRequest } from '../features/demo-request.js';
import { createAlertJourney } from '../features/alert-journey.js';
import { initializeLogoBounce } from '../features/logo-bounce.js';

initializeTheme();
initializeNavigation();
initializeDemoRequest();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const journey = createAlertJourney(reducedMotion);
const sections = [...document.querySelectorAll('[data-scroll-section], [data-scroll-art]')];
const progress = document.querySelector('.scroll-progress');
let pending = false;
let remeasure = false;

function update() {
  pending = false;
  if (remeasure) {
    remeasure = false;
    journey.measure();
  }
  const viewport = innerHeight;
  for (const section of sections) {
    const art = section.querySelector('.feature-visual') || section;
    const rect = art.getBoundingClientRect();
    const phase = Math.max(0, Math.min(1, (viewport * 0.88 - rect.top) / (viewport * 0.72)));
    section.style.setProperty('--p', reducedMotion ? '1' : phase.toFixed(4));
    for (let i = 1; i <= 3; i += 1) {
      const step = Math.max(0, Math.min(1, (phase - (i - 1) * 0.19) * 3));
      section.style.setProperty(`--q${i}`, reducedMotion ? '1' : step.toFixed(4));
    }
  }
  journey.update();
  if (progress) {
    const portion = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - viewport));
    progress.style.transform = `scaleX(${portion})`;
  }
}
function schedule(measure = false) {
  remeasure ||= measure;
  if (!pending) {
    pending = true;
    requestAnimationFrame(update);
  }
}
addEventListener('scroll', () => schedule(), { passive: true });
addEventListener('resize', () => schedule(true));
addEventListener('pageshow', () => schedule(true));
if ('ResizeObserver' in window) {
  const resize = new ResizeObserver(() => schedule(true));
  const route = document.getElementById('alertRoute');
  if (route) resize.observe(route);
}

const revealTargets = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  revealTargets.forEach((element) => observer.observe(element));
} else {
  revealTargets.forEach((element) => element.classList.add('visible'));
}
const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
initializeLogoBounce(reducedMotion);
(document.fonts?.ready || Promise.resolve()).then(() => schedule(true));
schedule(true);
