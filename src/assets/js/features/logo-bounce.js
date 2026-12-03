/** Decorative, finite logo animation. The readable company name remains in the DOM. */
export function initializeLogoBounce(reducedMotion) {
  const pad = document.querySelector('.launch-pad');
  const logo = document.querySelector('.launch-logo');
  const section = document.getElementById('about');
  const destination = document.querySelector('.landing-logo');
  if (!pad || !logo || !section || !destination || reducedMotion ||
      !logo.animate || !('IntersectionObserver' in window)) return;

  let landed = false;
  let armed = false;
  let started = false;
  const bed = pad.querySelector('.launch-bed');
  destination.classList.add('awaiting');
  const launch = new IntersectionObserver((entries) => {
    if (started || !entries.some((entry) => entry.isIntersecting)) return;
    started = true;
    launch.disconnect();
    const from = logo.getBoundingClientRect();
    const to = destination.getBoundingClientRect();
    const bounds = section.getBoundingClientRect();
    const drop = Math.max(120, from.top - bounds.top + 38);
    const dx = to.left + to.width / 2 - from.left - from.width / 2;
    const dy = to.top + to.height / 2 - from.top - from.height / 2;
    const scale = to.width / Math.max(1, from.width);
    logo.style.visibility = 'visible';
    const frames = [
      { transform: `translateY(${-drop}px)`, opacity: 0, offset: 0 },
      { transform: `translateY(${-drop * 0.82}px)`, opacity: 1, offset: 0.15 },
      { transform: 'translateY(0) scaleY(.90)', opacity: 1, offset: 0.44 }
    ];
    for (let i = 1; i <= 12; i += 1) {
      const t = i / 12;
      const y = dy * t - 4 * 105 * t * (1 - t);
      frames.push({ transform: `translate(${dx * t}px, ${y}px) scale(${1 + (scale - 1) * t})`, opacity: 1, offset: 0.44 + 0.56 * t });
    }
    bed?.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.68)' }, { transform: 'scaleY(1)' }], { duration: 250, delay: 730 });
    const flight = logo.animate(frames, { duration: 1750, fill: 'forwards' });
    flight.finished.then(() => {
      destination.classList.remove('awaiting');
      logo.style.visibility = 'hidden';
      flight.cancel();
      landed = true;
    }).catch(() => {
      destination.classList.remove('awaiting');
      logo.style.visibility = 'hidden';
    });
  }, { threshold: 0.2 });
  launch.observe(pad);

  const reentry = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) armed = true;
      else if (landed && armed) {
        armed = false;
        destination.animate([
          { transform: 'translateY(0)' },
          { transform: 'translateY(-22px)', offset: 0.44 },
          { transform: 'translateY(0)' }
        ], { duration: 620, easing: 'ease-in-out' });
      }
    }
  }, { threshold: 0 });
  reentry.observe(section);
}
