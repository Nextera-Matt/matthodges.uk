/* ===== Motion system: tilt, scroll progress, terminal pulse =====
 * No framework. Respects prefers-reduced-motion. All passive listeners.
 */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll progress bar (thin line under header).
if (!reduced) {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// Subtle 3D tilt on cards (desktop, fine pointer only).
if (!reduced && window.matchMedia('(pointer: fine)').matches) {
  const cards = document.querySelectorAll('.project-card, .focus-card, .service-card, .why-card');
  cards.forEach((card) => {
    card.classList.add('tilt');
    let raf = 0;
    card.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      });
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      card.style.transform = '';
    });
  });
}

// Marquee strips: one half must be at least as wide as the viewport,
// then that half is duplicated so translateX(-50%) loops without a gap.
const marqueeOriginal = new WeakMap();
function fillMarquees() {
  let waiting = false;
  document.querySelectorAll('.marquee').forEach((marquee) => {
    const track = marquee.querySelector('.marquee-track');
    const unit = track?.querySelector('span');
    if (!track || !unit) return;
    const target = marquee.clientWidth;
    if (target < 8) { waiting = true; return; }
    if (!marqueeOriginal.has(track)) marqueeOriginal.set(track, unit.cloneNode(true));
    const seed = marqueeOriginal.get(track).cloneNode(true);
    track.replaceChildren(seed);
    let guard = 0;
    while (track.scrollWidth < target && guard < 24) {
      track.appendChild(seed.cloneNode(true));
      guard += 1;
    }
    const half = track.children.length;
    for (let i = 0; i < half; i++) track.appendChild(track.children[i].cloneNode(true));
  });
  return waiting;
}
function fillMarqueesWhenReady() {
  if (fillMarquees()) requestAnimationFrame(fillMarqueesWhenReady);
}
fillMarqueesWhenReady();
document.fonts?.ready.then(fillMarqueesWhenReady);
window.addEventListener('load', fillMarqueesWhenReady);
let marqueeResize = 0;
window.addEventListener('resize', () => {
  clearTimeout(marqueeResize);
  marqueeResize = setTimeout(fillMarqueesWhenReady, 150);
}, { passive: true });

// Let the 3D scene react to terminal commands — pass the command through
// so the scene can answer differently (top surges, uptime breathes, ...).
const terminalInput = document.getElementById('terminal-input');
terminalInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && terminalInput.value.trim()) {
    window.dispatchEvent(new CustomEvent('matt:terminal-command', {
      detail: { command: terminalInput.value.trim().toLowerCase() },
    }));
  }
});
