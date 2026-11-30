/* Rendering of all content sections + every DOM-side animation:
   loader, smooth scroll, text splitting, scroll reveals, 3D tilt,
   magnetic buttons, custom cursor, skill sphere, project rail,
   certification marquee, flip cards, contact form and chatbot. */
(function () {
  'use strict';

  const D = window.DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const root = document.documentElement;
  root.classList.add(hasGSAP && !reduced ? 'js-anim' : 'no-anim');
  if (touch) root.classList.add('is-touch');

  /* ------------------------------------------------------------------ icons */
  const ICONS = {
    github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    up: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    medal: '<path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"/><path d="M11 12 5.12 2.2"/><path d="m13 12 5.88-9.8"/><circle cx="12" cy="17" r="5"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    grad: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/><path d="M22 10v6"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    terminal: '<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',
    palette: '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',
    layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2H4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .01-1 1.03V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2h-4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m22 4-10 10.01-3-3"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    x_twitter: '<path d="M4 4l16 16M20 4 4 20" />',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>'
  };
  const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  const hydrateIcons = (scope = document) => $$('i[data-icon]', scope).forEach(el => { el.outerHTML = ic(el.dataset.icon); });

  /* ------------------------------------------------------------------ render */
  const socialLinks = [
    { href: D.github, icon: 'github', label: 'GitHub', ext: true },
    { href: D.linkedin, icon: 'linkedin', label: 'LinkedIn', ext: true },
    { href: 'mailto:' + D.email, icon: 'mail', label: 'Email' }
  ];
  const socialHTML = socialLinks.map(s => `<a class="social" href="${s.href}" ${s.ext ? 'target="_blank" rel="noopener"' : ''} data-tip="${s.label}" aria-label="${s.label}" data-magnetic>${ic(s.icon)}</a>`).join('');
  $('#heroSocials').innerHTML = socialHTML;
  $('#contactSocials').innerHTML = socialHTML;

  const stats = [
    { n: D.internships.length, l: 'Internships' },
    { n: D.certifications.length, l: 'Certifications' },
    { n: D.projects.length, l: 'Projects' },
    { n: D.achievements.length, l: 'Honors' },
    { n: D.publications.length, l: 'Publications' }
  ];
  $('#heroStats').innerHTML = stats.map(s => `<div class="stat"><b data-count="${s.n}">0</b><span>${s.l}</span></div>`).join('');

  $('#eduList').innerHTML = D.education.map((e, i) => `
    <div class="edu glass reveal" data-tilt data-tilt-max="6">
      <div class="edu-icon">${ic(e.icon)}</div>
      <div>
        <h4>${esc(e.title)}</h4>
        <p class="edu-meta">${esc(e.meta)}</p>
        <p class="edu-place">${esc(e.place)}</p>
      </div>
      <span class="edu-date mono">${esc(e.date)}</span>
    </div>`).join('');

  const skillColor = Object.fromEntries(D.skills.map(s => [s.name, s.color]));
  $('#skillGroups').innerHTML = D.skillGroups.map(g => `
    <div class="skill-group reveal">
      <span class="mono">${esc(g.label)}</span>
      <div class="chips">${g.items.map(n => `<span class="chip" style="--c:${skillColor[n] || '#22d3ee'}"><i></i>${esc(n)}</span>`).join('')}</div>
    </div>`).join('');

  $('#sphere').innerHTML = D.skills.map(s => `<span class="tag" role="listitem" style="--c:${s.color}">${esc(s.name)}</span>`).join('');

  const mq = D.skills.map(s => `<span>${esc(s.name)}</span><b>✦</b>`).join('');
  $('#skillMarquee').innerHTML = `<div class="mq-group">${mq}</div><div class="mq-group">${mq}</div>`;

  $('#timeline').insertAdjacentHTML('beforeend', D.internships.map((x, i) => `
    <article class="tl-item ${i % 2 ? 'right' : 'left'}">
      <span class="tl-node"><span></span></span>
      <div class="tl-card glass" data-tilt data-tilt-max="5">
        <div class="tl-top">
          <span class="tl-date mono">${ic('calendar')} ${esc(x.date)}</span>
          <span class="tl-mode mono">${esc(x.mode)}</span>
        </div>
        <h3>${esc(x.title)}</h3>
        <p class="tl-issuer">${ic('building')} ${esc(x.issuer)}</p>
        <div class="tags">${x.skills.map(s => `<span>${esc(s)}</span>`).join('')}</div>
        <div class="tl-bottom">
          <a class="tl-thumb" href="${encodeURI(x.pdf)}" target="_blank" rel="noopener" aria-label="View certificate PDF: ${esc(x.title)}">
            <img src="${x.image}" alt="" loading="lazy" />
            <span class="mono">View PDF</span>
          </a>
          <a class="btn btn-ghost btn-sm" href="${x.verify}" target="_blank" rel="noopener">${ic('check')} Verify</a>
        </div>
      </div>
    </article>`).join(''));

  $('#projTrack').innerHTML = D.projects.map((p, i) => `
    <div class="proj-slot"><article class="proj-card" data-tilt data-tilt-max="6">
      <div class="proj-media">
        <img src="${p.image}" alt="${esc(p.title)} screenshot" loading="lazy" />
        <div class="proj-media-overlay"></div>
        <span class="proj-num">0${i + 1}</span>
      </div>
      <div class="proj-body">
        <span class="proj-kind mono">${esc(p.kind)}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <a class="btn btn-ghost btn-sm" href="${p.code}" target="_blank" rel="noopener" data-magnetic>${ic('github')} View Code</a>
      </div>
    </article></div>`).join('') + `
    <div class="proj-slot"><article class="proj-card proj-more">
      <div class="proj-more-inner">
        <span class="mono">More on GitHub</span>
        <h3>Explore all repositories</h3>
        <a class="btn btn-primary" href="${D.github}" target="_blank" rel="noopener" data-magnetic>${ic('github')} <span>@NKumar-B</span></a>
      </div>
    </article></div>`;

  const certCard = (c, hidden) => `
    <a class="cert-card" href="${c.link}" target="_blank" rel="noopener" ${hidden ? 'aria-hidden="true" tabindex="-1"' : ''}>
      <div class="cert-top">
        <span class="cert-icon">${ic('award')}</span>
        <span class="cert-verified mono">${ic('check')} Verified</span>
      </div>
      <h3>${esc(c.title)}</h3>
      <p class="cert-issuer">${esc(c.issuer)} <span>•</span> ${esc(c.date)}</p>
      <div class="tags">${c.skills.slice(0, 3).map(s => `<span>${esc(s)}</span>`).join('')}</div>
      <div class="cert-foot mono"><span class="cert-id" title="Credential ID">${esc(c.id)}</span>${ic('external')}</div>
    </a>`;
  const half = Math.ceil(D.certifications.length / 2);
  const rowA = D.certifications.slice(0, half), rowB = D.certifications.slice(half);
  $('#certRow1').innerHTML = `<div class="cert-track">${rowA.map(c => certCard(c)).join('')}${rowA.map(c => certCard(c, true)).join('')}</div>`;
  $('#certRow2').innerHTML = `<div class="cert-track">${rowB.map(c => certCard(c)).join('')}${rowB.map(c => certCard(c, true)).join('')}</div>`;

  $('#pubGrid').innerHTML = D.publications.map((p, i) => `
    <article class="pub-card glass reveal" data-tilt data-tilt-max="5">
      <div class="pub-top">
        <span class="pub-type mono">${esc(p.type)}</span>
        <button class="pub-isbn mono" data-copy="${esc(p.isbn)}" ${p.isbn === 'Pending' ? 'disabled' : ''} title="Copy ISBN">${ic('copy')} ISBN: ${esc(p.isbn)}</button>
      </div>
      <span class="pub-num">0${i + 1}</span>
      <h3>${esc(p.title)}</h3>
      <p class="pub-venue">${ic('book')} <span>${esc(p.venue)} • <strong>${esc(p.date)}</strong></span></p>
      <p class="pub-desc">${esc(p.desc)}</p>
      <div class="pub-actions">
        <a class="btn btn-primary btn-sm" href="${encodeURI(p.link)}" target="_blank" rel="noopener">${ic('file')} <span>View Paper</span></a>
        <button class="btn btn-ghost btn-sm" data-cite="${i}">${ic('quote')} Cite</button>
      </div>
    </article>`).join('');

  $('#achGrid').innerHTML = D.achievements.map(a => `
    <div class="flip reveal" tabindex="0" style="--c:${a.color}">
      <div class="flip-inner">
        <div class="flip-face front glass">
          <span class="ach-icon">${ic(a.icon)}</span>
          <h3>${esc(a.title)}</h3>
          <p class="ach-issuer">${esc(a.issuer)}</p>
          <span class="ach-date mono">${esc(a.date)}</span>
          <span class="flip-hint mono">Flip ↻</span>
        </div>
        <div class="flip-face back glass">
          <p>${esc(a.desc)}</p>
          <div class="tags">${a.skills.map(s => `<span>${esc(s)}</span>`).join('')}</div>
          <a class="btn btn-ghost btn-sm" href="${encodeURI(a.link)}" target="_blank" rel="noopener">${ic('external')} View Document</a>
        </div>
      </div>
    </div>`).join('');

  $('#svcGrid').innerHTML = D.services.map((s, i) => `
    <article class="svc-card reveal" data-tilt data-tilt-max="10">
      <div class="svc-img"><img src="${s.image}" alt="" loading="lazy" /></div>
      <div class="svc-body">
        <span class="svc-icon">${ic(s.icon)}</span>
        <span class="svc-num mono">0${i + 1}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.desc)}</p>
        <div class="tags">${s.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
      </div>
    </article>`).join('');

  $('#contactCards').innerHTML = [
    { icon: 'mail', h: 'Email Me', v: D.email, href: 'mailto:' + D.email },
    { icon: 'phone', h: 'Call Me', v: D.phone, href: 'tel:' + D.phone.replace(/\s/g, '') },
    { icon: 'pin', h: 'Location', v: D.location }
  ].map(c => `
    <${c.href ? `a href="${c.href}"` : 'div'} class="contact-card glass reveal" data-tilt data-tilt-max="6">
      <span class="cc-icon">${ic(c.icon)}</span>
      <div><h4>${c.h}</h4><p>${esc(c.v)}</p></div>
    </${c.href ? 'a' : 'div'}>`).join('');

  hydrateIcons();

  /* ------------------------------------------------------------------ toast */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }
  const copy = async (text, msg) => {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { toast('Copy failed — please copy manually.'); }
  };
  document.addEventListener('click', e => {
    const isbn = e.target.closest('[data-copy]');
    if (isbn && !isbn.disabled) copy(isbn.dataset.copy, 'ISBN copied: ' + isbn.dataset.copy);
    const cite = e.target.closest('[data-cite]');
    if (cite) {
      const p = D.publications[+cite.dataset.cite];
      copy(`${D.name}. "${p.title}." ${p.venue}, ${p.date}.${p.isbn !== 'Pending' ? ' ISBN: ' + p.isbn + '.' : ''}`, 'Citation copied to clipboard!');
    }
  });

  /* ------------------------------------------------------------------ typewriter */
  (function typer() {
    const el = $('#typer');
    if (reduced) { el.textContent = D.roles[0]; return; }
    let w = 0, c = 0, del = false;
    (function tick() {
      const word = D.roles[w];
      c += del ? -1 : 1;
      el.textContent = word.slice(0, c);
      let wait = del ? 45 : 85;
      if (!del && c === word.length) { wait = 1800; del = true; }
      else if (del && c === 0) { del = false; w = (w + 1) % D.roles.length; wait = 350; }
      setTimeout(tick, wait);
    })();
  })();

  /* ------------------------------------------------------------------ cursor */
  if (!touch) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    const m = { x: innerWidth / 2, y: innerHeight / 2 }, r = { x: m.x, y: m.y };
    window.addEventListener('pointermove', e => {
      m.x = e.clientX; m.y = e.clientY;
      dot.style.transform = `translate3d(${m.x}px,${m.y}px,0)`;
      root.classList.add('cursor-on');
    }, { passive: true });
    document.addEventListener('pointerleave', () => root.classList.remove('cursor-on'));
    (function loop() {
      r.x += (m.x - r.x) * 0.16; r.y += (m.y - r.y) * 0.16;
      ring.style.transform = `translate3d(${r.x}px,${r.y}px,0)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', e => {
      const hot = e.target.closest('a, button, [data-tilt], .tag, .flip, input, textarea');
      root.classList.toggle('cursor-hover', !!hot);
    });
    document.addEventListener('pointerdown', () => root.classList.add('cursor-down'));
    document.addEventListener('pointerup', () => root.classList.remove('cursor-down'));
  }

  /* ------------------------------------------------------------------ tilt + magnetic */
  function bindTilt(el) {
    if (touch || reduced) return;
    const max = +(el.dataset.tiltMax || 12);
    let raf = 0;
    el.addEventListener('pointermove', e => {
      const b = el.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--rx', ((0.5 - py) * max).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((px - 0.5) * max).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        el.classList.add('tilting');
      });
    });
    el.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.classList.remove('tilting');
    });
  }
  $$('[data-tilt]').forEach(bindTilt);

  if (!touch && !reduced) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const b = el.getBoundingClientRect();
        const x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2);
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------------ hero chips parallax */
  if (!touch && !reduced) {
    const chips = $$('.float-chip');
    window.addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      chips.forEach(c => {
        const d = +c.dataset.depth;
        c.style.setProperty('--px', (x * 40 * d).toFixed(1) + 'px');
        c.style.setProperty('--py', (y * 40 * d).toFixed(1) + 'px');
      });
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ skill sphere */
  (function sphere() {
    const wrap = $('#sphere');
    const tags = $$('.tag', wrap);
    const n = tags.length;
    const pts = tags.map((el, i) => {
      const phi = Math.acos(-1 + (2 * i + 1) / n);
      const theta = Math.sqrt(n * Math.PI) * phi;
      return { el, x: Math.cos(theta) * Math.sin(phi), y: Math.sin(theta) * Math.sin(phi), z: Math.cos(phi) };
    });
    let R = 200, vx = 0.004, vy = 0.006, tvx = vx, tvy = vy, visible = false, dragging = false, lx = 0, ly = 0;
    const size = () => { R = wrap.clientWidth * 0.4; };
    size(); window.addEventListener('resize', size);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(wrap);

    wrap.addEventListener('pointermove', e => {
      const b = wrap.getBoundingClientRect();
      if (dragging) {
        tvy = (e.clientX - lx) * 0.0025; tvx = -(e.clientY - ly) * 0.0025;
        lx = e.clientX; ly = e.clientY;
      } else if (!touch) {
        tvy = ((e.clientX - b.left) / b.width - 0.5) * 0.03;
        tvx = -((e.clientY - b.top) / b.height - 0.5) * 0.03;
      }
    });
    wrap.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; wrap.setPointerCapture(e.pointerId); });
    const end = () => { dragging = false; };
    wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
    wrap.addEventListener('pointerleave', () => { if (!dragging) { tvx = 0.004; tvy = 0.006; } });

    const speed = reduced ? 0.2 : 1;
    (function loop() {
      if (visible) {
        vx += (tvx - vx) * 0.06; vy += (tvy - vy) * 0.06;
        const cx = Math.cos(vx * speed), sx = Math.sin(vx * speed), cy = Math.cos(vy * speed), sy = Math.sin(vy * speed);
        for (const p of pts) {
          let y = p.y * cx - p.z * sx, z = p.y * sx + p.z * cx;
          let x = p.x * cy + z * sy; z = -p.x * sy + z * cy;
          p.x = x; p.y = y; p.z = z;
          const s = (z + 2.2) / 3.2;
          p.el.style.transform = `translate(-50%,-50%) translate3d(${(x * R).toFixed(1)}px,${(y * R).toFixed(1)}px,${(z * R).toFixed(1)}px) scale(${s.toFixed(3)})`;
          p.el.style.opacity = (0.25 + (z + 1) * 0.375).toFixed(3);
          p.el.style.zIndex = Math.round((z + 1) * 100);
        }
      }
      requestAnimationFrame(loop);
    })();
  })();

  /* ------------------------------------------------------------------ flip cards (tap) */
  $$('.flip').forEach(f => {
    f.addEventListener('click', e => { if (!e.target.closest('a')) f.classList.toggle('flipped'); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.classList.toggle('flipped'); } });
  });

  /* ------------------------------------------------------------------ nav */
  const nav = $('#nav'), menuBtn = $('#menuBtn'), mobileMenu = $('#mobileMenu');
  const setMenu = open => {
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    mobileMenu.setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));

  const navLinks = $$('.nav-links a');
  const indicator = $('.nav-indicator');
  function setActive(id) {
    let hit = null;
    navLinks.forEach(a => { const on = a.getAttribute('href') === '#' + id; a.classList.toggle('active', on); if (on) hit = a; });
    if (hit) {
      indicator.style.width = hit.offsetWidth + 'px';
      indicator.style.transform = `translateX(${hit.offsetLeft}px)`;
      indicator.style.opacity = 1;
    } else indicator.style.opacity = 0;
  }

  /* ------------------------------------------------------------------ smooth scroll */
  let lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#home' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    setMenu(false);
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  const scrollBar = $('#scrollBar');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollBar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    nav.classList.toggle('scrolled', scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------ contact form */
  const form = $('#contactForm');
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.name.value.trim(), email = form.email.value.trim(), msg = form.message.value.trim();
    const errEl = $('#emailErr');
    if (!emailOk(email)) { errEl.classList.add('show'); form.email.focus(); return; }
    errEl.classList.remove('show');
    if (!name || !msg) { toast('Please fill in your name and message.'); return; }
    const subject = `Portfolio enquiry from ${name}`;
    const body = `${msg}\n\n— ${name}\n${email}`;
    window.location.href = `mailto:${D.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('#formNote').textContent = 'Your email app should open now. If it didn\'t, write to ' + D.email;
    toast('Opening your email app…');
  });
  form.email.addEventListener('input', () => $('#emailErr').classList.remove('show'));

  /* ------------------------------------------------------------------ chatbot */
  (function chatbot() {
    const fab = $('#chatFab'), panel = $('#chatPanel'), body = $('#chatBody'), chipsEl = $('#chatChips'), f = $('#chatForm'), input = $('#chatText');
    const A = {
      about: `Nithin is a <b>Fullstack Java Developer</b> and <b>AI &amp; Data Science</b> student (B.Tech, AI &amp; DS) who builds secure, scalable web apps and intelligent systems — from computer vision to IoT.`,
      skills: `Core skills: <b>Java, Python, JavaScript, SQL</b>, <b>Spring Boot, React, Node.js</b>, <b>MySQL &amp; MongoDB</b>, plus <b>Machine Learning, Deep Learning, TensorFlow, NLP, OpenCV</b> and <b>Gen-AI</b>.`,
      intern: `He has completed <b>${D.internships.length} internships</b>, including an on-site <b>Research Internship at IIT Kharagpur</b>, <b>AI &amp; ML Developer</b> at Vaultsphere AI, and AICTE virtual internships with <b>Google AI-ML</b>, <b>AWS Gen-AI</b> and <b>Cloud Computing</b>.`,
      projects: `Key projects: <b>College Website</b> (React + MongoDB marks portal), <b>AetherLens-FaceMesh</b>, <b>AirLens-Vision</b>, <b>AirTracer</b> (gesture drawing) and a <b>Smart Traffic Management System</b> (IoT). <a href="#projects">See them →</a>`,
      certs: `He holds <b>${D.certifications.length} certifications</b> from AWS, IBM, NPTEL, HackerRank, IIRS (ISRO), Simplilearn and more. <a href="#certifications">Browse →</a>`,
      resume: `You can <a href="${D.resume}" download="Nithin_Resume.pdf">download Nithin's resume here</a>, or preview it in the Resume section.`,
      contact: `Reach Nithin at <a href="mailto:${D.email}">${D.email}</a> or <b>${D.phone}</b>. He's open to internships and entry-level roles.`,
      pubs: `He has a research paper at <b>CRATE-2025</b> (AI/ML for digital marketing, ISBN 978-93-48512-15-4) and a review paper on <b>Precision Agriculture</b>.`,
      fallback: `I can tell you about Nithin's <b>skills</b>, <b>projects</b>, <b>internships</b>, <b>certifications</b>, <b>publications</b>, <b>resume</b> or how to <b>contact</b> him.`
    };
    const rules = [
      [/intern|experience|work|job|iit|kharagpur/i, 'intern'],
      [/project|built|github|repo|build/i, 'projects'],
      [/skill|tech|stack|language|know/i, 'skills'],
      [/cert|credential|course|badge/i, 'certs'],
      [/resume|cv/i, 'resume'],
      [/contact|email|mail|phone|call|hire|reach/i, 'contact'],
      [/paper|publication|research|isbn/i, 'pubs'],
      [/who|about|nithin|yourself|introduce/i, 'about'],
      [/^(hi|hello|hey|hii)\b/i, 'hello']
    ];
    const chips = [['Who is Nithin?', 'about'], ['Skills', 'skills'], ['Internships', 'intern'], ['Projects', 'projects'], ['Resume', 'resume'], ['Contact', 'contact']];
    chipsEl.innerHTML = chips.map(([l, k]) => `<button type="button" data-k="${k}">${l}</button>`).join('');

    const add = (html, who) => {
      const m = document.createElement('div');
      m.className = 'msg ' + who;
      m.innerHTML = html;
      body.appendChild(m);
      body.scrollTop = body.scrollHeight;
      return m;
    };
    const reply = key => {
      const typing = add('<span class="dots"><i></i><i></i><i></i></span>', 'bot');
      setTimeout(() => {
        typing.innerHTML = key === 'hello' ? `Hello! 👋 ${A.fallback}` : (A[key] || A.fallback);
        body.scrollTop = body.scrollHeight;
      }, 550);
    };
    let greeted = false;
    const open = o => {
      root.classList.toggle('chat-open', o);
      fab.setAttribute('aria-expanded', o);
      panel.setAttribute('aria-hidden', !o);
      if (o && !greeted) { greeted = true; add(`Hello! I'm <b>Nithya</b>, Nithin's AI assistant. How can I help you today?`, 'bot'); }
      if (o && !touch) setTimeout(() => input.focus(), 300);
    };
    fab.addEventListener('click', () => open(!root.classList.contains('chat-open')));
    $('#chatClose').addEventListener('click', () => open(false));
    chipsEl.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      add(esc(b.textContent), 'user'); reply(b.dataset.k);
    });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const q = input.value.trim(); if (!q) return;
      input.value = '';
      add(esc(q), 'user');
      const hit = rules.find(([re]) => re.test(q));
      reply(hit ? hit[1] : 'fallback');
    });
    body.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) open(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); setMenu(false); } });
  })();

  /* ------------------------------------------------------------------ counters */
  function countUp(el) {
    const end = +el.dataset.count;
    if (!hasGSAP || reduced) { el.textContent = end; return; }
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
  }

  /* ------------------------------------------------------------------ split text */
  function split(el) {
    const walk = node => {
      Array.from(node.childNodes).forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            [...part].forEach(chr => {
              const c = document.createElement('span');
              c.className = 'ch';
              c.textContent = chr;
              w.appendChild(c);
            });
            frag.appendChild(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && !ch.classList.contains('counter-inline')) walk(ch);
      });
    };
    walk(el);
  }

  /* ------------------------------------------------------------------ loader + intro */
  const loader = $('#loader');
  const startT = performance.now();
  const MIN = reduced ? 400 : 2600;
  let progress = 0, loaded = document.readyState === 'complete';
  window.addEventListener('load', () => { loaded = true; });
  const bar = $('#loaderBar'), count = $('#loaderCount'), glow = $('#loaderGlow');
  if (!touch) window.addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; }, { passive: true });

  if (lenis) lenis.stop();
  root.classList.add('is-loading');

  let lastTick = performance.now();
  (function tickLoader() {
    const now = performance.now();
    const elapsed = now - startT;
    const dt = Math.min(0.25, (now - lastTick) / 1000);
    lastTick = now;
    const target = Math.min(loaded ? 100 : 92, (elapsed / MIN) * 100);
    // time-based easing so slow frame rates don't stretch the loader
    progress += (target - progress) * Math.min(1, dt * 9);
    if (target === 100 && progress > 99.4) progress = 100;
    bar.style.transform = `scaleX(${progress / 100})`;
    count.textContent = String(Math.floor(progress)).padStart(3, '0');
    if (progress >= 100 && elapsed >= MIN) return finishLoader();
    requestAnimationFrame(tickLoader);
  })();
  // Safety net: never trap visitors behind the loader.
  const safety = setTimeout(() => { loaded = true; }, 6000);

  function finishLoader() {
    clearTimeout(safety);
    window.dispatchEvent(new Event('app:intro'));
    root.classList.remove('is-loading');
    if (!hasGSAP || reduced) {
      loader.remove();
      root.classList.add('intro-done');
      if (lenis) lenis.start();
      $$('[data-count]').forEach(countUp);
      setupScroll();
      return;
    }
    const tl = gsap.timeline({ onComplete: () => { loader.remove(); root.classList.add('intro-done'); } });
    tl.to('.loader-inner', { opacity: 0, scale: 0.92, filter: 'blur(8px)', duration: 0.55, ease: 'power2.in' })
      .to('.loader-panel.top', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.1')
      .to('.loader-panel.bottom', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<')
      .set(loader, { pointerEvents: 'none' }, '<0.3')
      .from('.nav', { y: -40, opacity: 0, duration: 0.9, ease: 'power3.out' }, '<0.45')
      .from('.hero-title .line-in', { yPercent: 115, rotateX: -80, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out' }, '<0.1')
      .from('.hero-anim', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, '<0.25')
      .from('.float-chip', { scale: 0, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'back.out(2)' }, '<0.2')
      .from('.hud', { scale: 0.6, opacity: 0, rotate: -30, duration: 1.4, ease: 'expo.out' }, '<')
      .add(() => { $$('#heroStats [data-count]').forEach(countUp); if (lenis) lenis.start(); }, '<0.3');
    setupScroll();
  }

  /* ------------------------------------------------------------------ scroll animations */
  function setupScroll() {
    const sections = $$('main section[id]');
    if (!hasGSAP) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(s => io.observe(s));
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    // Projects: pinned horizontal rail with cards swinging through 3D (desktop).
    // Created first so every trigger below accounts for the pin's extra scroll.
    if (!reduced) {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 900px)', () => {
        const track = $('#projTrack');
        const dist = () => Math.max(0, track.scrollWidth - innerWidth + 80);
        const rail = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '#projects', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
        });
        $$('.proj-slot', track).forEach(card => {
          gsap.fromTo(card, { rotateY: -28, z: -180, opacity: 0.35 }, {
            rotateY: 0, z: 0, opacity: 1, ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: rail, start: 'left 105%', end: 'left 45%', scrub: true }
          });
        });
        return () => gsap.set(track, { clearProps: 'transform' });
      });
      mm.add('(max-width: 899px)', () => {
        $$('.proj-slot').forEach(card => gsap.from(card, { y: 80, rotateX: 25, opacity: 0, transformPerspective: 900, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 88%' } }));
      });
    }

    // A pinned section is wrapped in a taller .pin-spacer; track that so the
    // section stays "active" for the whole pinned scroll.
    sections.forEach(s => ScrollTrigger.create({
      trigger: s.parentElement.classList.contains('pin-spacer') ? s.parentElement : s,
      start: 'top 50%', end: 'bottom 50%',
      onToggle: self => { if (self.isActive) setActive(s.id); }
    }));

    $$('[data-count]').forEach(el => {
      if (el.closest('#heroStats')) return;
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) });
    });

    if (reduced) { ScrollTrigger.refresh(); return; }

    // Split headings: characters flip up in 3D
    $$('[data-split]').forEach(h => {
      split(h);
      gsap.from($$('.ch', h), {
        yPercent: 110, rotateX: -90, opacity: 0, transformOrigin: '50% 100% -20px',
        duration: 1, ease: 'expo.out', stagger: 0.018,
        scrollTrigger: { trigger: h, start: 'top 85%' }
      });
    });
    $$('.sec-index').forEach(el => gsap.from(el, { x: -30, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));

    // Generic reveals: rise + tilt in from depth
    $$('.reveal').forEach(el => {
      gsap.fromTo(el, { y: 60, opacity: 0, rotateX: 18, transformPerspective: 900 }, {
        y: 0, opacity: 1, rotateX: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 90%' }
      });
    });

    // Hero parallax out
    gsap.to('.hero-text', { yPercent: -18, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-visual', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // About holo card: rotate into place
    gsap.fromTo('.about-visual', { rotateY: -35, rotateX: 10, z: -200 }, { rotateY: 0, rotateX: 0, z: 0, ease: 'none', scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'center center', scrub: 1 } });

    // Timeline: progress line + cards swing in from their side
    gsap.fromTo('#timelineFill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#timeline', start: 'top 60%', end: 'bottom 60%', scrub: true } });
    $$('.tl-item').forEach(item => {
      const card = $('.tl-card', item), right = item.classList.contains('right');
      const dx = innerWidth < 900 ? 40 : 120;
      gsap.from(card, { x: right ? dx : -dx, rotateY: right ? -35 : 35, opacity: 0, transformPerspective: 1000, duration: 1.1, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: item, start: 'top 85%' } });
      ScrollTrigger.create({ trigger: item, start: 'top 60%', onEnter: () => item.classList.add('lit'), onLeaveBack: () => item.classList.remove('lit') });
    });

    // Certifications plane leans with scroll
    gsap.fromTo('.cert-plane', { rotateX: 32, rotateZ: -6, scale: 0.9 }, { rotateX: 10, rotateZ: -2, scale: 1, ease: 'none', scrollTrigger: { trigger: '.cert-stage', start: 'top bottom', end: 'bottom top', scrub: true } });

    // Achievement flips stagger
    gsap.from('.flip-inner', { rotateY: -180, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#achGrid', start: 'top 80%' } });

    // Resume cube spins with scroll
    gsap.to('.cube', { rotateY: '+=360', rotateX: '+=180', ease: 'none', scrollTrigger: { trigger: '#resume', start: 'top bottom', end: 'bottom top', scrub: 1 } });

    // Footer marquee speed tied to scroll
    gsap.to('.fm-track', { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 1 } });

    // Images finishing late change layout → refresh triggers
    $$('img').forEach(img => { if (!img.complete) img.addEventListener('load', debounceRefresh, { once: true }); });
    window.addEventListener('load', () => ScrollTrigger.refresh());
    ScrollTrigger.refresh();
  }
  let rT;
  function debounceRefresh() { clearTimeout(rT); rT = setTimeout(() => ScrollTrigger.refresh(), 250); }
})();
