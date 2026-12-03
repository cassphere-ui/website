const states = [
  { status: 'Received', summary: 'Alert received and archived.', detail: 'Source record attached' },
  { status: 'Investigating', summary: 'L1 triage; L2 review when needed.', detail: 'Verdict and supporting evidence' },
  { status: 'Response ready', summary: 'Case evidence and proposed response.', detail: 'Customer-system action requires approval' },
  { status: 'Recorded', summary: 'Case closed with outcome and root cause.', detail: 'Evidence, decisions and response history' }
];

/** A single illustrative alert follows the four normally scrolling sections. */
export function createAlertJourney(reducedMotion) {
  const route = document.getElementById('alertRoute');
  const card = document.getElementById('movingAlert');
  const noOp = { measure() {}, update() {} };
  if (!route || !card) return noOp;
  const svg = route.querySelector('.route-svg');
  const track = document.getElementById('routeTrack');
  const progress = document.getElementById('routeProgress');
  const sections = [...route.querySelectorAll('[data-route-stage]')];
  if (!svg || !track || !progress || sections.length !== 4) return noOp;

  if (reducedMotion || typeof track.getTotalLength !== 'function') {
    // Keep an equivalent, readable card in each workspace instead of moving it.
    card.hidden = true;
    svg.hidden = true;
    sections.forEach((section, index) => {
      const copy = card.cloneNode(true);
      copy.hidden = false;
      copy.querySelector('#movingStatus').textContent = states[index].status;
      copy.querySelector('#movingSummary').textContent = states[index].summary;
      copy.querySelector('#movingDetail').textContent = states[index].detail;
      copy.querySelector('#movingCount').textContent = `0${index + 1} / 04`;
      copy.removeAttribute('id');
      copy.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
      copy.classList.add('route-static-card');
      section.querySelector('.route-surface')?.append(copy);
    });
    return noOp;
  }

  let docks = [];
  let length = 0;
  let top = 0;
  let width = 390;
  let height = 190;
  let activeStage = -1;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function measure() {
    const bounds = route.getBoundingClientRect();
    top = bounds.top + scrollY;
    svg.setAttribute('viewBox', `0 0 ${bounds.width} ${route.offsetHeight}`);
    docks = [...route.querySelectorAll('.alert-dock')].map((dock) => {
      const rect = dock.getBoundingClientRect();
      return { x: rect.left - bounds.left, y: rect.top - bounds.top };
    });
    if (docks.length !== 4) return;
    let path = `M ${docks[0].x} ${docks[0].y}`;
    for (let i = 1; i < docks.length; i += 1) {
      const previous = docks[i - 1];
      const current = docks[i];
      const bend = (current.y - previous.y) * 0.48;
      path += ` C ${previous.x} ${previous.y + bend}, ${current.x} ${current.y - bend}, ${current.x} ${current.y}`;
    }
    track.setAttribute('d', path);
    progress.setAttribute('d', path);
    length = track.getTotalLength();
    progress.style.strokeDasharray = String(length);
    width = card.offsetWidth;
    height = card.offsetHeight;
    update();
  }

  function update() {
    if (!length || docks.length !== 4) return;
    const first = docks[0].y;
    const last = docks[3].y;
    const base = clamp((scrollY + innerHeight * 0.48 - top - first) / Math.max(1, last - first), 0, 1);
    const mobile = innerWidth <= 800;
    const viewportPosition = mobile ? 0.78 : 0.28 + base * 0.38;
    const desiredY = clamp(scrollY + innerHeight * viewportPosition - top, first, last);
    let low = 0;
    let high = length;
    for (let i = 0; i < 15; i += 1) {
      const midpoint = (low + high) / 2;
      if (track.getPointAtLength(midpoint).y < desiredY) low = midpoint;
      else high = midpoint;
    }
    const distance = (low + high) / 2;
    const point = track.getPointAtLength(distance);
    const before = track.getPointAtLength(Math.max(0, distance - 8));
    const after = track.getPointAtLength(Math.min(length, distance + 8));
    const tilt = mobile ? 0 : clamp((after.x - before.x) * 0.18, -3, 3);
    card.style.visibility = 'visible';
    card.style.opacity = '1';
    card.style.transform = `translate3d(${point.x - width / 2}px, ${point.y - height / 2}px, 0) rotate(${tilt}deg)`;
    progress.style.strokeDashoffset = String(length - distance);
    const routeBounds = route.getBoundingClientRect();
    const cardLeft = point.x - width / 2;
    const cardTop = point.y - height / 2;
    const overlaps = (rect) => cardLeft < rect.right - routeBounds.left &&
      cardLeft + width > rect.left - routeBounds.left &&
      cardTop < rect.bottom - routeBounds.top && cardTop + height > rect.top - routeBounds.top;
    let stage = 0;
    for (let i = 1; i < docks.length; i += 1) {
      if (point.y > (docks[i - 1].y + docks[i].y) / 2) stage = i;
    }
    sections.forEach((section, index) => {
      const focus = Math.max(0, 1 - Math.abs(point.y - docks[index].y) / 410);
      section.style.setProperty('--focus', focus.toFixed(3));
      const support = section.querySelector('.route-support');
      const heading = section.querySelector('.route-surface-title');
      section.style.setProperty('--support-opacity', support && overlaps(support.getBoundingClientRect()) ? '0' : '1');
      section.style.setProperty('--heading-opacity', heading && overlaps(heading.getBoundingClientRect()) ? '0' : '1');
      section.classList.toggle('route-active', index === stage);
    });
    if (stage === activeStage) return;
    activeStage = stage;
    document.getElementById('movingStatus').textContent = states[stage].status;
    document.getElementById('movingSummary').textContent = states[stage].summary;
    document.getElementById('movingDetail').textContent = states[stage].detail;
    document.getElementById('movingCount').textContent = `0${stage + 1} / 04`;
    card.dataset.stage = String(stage);
  }
  return { measure, update };
}
