/* ============================================================
   hero-extra.js — sentuhan kecil di hero, semuanya ringan (hanya transform/opacity):
   1) indikator panel yang mengalir mengikuti geseran jari
   3) sapaan sesuai jam di atas judul
   5) tombol tema siang/malam (diingat), tombol salin email, timeline terbuka di layar lebar, penanda aria panel aktif
   4) kartu "karya pilihan" auto-geser (pakai animasi CSS, jeda saat disorot / di luar panel 01 / galeri terbuka)
   Pasang di index.html SETELAH icons.js:  <script type="module" src="./hero-extra.js"></script>
   ============================================================ */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover:none)').matches;
const track = $('track'), dotsBox = $('heroDots');

const st = document.createElement('style');
st.textContent = `
.hero__dots{isolation:isolate}
.hero__dots button[data-p]{position:relative;z-index:1}
.hero__dots button.on{background:transparent!important}
.hero__dots-thumb{position:absolute;z-index:0;top:.3rem;bottom:.3rem;left:0;width:0;border-radius:9999px;background:#0a0a0a;pointer-events:none;will-change:transform,width;opacity:0}
.hero__dots-thumb.ready{opacity:1}
.hero-card__dots{align-items:center}
.hero-card__dot--active{position:relative;overflow:hidden;width:1.4rem!important;background:rgba(17,17,17,.2)!important}
.hero-card__dot--active::after{content:'';position:absolute;inset:0;border-radius:inherit;background:rgba(17,17,17,.72);transform-origin:left center;animation:cardprog 5s linear forwards}
@keyframes cardprog{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.hero-card:not(.revealed) .hero-card__dot--active::after,.hero-card:hover .hero-card__dot--active::after,.hero:not([data-p="0"]) .hero-card__dot--active::after,body.gl-on .hero-card__dot--active::after{animation-play-state:paused}
`;
document.head.appendChild(st);

/* 1) indikator mengalir */
if (track && dotsBox) {
  const thumb = document.createElement('span'); thumb.className = 'hero__dots-thumb'; dotsBox.insertAdjacentElement('afterbegin', thumb);
  let pos = [], q = 0;
  const place = () => {
    if (!pos.length) return;
    const w = track.clientWidth || 1, p = clamp(track.scrollLeft / w, 0, pos.length - 1), i = Math.floor(p), f = p - i, a = pos[i], b = pos[Math.min(i + 1, pos.length - 1)];
    thumb.style.width = (a[1] + (b[1] - a[1]) * f).toFixed(1) + 'px';
    thumb.style.transform = 'translate3d(' + (a[0] + (b[0] - a[0]) * f).toFixed(1) + 'px,0,0)';
    thumb.classList.add('ready');
  };
  const measure = () => { pos = [...dotsBox.querySelectorAll('button[data-p]')].map(b => [b.offsetLeft, b.offsetWidth]); place(); };
  const schedule = () => { if (!q) q = requestAnimationFrame(() => { q = 0; place(); }); };
  track.addEventListener('scroll', schedule, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(dotsBox);
  addEventListener('resize', measure); addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
}

/* 3) sapaan sesuai jam */
const eb = $('heroEyebrow');
if (eb) {
  const h = new Date().getHours(), s = h < 4 ? 'Selamat malam' : h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
  const tn = [...eb.childNodes].find(n => n.nodeType === 3);
  if (tn) tn.textContent = s + ' · ' + tn.textContent.trim();
}

/* 4) kartu karya pilihan auto-geser: animasi CSS selesai -> klik "berikutnya" */
const cd = $('heroCardDots'), nx = $('heroCardNext');
if (cd && nx) cd.addEventListener('animationend', e => { if (e.animationName === 'cardprog') nx.click(); });

/* 5) tema siang/malam: tersimpan, ikut sinkron dengan mode Malam di galeri */
const tb = $('themeBtn');
if (tb) {
  const root = document.documentElement, meta = document.querySelector('meta[name=theme-color]');
  const sync = () => { const dk = root.dataset.theme === 'dark'; tb.setAttribute('aria-pressed', String(dk)); tb.setAttribute('aria-label', dk ? 'Ganti ke tema siang' : 'Ganti ke tema malam'); if (meta) meta.content = dk ? '#14161a' : '#c9c9c9'; };
  tb.addEventListener('click', () => {
    const dk = root.dataset.theme !== 'dark'; root.dataset.theme = dk ? 'dark' : 'light';
    try { localStorage.setItem('bi-theme', dk ? 'dark' : 'light'); } catch (e) { /* abaikan */ }
    sync(); document.dispatchEvent(new Event('theme:change'));
  });
  document.addEventListener('theme:change', sync); sync();
}

/* salin email dari modal kontak */
const ce = $('copyEmail');
if (ce) ce.addEventListener('click', async () => {
  const mail = 'bambangistijab30@gmail.com', old = ce.textContent;
  try { await navigator.clipboard.writeText(mail); } catch (e) {
    const ta = document.createElement('textarea'); ta.value = mail; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) { /* abaikan */ } ta.remove();
  }
  ce.textContent = 'Tersalin ✓'; setTimeout(() => { ce.textContent = old; }, 1800);
});

/* timeline: terbuka di layar lebar, tertutup di HP supaya tidak menumpuk */
const tlEl = $('timeline'); if (tlEl && matchMedia('(min-width:700px) and (min-height:640px)').matches) tlEl.open = true;

/* aksesibilitas: panel aktif ditandai untuk pembaca layar */
if (dotsBox) {
  const mark = () => dotsBox.querySelectorAll('button[data-p]').forEach(b => { if (b.classList.contains('on')) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  new MutationObserver(mark).observe(dotsBox, { attributes: true, subtree: true, attributeFilter: ['class'] }); mark();
}