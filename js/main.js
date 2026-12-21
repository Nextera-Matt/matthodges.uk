/* matthodges.uk — site script: footer year, mobile menu, contact form,
 * and the live bits of the homelab panel.
 * The old boot screen, HUD, canvas field and tilt were retired in Dec 2026
 * (see DESIGN.md); the terminal now lives in js/terminal.js.
 */

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------- Mobile menu ---------- */
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');

function setMenu(open) {
  if (!nav || !menuToggle) return;
  nav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}
menuToggle?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav?.classList.contains('open')) { setMenu(false); menuToggle.focus(); }
});

/* ---------- Contact form ---------- */
const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');

if (form && statusEl) {
  const btn = form.querySelector('button[type="submit"]');
  const label = btn.textContent.trim();
  const setStatus = (type, msg) => {
    statusEl.className = 'form-status ' + (type === 'ok' ? 'ok' : 'err');
    statusEl.textContent = msg;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (form.querySelector('#website')?.value) { // honeypot
      setStatus('ok', 'Message sent. I’ll reply by email.');
      form.reset();
      return;
    }
    if (!form.checkValidity()) {
      const first = form.querySelector(':invalid');
      const name = first?.labels?.[0]?.textContent.trim().toLowerCase() || 'all fields';
      setStatus('err', first?.type === 'email' && first.value
        ? 'Enter a valid email address so I can reply.'
        : `Add your ${name} to send the message.`);
      first?.focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      const data = new FormData(form);
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: data.get('name'), email: data.get('email'),
          message: data.get('message'), website: data.get('website') || '',
        }),
      });
      if (res.ok) {
        setStatus('ok', 'Message sent. I’ll reply by email.');
        form.reset();
        btn.textContent = 'Sent';
        setTimeout(() => { btn.disabled = false; btn.textContent = label; }, 3500);
        return;
      }
      let body = null;
      try { body = await res.json(); } catch { /* not JSON */ }
      setStatus('err', (body && body.detail) || 'The message didn’t send. Try again, or email contact@matthodges.uk.');
    } catch {
      setStatus('err', 'The message didn’t send because the connection dropped. Try again, or email contact@matthodges.uk.');
    }
    btn.disabled = false;
    btn.textContent = label;
  });
}

/* ---------- Homelab: live bits ---------- */
const ago = (date) => {
  const s = Math.round((Date.now() - date) / 1000);
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [u, n] of units) if (s >= n) { const v = Math.floor(s / n); return `${v} ${u}${v > 1 ? 's' : ''} ago`; }
  return 'just now';
};

// Last deploy of this site, from the public GitHub Actions API.
const deployEl = document.getElementById('deploy-line');
if (deployEl) {
  fetch('https://api.github.com/repos/Nextera-Matt/matthodges.uk/actions/runs?branch=main&per_page=1', { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d) => {
      const run = d.workflow_runs && d.workflow_runs[0];
      if (!run) return;
      const msg = (run.head_commit?.message || '').split('\n')[0];
      const state = run.status !== 'completed' ? 'deploying now' : run.conclusion === 'success' ? 'deployed' : `deploy ${run.conclusion}`;
      deployEl.textContent = '';
      const a = document.createElement('a');
      a.href = run.html_url;
      a.textContent = `${state} ${ago(new Date(run.updated_at))}`;
      deployEl.append('this site: ', a, msg ? ` — “${msg}”` : '');
      deployEl.hidden = false;
    })
    .catch(() => { /* rate-limited or offline: leave the line hidden */ });
}

// Service status from an Uptime Kuma public status page, if one is configured.
// Set data-kuma="https://host/status-api" and data-slug="home" on the table;
// Kuma needs to be reachable from the browser (same origin, or CORS allowed).
const lab = document.querySelector('.lab[data-kuma]');
if (lab && lab.dataset.kuma && lab.dataset.slug) {
  const base = lab.dataset.kuma.replace(/\/$/, '');
  const slug = encodeURIComponent(lab.dataset.slug);
  Promise.all([
    fetch(`${base}/api/status-page/${slug}`).then((r) => r.json()),
    fetch(`${base}/api/status-page/heartbeat/${slug}`).then((r) => r.json()),
  ]).then(([page, beats]) => {
    const byName = {};
    (page.publicGroupList || []).forEach((g) => (g.monitorList || []).forEach((m) => { byName[m.name.toLowerCase()] = m.id; }));
    lab.querySelectorAll('[data-monitor]').forEach((row) => {
      const id = byName[row.dataset.monitor.toLowerCase()];
      const list = id != null && beats.heartbeatList && beats.heartbeatList[id];
      const cell = row.querySelector('.state');
      if (!list || !list.length || !cell) return;
      const up = list[list.length - 1].status === 1;
      cell.innerHTML = `<span class="dot ${up ? 'up' : 'down'}"></span>${up ? 'up' : 'down'}`;
    });
    lab.querySelectorAll('.state').forEach((c) => { c.hidden = false; });
  }).catch(() => { /* status unavailable: keep the column hidden */ });
}
