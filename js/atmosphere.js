/* Homepage field: long signal traces on the dark grid.
 * Traffic moving across a link — green into cyan, a slow wash behind
 * them — rather than a scatter of pins. Scroll and terminal commands
 * pick the current up. Reduced motion draws nothing; the CSS wash stays. */

const BRAND = [74, 156, 106];
const ACCENT = [6, 182, 212];
const HOT = [186, 244, 232];
const BRAND_LIGHT = [22, 96, 64];
const ACCENT_LIGHT = [8, 104, 124];

export function startAtmosphere(canvas, { reduced, coarse }) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) throw new Error('no 2d context');

  const light = window.matchMedia('(prefers-color-scheme: light)').matches;
  const from = light ? BRAND_LIGHT : BRAND;
  const to = light ? ACCENT_LIGHT : ACCENT;
  const hot = light ? ACCENT_LIGHT : HOT;

  const DIMS = { hero: 0.9, focus: 0.4, projects: 0.48, about: 0.36, contact: 0.38 };
  let dim = DIMS.hero;
  let targetDim = DIMS.hero;

  const state = {
    w: 1,
    h: 1,
    dpr: 1,
    drift: 0,
    targetDrift: 0,
    energy: 0,
    traces: [],
  };

  function mix(hue) {
    const src = hue > 0.84 ? to : from;
    const dst = hue > 0.84 ? hot : to;
    const t = hue > 0.84 ? (hue - 0.84) / 0.16 : hue / 0.84;
    return [
      src[0] + (dst[0] - src[0]) * t,
      src[1] + (dst[1] - src[1]) * t,
      src[2] + (dst[2] - src[2]) * t,
    ];
  }

  function rgba(hue, alpha) {
    const [r, g, b] = mix(hue);
    return `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${alpha})`;
  }

  function resize() {
    state.w = Math.max(1, window.innerWidth);
    state.h = Math.max(1, window.innerHeight);
    state.dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.75);
    canvas.width = Math.round(state.w * state.dpr);
    canvas.height = Math.round(state.h * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    seed();
  }

  function makeTrace(anywhere) {
    return {
      y: Math.random() * state.h,
      x: anywhere ? Math.random() * (state.w + 320) - 160 : -160 - Math.random() * 280,
      len: 120 + Math.random() * 220,
      speed: 36 + Math.random() * 74,
      phase: Math.random() * Math.PI * 2,
      freq: 0.006 + Math.random() * 0.01,
      amp: 5 + Math.random() * 12,
      hue: Math.random(),
      alpha: 0.18 + Math.random() * 0.32,
      width: Math.random() > 0.88 ? 1.7 : 1.05,
    };
  }

  function seed() {
    const count = coarse ? 16 : Math.min(34, Math.round(state.h / 28));
    state.traces = Array.from({ length: count }, () => makeTrace(true));
  }

  function sectionMood() {
    const mid = window.innerHeight / 2;
    const sections = document.querySelectorAll('main > section.hero, main section#focus, main section#projects, main section#about, main section#contact');
    for (const el of sections) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= mid && rect.bottom >= mid) {
        const mood = el.classList.contains('hero') ? 'hero' : el.id;
        if (DIMS[mood]) {
          targetDim = DIMS[mood];
          document.body.dataset.mood = mood;
        }
        return;
      }
    }
  }

  if (!reduced) {
    window.addEventListener('scroll', sectionMood, { passive: true });
    let lastY = window.scrollY;
    let lastT = performance.now();
    window.addEventListener('scroll', () => {
      const now = performance.now();
      const dtMs = Math.max(16, now - lastT);
      const v = Math.abs(window.scrollY - lastY) / dtMs;
      state.energy = Math.min(1.4, state.energy + v * 0.9);
      lastY = window.scrollY;
      lastT = now;
    }, { passive: true });
    sectionMood();
  }

  if (!coarse && !reduced) {
    window.addEventListener('pointermove', (e) => {
      state.targetDrift = (e.clientY / window.innerHeight - 0.5) * 22;
    }, { passive: true });
  }

  window.addEventListener('matt:terminal-command', () => {
    state.energy = Math.min(1.6, state.energy + 0.65);
  });

  let visible = true;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (reduced) {
    canvas.style.setProperty('--flow-dim', '0');
    return;
  }

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    state.energy = Math.max(0, state.energy - dt * 0.45);
    state.drift += (state.targetDrift - state.drift) * 0.04;
    dim += (targetDim - dim) * 0.06;
    canvas.style.setProperty('--flow-dim', dim.toFixed(3));

    ctx.clearRect(0, 0, state.w, state.h);
    ctx.lineCap = 'round';
    const pace = 1 + state.energy * 0.7;

    for (const trace of state.traces) {
      trace.x += trace.speed * pace * dt;
      if (trace.x - trace.len > state.w + 40) {
        const next = makeTrace(false);
        trace.x = next.x;
        trace.y = next.y;
        trace.len = next.len;
        trace.speed = next.speed;
        trace.phase = next.phase;
        trace.freq = next.freq;
        trace.amp = next.amp;
        trace.hue = next.hue;
        trace.alpha = next.alpha;
        trace.width = next.width;
      }

      const steps = 7;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = trace.x - trace.len * (1 - u);
        const y = trace.y + state.drift + Math.sin(x * trace.freq + trace.phase + t * 0.35) * trace.amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const headY = trace.y + state.drift + Math.sin(trace.x * trace.freq + trace.phase + t * 0.35) * trace.amp;
      const tailY = trace.y + state.drift + Math.sin((trace.x - trace.len) * trace.freq + trace.phase + t * 0.35) * trace.amp;
      const grad = ctx.createLinearGradient(trace.x - trace.len, tailY, trace.x, headY);
      grad.addColorStop(0, rgba(trace.hue, 0));
      grad.addColorStop(0.72, rgba(trace.hue, trace.alpha * 0.45));
      grad.addColorStop(1, rgba(trace.hue, trace.alpha));
      ctx.strokeStyle = grad;
      ctx.lineWidth = trace.width;
      ctx.stroke();
    }
  }
  requestAnimationFrame(frame);
}
