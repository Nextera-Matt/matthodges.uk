/* matthodges.uk — site script: footer year, mobile menu, contact form.
 * The interactive terminal, animated counters, boot screen, HUD and canvas
 * field were retired in the Dec 2026 redesign; see git history and DESIGN.md.
 */

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile menu
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');

function setMenu(open) {
  if (!nav || !menuToggle) return;
  nav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav?.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

// Contact form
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

    // Honeypot: pretend it worked.
    if (form.querySelector('#website')?.value) {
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
          name: data.get('name'),
          email: data.get('email'),
          message: data.get('message'),
          website: data.get('website') || '',
        }),
      });

      if (res.ok) {
        setStatus('ok', 'Message sent. I’ll reply by email.');
        form.reset();
        btn.classList.add('sent');
        btn.textContent = 'Sent';
        setTimeout(() => {
          btn.classList.remove('sent');
          btn.disabled = false;
          btn.textContent = label;
        }, 3500);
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
