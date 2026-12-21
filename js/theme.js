/* Colour scheme picker. Adds itself to the header on every page.
 * The choice is saved in localStorage; an inline script in <head> applies it
 * before first paint so there is no flash. The terminal's `theme` command
 * uses window.siteTheme.
 */
(() => {
  const THEMES = [
    { id: 'phosphor', name: 'Phosphor', note: 'the default', c: ['#0c100f', '#d9e6de', '#62d394', '#243029'] },
    { id: 'amber',    name: 'Amber',    note: 'old CRT monitor',          c: ['#110d08', '#f1e2c6', '#f6a930', '#352b1c'] },
    { id: 'ice',      name: 'Ice',      note: 'cold blue',                c: ['#0b1017', '#dbe4f0', '#7fc6ff', '#223044'] },
    { id: 'blackout', name: 'Blackout', note: 'pure black, red',          c: ['#000000', '#f4f4f4', '#ff4f5a', '#2a2a2a'] },
    { id: 'paper',    name: 'Paper',    note: 'light, if you must',       c: ['#eef1ef', '#14191c', '#136b45', '#c6cfcb'] },
  ];
  const ids = THEMES.map((t) => t.id);
  const root = document.documentElement;

  const current = () => (ids.includes(root.dataset.theme) ? root.dataset.theme : 'phosphor');

  let btn, menu, label;

  function set(id) {
    if (!ids.includes(id)) return false;
    if (id === 'phosphor') delete root.dataset.theme; else root.dataset.theme = id;
    try { localStorage.setItem('theme', id); } catch { /* storage blocked: still applies for this page */ }
    if (label) label.textContent = id;
    menu?.querySelectorAll('[role="menuitemradio"]').forEach((el) => el.setAttribute('aria-checked', String(el.dataset.id === id)));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = THEMES.find((t) => t.id === id).c[0];
    return true;
  }

  window.siteTheme = { list: THEMES, set, current };

  const nav = document.querySelector('header .nav');
  if (!nav) return;

  const wrap = document.createElement('div');
  wrap.className = 'theme-picker';
  wrap.innerHTML = `
    <button class="theme-btn" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="theme-menu">
      <span class="chips" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="label-wrap"><span class="visually-hidden">Colour scheme: </span><span class="label"></span></span>
    </button>
    <div class="theme-menu" id="theme-menu" role="menu" aria-label="Colour scheme" hidden>
      <p aria-hidden="true">colour scheme</p>
      ${THEMES.map((t) => `
        <button type="button" class="theme-opt" role="menuitemradio" aria-checked="false" data-id="${t.id}" tabindex="-1"
          style="--p-bg:${t.c[0]};--p-text:${t.c[1]};--p-accent:${t.c[2]};--p-border:${t.c[3]}">
          <span class="preview" aria-hidden="true"><b>$</b> ls ~</span>
          <span>${t.name}<small>${t.note}</small></span>
        </button>`).join('')}
    </div>`;
  const toggle = nav.querySelector('.menu-toggle');
  nav.insertBefore(wrap, toggle || null);

  btn = wrap.querySelector('.theme-btn');
  menu = wrap.querySelector('.theme-menu');
  label = wrap.querySelector('.label');
  const items = [...menu.querySelectorAll('[role="menuitemradio"]')];

  function open(focusCurrent = true) {
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    if (focusCurrent) (items.find((i) => i.dataset.id === current()) || items[0]).focus();
  }
  function close(returnFocus = true) {
    if (menu.hidden) return;
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (returnFocus) btn.focus();
  }

  btn.addEventListener('click', () => (menu.hidden ? open() : close()));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
  });
  items.forEach((item, i) => {
    item.addEventListener('click', () => { set(item.dataset.id); close(); });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') { close(false); }
    });
  });
  document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) close(false); });

  set(current());
})();
