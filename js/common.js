/* Shared by every page: language toggle, local clock, logo swap over dark sections. */
const root = document.documentElement;

/* language */
function setLang(l) {
  root.dataset.lang = l;
  root.lang = l;
  document.querySelectorAll('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === l)));
  try { localStorage.setItem('lang', l); } catch (e) {}
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
}
let saved = null;
try { saved = localStorage.getItem('lang'); } catch (e) {}
setLang(saved || ((navigator.language || 'es').startsWith('en') ? 'en' : 'es'));
document.querySelectorAll('[data-set-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.setLang)));

/* local time in Tandil */
const clock = document.querySelector('[data-clock]');
if (clock) {
  const fmt = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 15000);
}

/* video posters: load the YouTube player only when asked */
document.querySelectorAll('[data-yt] button').forEach((b) => b.addEventListener('click', () => {
  const box = b.parentElement;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0`;
  f.title = b.querySelector(`.sr .${root.dataset.lang}`).textContent;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  box.replaceChildren(f);
}));

/* screenshots open full size; arrows (buttons or keys) move between them; click outside or Esc closes */
const shots = [...document.querySelectorAll('.shot img')];
if (shots.length) {
  const box = document.createElement('dialog');
  box.className = 'zoom';
  const view = document.createElement('img');
  const cap = Object.assign(document.createElement('p'), { className: 'mono' });
  const arrow = (dir, label) => Object.assign(document.createElement('button'), { type: 'button', className: `zoom-nav ${dir}`, innerHTML: dir === 'prev' ? '&#8592;' : '&#8594;', ariaLabel: label });
  const prev = arrow('prev', 'Anterior / Previous'), next = arrow('next', 'Siguiente / Next');
  box.append(view, cap);
  if (shots.length > 1) box.append(prev, next);
  document.body.append(box);
  let at = 0;
  const show = (n) => {
    at = (n + shots.length) % shots.length;
    const img = shots[at], text = img.closest('figure').querySelector(`figcaption .${root.dataset.lang}`)?.textContent || '';
    Object.assign(view, { src: img.currentSrc || img.src, alt: img.alt });
    cap.textContent = shots.length > 1 ? `${at + 1} / ${shots.length} · ${text}` : text;
  };
  prev.addEventListener('click', (e) => { e.stopPropagation(); show(at - 1); });
  next.addEventListener('click', (e) => { e.stopPropagation(); show(at + 1); });
  box.addEventListener('click', (e) => { if (e.target === box || e.target === view) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
  });
  /* swipe on touch screens */
  let x0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1)); x0 = null; });
  shots.forEach((img, n) => img.addEventListener('click', () => { show(n); box.showModal(); }));
}

/* swap the logo while a dark section sits under the nav */
const darks = [...document.querySelectorAll('[data-dark]')];
let queued = false;
const check = () => {
  queued = false;
  const y = 32;
  root.classList.toggle('nav-dark', darks.some((d) => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }));
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(check); } }, { passive: true });
addEventListener('resize', check);
check();
