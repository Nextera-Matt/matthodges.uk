/* Homepage terminal.
 * Everything it prints is true, or obviously a joke. No made-up system stats.
 * Output is built from strings written here; anything the visitor typed is escaped.
 */
(() => {
  const log = document.getElementById('term-log');
  const form = document.getElementById('term-form');
  const input = document.getElementById('term-input');
  if (!log || !form || !input) return;

  const started = Date.now();
  const history = [];
  let hIndex = -1;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hi = (s) => `<span class="hi">${s}</span>`;
  const del = (s) => `<span class="err">${s}</span>`;
  const err = (s) => `<span class="err">${s}</span>`;
  const link = (href, text) => `<a href="${href}">${text}</a>`;
  const ps1 = '<span class="ps1">visitor<span class="host">@matthodges</span>:~$</span>';

  const yearsSince = (iso) => Math.floor((Date.now() - new Date(iso)) / (365.25 * 864e5));

  const WORK = [
    ['tavern-vault',      'a d&d table in one browser tab: sheets, map, calls. side project, live'],
    ['support-dashboard', 'three ticket systems in one queue. 2–5 s → under 50 ms'],
    ['vip-alerting',      '19 priority clients, paged out of hours. 5–10 real incidents a week'],
    ['zabbix-automation', 'monitoring onboarding, 1–2 hours → ~5 minutes. 500+ servers'],
    ['documentation',     'runbooks and a knowledge base. onboarding weeks → days'],
  ];

  const FORTUNES = [
    "It's always DNS. Even when it isn't, check DNS.",
    'Backups are worthless. Restores are priceless.',
    'If an alert never needs action, it is not an alert. It is noise.',
    'Write the runbook while you still remember why.',
    'The fix that works at 3am is the one somebody wrote down at 3pm.',
    'Nothing is more permanent than a temporary fix.',
  ];

  const commands = {
    help: () => [
      'things to try:',
      `  ${hi('whoami')}      who I am`,
      `  ${hi('work')}        what I've built`,
      `  ${hi('changelog')}   before and after, in numbers`,
      `  ${hi('now')}         what I do at Fixter`,
      `  ${hi('skills')}      tools I use`,
      `  ${hi('homelab')}     what I run myself`,
      `  ${hi('music')}       what's in my ears`,
      `  ${hi('roll')} d20    roll some dice (2d6+3 works too)`,
      `  ${hi('theme')}       change the colour scheme`,
      `  ${hi('contact')}     get in touch`,
      `  ${hi('cv')}          download my CV`,
      `  ${hi('clear')}       clear the screen`,
      '',
      'also: ls, cat, pwd, date, uptime, history, fortune. tab completes, ↑ recalls.',
    ],

    whoami: () => [
      '<strong>Matt Hodges</strong>. Sysadmin, Manchester.',
      `├─ now      sole IT and sysadmin at Fixter`,
      `├─ before   nearly 7 years at THG Ingenuity`,
      `└─ outside  gigs, D&D, the homelab`,
    ],

    work: () => [
      ...WORK.map(([slug, desc]) => `${link('/projects/' + slug, slug.padEnd(18))} ${desc}`),
      '',
      `everything else: ${link('/projects', '~/projects')}`,
    ],

    changelog: () => [
      `${del('-')} 1–2 hours to add a server to monitoring`,
      `${hi('+')} ~5 minutes, 500+ servers, no failures on Rocky 9 / Alma 9`,
      '',
      `${del('-')} 2–5 seconds to load the support queue`,
      `${hi('+')} under 50 ms`,
      '',
      `${del('-')} a VIP ticket at 11pm on a Friday, seen on Monday`,
      `${hi('+')} on-call paged straight away`,
      '',
      `${del('-')} weeks to onboard an engineer`,
      `${hi('+')} days`,
    ],

    now: () => [
      'Sole IT and systems administrator at Fixter, since August 2026:',
      '  jamf mac fleet          60+ Macs and phones, staff in six countries',
      '  identity and access     Google Workspace, GitHub, 1Password, AWS',
      '  aws access              least privilege, MFA-gated elevation, all in Terraform',
      '  aws security            Security Hub CIS from 21 failing controls to above 90%',
      '  service desk            /itsd in Slack → Jira Service Management (built it)',
      '  security                phishing, advisories, incident response',
      "  gdpr                    the company's GDPR requests",
    ],

    skills: () => [
      `linux        Rocky, AlmaLinux, RHEL family · ${yearsSince('2019-08-01')}+ years`,
      'cloud        aws: iam, ecs, cloudfront, security hub, guardduty, ssm',
      'shell        bash, python',
      'config       ansible, terraform, git, github actions, ci/cd',
      'monitoring   zabbix, uptime kuma, victorops',
      'hosting      cPanel/WHM, nginx, DNS, SSL',
      'networking   TCP/IP, VLANs, firewalls, wireguard',
      'endpoints    jamf, apple business manager, google workspace',
      'security     least-privilege iam, mfa, phishing and incident response',
    ],

    homelab: () => [
      'rocky linux on an OVH VPS:',
      '  nginx        serves this site, nexteracloud.tech and tavern vault',
      '  zabbix       metrics and alerting; where ansible changes get tested',
      '  uptime kuma  outside-in checks on 8 addresses',
      '  wireguard    the way in to everything else',
      '',
      'sites on it: this one, nexteracloud.tech, tavern vault (a d&d table app)',
      'and a password-protected gig archive.',
      '',
      `write-up: ${link('/projects/homelab', '~/projects/homelab')}`,
    ],

    music: () => [
      'post-hardcore, mostly.',
      'anywhere from emo to death metal.',
      'gigs whenever I can get to them.',
    ],

    dnd: () => [
      'yes. I even built a table for it: tavern vault.',
      `  ${link('https://tavernvault.co.uk/', 'tavernvault.co.uk')}`,
      `  how it's built: ${link('/projects/tavern-vault', '~/projects/tavern-vault')}`,
      `  source: ${link('https://github.com/Nextera-Matt/dnd-character-vault', 'github.com/Nextera-Matt/dnd-character-vault')}`,
      `try ${hi('roll d20')}.`,
    ],

    roll: (args) => {
      const spec = (args[0] || 'd20').toLowerCase();
      const m = spec.match(/^(\d{0,2})d(\d{1,3})([+-]\d{1,3})?$/);
      if (!m) return [err(`roll: can't read "${esc(spec)}"`), `try ${hi('roll d20')} or ${hi('roll 2d6+3')}`];
      const n = Math.min(Math.max(parseInt(m[1] || '1', 10), 1), 20);
      const sides = parseInt(m[2], 10);
      const mod = parseInt(m[3] || '0', 10);
      if (![2, 4, 6, 8, 10, 12, 20, 100].includes(sides)) return [err(`roll: no d${sides} in this bag`), 'd4 d6 d8 d10 d12 d20 d100'];
      const rolls = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides));
      const total = rolls.reduce((a, b) => a + b, 0) + mod;
      const out = [`${spec}: [${rolls.join(', ')}]${mod ? ` ${mod > 0 ? '+' : '−'} ${Math.abs(mod)}` : ''} = <strong>${total}</strong>`];
      if (n === 1 && sides === 20 && rolls[0] === 20) out.push(hi('natural 20. the change went in first time.'));
      if (n === 1 && sides === 20 && rolls[0] === 1) out.push(err('natural 1. roll it back.'));
      return out;
    },

    theme: (args) => {
      const t = window.siteTheme;
      if (!t) return [err('theme: picker not loaded')];
      if (!args[0]) {
        return [
          ...t.list.map((x) => `${x.id === t.current() ? hi('* ' + x.id.padEnd(9)) : '  ' + x.id.padEnd(9)} ${x.note}`),
          '',
          `usage: ${hi('theme amber')}`,
        ];
      }
      return t.set(args[0].toLowerCase())
        ? [`theme set to ${hi(esc(args[0].toLowerCase()))}`]
        : [err(`theme: no scheme called "${esc(args[0])}"`), `options: ${t.list.map((x) => x.id).join(', ')}`];
    },

    contact: () => [
      `email     ${link('mailto:contact@matthodges.uk', 'contact@matthodges.uk')}`,
      `github    ${link('https://github.com/Nextera-Matt', 'github.com/Nextera-Matt')}`,
      `linkedin  ${link('https://www.linkedin.com/in/matt--hodges/', 'linkedin.com/in/matt--hodges')}`,
      '',
      `or use the ${link('#contact', 'form at the bottom')}.`,
    ],

    cv: () => [`${link('/files/Matt_Hodges_CV.pdf', 'Matt_Hodges_CV.pdf')} (PDF), or the ${link('/cv', 'web version')}`],

    clear: () => { log.innerHTML = ''; return null; },

    ls: (args) => {
      const dir = (args.find((a) => !a.startsWith('-')) || '~').replace(/\/$/, '');
      if (dir === '~/work' || dir === 'work' || dir === 'projects' || dir === '~/projects') return [WORK.map(([s]) => link('/projects/' + s, s + '/')).join('  ')];
      if (dir === '~' || dir === '.') return [`about.txt  ${link('/projects', 'projects/')}  ${link('/tools', 'tools/')}  ${link('/cv', 'cv')}  .bash_history`];
      return [err(`ls: cannot access '${esc(dir)}': No such file or directory`)];
    },

    cat: (args) => {
      const f = args[0];
      if (!f) return [err('cat: missing file operand')];
      if (f === 'about.txt') return commands.whoami();
      if (f === '.bash_history') return ['ansible-playbook zabbix-agent.yml --limit new_hosts', 'terraform plan', 'dig +short matthodges.uk', 'systemctl status nginx', 'cat .bash_history'];
      return [err(`cat: ${esc(f)}: No such file or directory`)];
    },

    pwd: () => ['/home/visitor'],
    date: () => [esc(new Date().toString())],
    echo: (args) => [esc(args.join(' '))],
    uptime: () => {
      const s = Math.floor((Date.now() - started) / 1000);
      return [`you've been here ${Math.floor(s / 60)}m ${s % 60}s. I've been in ops since August 2019.`];
    },
    history: () => (history.length ? history.slice().reverse().map((c, i) => `  ${String(i + 1).padStart(3)}  ${esc(c)}`) : ['no history yet']),
    fortune: () => [FORTUNES[Math.floor(Math.random() * FORTUNES.length)]],
    sudo: () => ['visitor is not in the sudoers file. This incident will be reported.'],
    exit: () => ['logout', "...you're still here. close the tab if you really want out."],
    rm: (args) => (args.includes('/') || args.includes('/*')
      ? [err("rm: it is dangerous to operate recursively on '/'"), err('rm: use --no-preserve-root to override this failsafe'), "(you don't have permission for that either.)"]
      : [err('rm: permission denied')]),
  };

  // Aliases people will try.
  Object.assign(commands, {
    projects: commands.work, stats: commands.changelog, about: commands.whoami, '?': commands.help, man: commands.help,
    ll: commands.ls, dice: commands.roll, d20: () => commands.roll(['d20']), neofetch: commands.whoami, logout: commands.exit,
  });

  const names = Object.keys(commands).filter((k) => k.length > 1 && /^[a-z]/.test(k)).sort();

  function print(cmd, lines) {
    const entry = document.createElement('div');
    entry.className = 'term-entry';
    entry.innerHTML = `<div class="term-cmd">${ps1}<span>${esc(cmd)}</span></div>`;
    if (lines && lines.length) {
      const out = document.createElement('div');
      out.className = 'term-out';
      out.innerHTML = lines.join('\n');
      entry.appendChild(out);
    }
    log.appendChild(entry);
    log.scrollTop = log.scrollHeight;
  }

  function run(raw) {
    const cmd = raw.trim();
    if (!cmd) { print('', []); return; }
    history.push(cmd);
    hIndex = -1;
    const [name, ...args] = cmd.split(/\s+/);
    const fn = commands[name.toLowerCase()];
    if (!fn) {
      print(cmd, [err(`${esc(name)}: command not found`), `try ${hi('help')}`]);
      return;
    }
    const out = fn(args);
    if (out === null) return; // clear
    print(cmd, out);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      hIndex = hIndex < 0 ? history.length - 1 : Math.max(0, hIndex - 1);
      input.value = history[hIndex];
    } else if (e.key === 'ArrowDown' && hIndex >= 0) {
      e.preventDefault();
      hIndex += 1;
      if (hIndex >= history.length) { hIndex = -1; input.value = ''; } else input.value = history[hIndex];
    } else if (e.key === 'Tab' && input.value.trim()) {
      const part = input.value.trim().toLowerCase();
      const matches = names.filter((n) => n.startsWith(part));
      if (matches.length === 1) { e.preventDefault(); input.value = matches[0] + ' '; }
      else if (matches.length > 1) { e.preventDefault(); print(input.value, [matches.join('  ')]); }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      log.innerHTML = '';
    }
  });

  // Clicking the log puts you at the prompt, unless you were selecting text or following a link.
  log.addEventListener('click', (e) => {
    if (e.target.closest('a') || String(window.getSelection())) return;
    input.focus({ preventScroll: true });
  });

  document.querySelectorAll('[data-run]').forEach((b) => b.addEventListener('click', () => {
    run(b.dataset.run);
    input.focus({ preventScroll: true });
  }));
})();
