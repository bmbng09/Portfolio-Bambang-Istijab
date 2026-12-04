/* ============================================================
   hero-fx.js — efek perpindahan panel di hero + perbaikan posisi judul panel 03
   Cara pasang: di index.html, TEPAT SEBELUM </body>, tambah:
     <script type="module" src="./hero-fx.js"></script>
   Efek:
   • semi-lingkaran : isi panel muncul/menghilang lewat lingkaran bertepi lembut yang membesar dari tepi (desktop)
   • mesin tik      : judul panel 02, 03, 04 diketik huruf per huruf
   • muncul bertahap: isi tiap panel masuk satu-satu (beda gaya per panel)
   Otomatis mati kalau perangkat memilih "kurangi gerakan".
   ============================================================ */
const LINGKARAN = false;   // false (default) = fade + geser halus, ringan di HP; true = efek lingkaran lama (mask radial, lebih berat)
const FEATHER = 0.07;     // kelembutan tepi lingkaran: 0 = tajam, 0.12 = sangat lembut

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover:none)').matches;   // HP/tablet: tanpa lingkaran (lebih ringan)

const CSS_FIX = `
/* judul "Karya pilihan" selalu di sisi kiri (tidak menutupi wajah) */
.panel.panel--work{align-items:stretch}
.panel--work>.hero__left{align-self:flex-start!important;align-items:flex-start!important;text-align:left!important;margin:0!important;width:auto!important}
@media(min-width:700px){.panel--work>.hero__left{max-width:min(28rem,38%)!important}}
.panel--work .works{width:100%}
/* teks panel 01 ikut diberi cahaya tipis di sekelilingnya supaya terbaca di atas foto */
.hero__h1,.hero__rating-text{text-shadow:0 0 .7rem rgba(255,255,255,.6),0 0 1.6rem rgba(255,255,255,.4)}
/* HP: foto menempati bagian atas saja (wajah tidak tertimpa teks), isi panel duduk di atas lembar abu terang */
@media(max-width:699px){
.hero{background:#dededf}
.hero__reveal{bottom:auto;height:60%;-webkit-mask-image:linear-gradient(#000 80%,transparent);mask-image:linear-gradient(#000 80%,transparent)}
.hero__reveal img{object-position:50% 0}
.hero__vignette{display:none}
.hero::after{content:'';position:absolute;left:0;right:0;top:18%;bottom:0;z-index:2;pointer-events:none;background:linear-gradient(to bottom,rgba(222,222,223,0),rgba(222,222,223,.92) 20%,rgba(222,222,223,.97))}
.panel,.panel.panel--work{justify-content:flex-end}
}
/* kartu kaca tanpa blur: blur di dalam panel yang di-mask membuat tampilan "loncat" saat peralihan, dan juga berat di HP */
.panel .glass,.panel .hero-card,.panel .work,.panel .chips span,.panel .chips a{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
.panel .glass,.panel .hero-card{background:rgba(255,255,255,.8)!important}
.panel .work{background:rgba(255,255,255,.82)!important}
.panel .chips span,.panel .chips a{background:rgba(255,255,255,.74)!important}
/* tema malam: kartu kaca gelap (menimpa paksaan putih di atas) */
[data-theme=dark] .panel .glass,[data-theme=dark] .panel .hero-card{background:rgba(22,25,32,.78)!important}
[data-theme=dark] .panel .work{background:rgba(22,25,32,.8)!important}
[data-theme=dark] .panel .chips span,[data-theme=dark] .panel .chips a{background:rgba(34,38,47,.82)!important}
[data-theme=dark] .hero__h1,[data-theme=dark] .hero__rating-text{text-shadow:0 0 .8rem rgba(0,0,0,.55)}
@media(max-width:699px){[data-theme=dark] .hero{background:#14161a}[data-theme=dark] .hero::after{background:linear-gradient(to bottom,rgba(20,22,26,0),rgba(20,22,26,.92) 20%,rgba(20,22,26,.97))}}
`;
const CSS_FX = `
.fx{opacity:0;transform:translateY(18px);transition:opacity .32s cubic-bezier(.22,1,.36,1),transform .4s cubic-bezier(.22,1,.36,1)}
.panel--work .fx{transform:translateY(22px) scale(.97)}
.panel--end .fx{transform:translateX(-14px)}
.fx-on .fx{opacity:1;transform:none}
.tw-ch{visibility:hidden}.tw-ch.on{visibility:visible}
.tw-last::after{content:'';display:inline-block;width:.07em;height:.82em;margin-left:.05em;background:currentColor;vertical-align:-.06em;animation:twb .7s steps(1) infinite}
@keyframes twb{50%{opacity:0}}
`;
const st = document.createElement('style'); st.textContent = CSS_FIX + (reduce ? '' : CSS_FX); document.head.appendChild(st);

const track = document.getElementById('track');
if (track && !reduce) {
  const circle = LINGKARAN && !touch;
  const SEL = '.hero__eyebrow,.panel__p,.hero__more,.hero__ctas,.stat,.chips>*,.work';
  const S = [...track.children].map((pn, i) => {
    const o = { pn, kids: [...pn.children], spans: [], els: [], on: false, typed: false, raf: 0, timer: 0 };
    if (i === 0) return o;   // panel 01 sudah punya animasi sendiri
    const h = pn.querySelector('.panel__h2');
    if (h) {   // pecah judul jadi huruf-huruf (tersembunyi dulu, diketik saat panel aktif)
      const text = h.textContent; h.setAttribute('aria-label', text); h.textContent = '';
      o.spans = [...text].map(ch => { const s = document.createElement('span'); s.className = 'tw-ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = ch; h.appendChild(s); return s; });
    }
    o.els = [...pn.querySelectorAll(SEL)]; o.els.forEach(el => el.classList.add('fx'));
    return o;
  });

  const turnOn = o => {
    o.on = true; o.pn.classList.add('fx-on');
    o.els.forEach((el, k) => { el.style.transitionDelay = Math.min(k * 30, 180) + 'ms'; });
    clearTimeout(o.timer);   // setelah selesai, lepas kelas efek supaya hover (mis. kartu karya) normal lagi
    o.timer = setTimeout(() => o.els.forEach(el => { el.classList.remove('fx'); el.style.transitionDelay = ''; }), 480 + Math.min(o.els.length * 30, 180));
  };
  const turnOff = o => {
    o.on = false; clearTimeout(o.timer); o.pn.classList.remove('fx-on');
    o.els.forEach(el => { el.classList.add('fx'); el.style.transitionDelay = '0ms'; });
  };
  const type = o => {
    o.typed = true; if (!o.spans.length) return;
    if (touch) { o.spans.forEach(s => s.classList.add('on')); return; }   // HP: judul langsung tampil, tanpa ketik
    cancelAnimationFrame(o.raf);
    const t0 = performance.now() + 30; let n = 0;
    const step = now => {
      const want = Math.min(o.spans.length, Math.floor((now - t0) / 14) + 1);
      while (n < want) { if (n) o.spans[n - 1].classList.remove('tw-last'); o.spans[n].classList.add('on', 'tw-last'); n++; }
      if (n < o.spans.length) o.raf = requestAnimationFrame(step);
      else setTimeout(() => o.spans[o.spans.length - 1].classList.remove('tw-last'), 900);
    };
    o.raf = requestAnimationFrame(step);
  };
  const resetType = o => { cancelAnimationFrame(o.raf); o.typed = false; o.spans.forEach(s => s.classList.remove('on', 'tw-last')); };

  const setMask = (pn, m) => {
    if (m) { pn.style.setProperty('-webkit-mask-image', m); pn.style.setProperty('mask-image', m); }
    else { pn.style.removeProperty('-webkit-mask-image'); pn.style.removeProperty('mask-image'); }
  };
  const update = () => {
    const w = track.clientWidth || 1, p = track.scrollLeft / w, hyp = Math.hypot(w, track.clientHeight || 1), F = hyp * FEATHER;
    S.forEach((o, i) => {
      const d = p - i, a = Math.abs(d);
      if (circle) {   // semi-lingkaran bertepi lembut, berpusat di tepi panel yang menghadap tengah layar
        if (a < .004) { setMask(o.pn, ''); o.pn.style.visibility = ''; }
        else if (a >= 1) { setMask(o.pn, ''); o.pn.style.visibility = 'hidden'; }   // panel yang jauh tidak digambar sama sekali
        else {
          const R = hyp * Math.pow(1 - a, 1.5) * 1.06;
          o.pn.style.visibility = '';
          setMask(o.pn, 'radial-gradient(circle at ' + (d > 0 ? '100%' : '0%') + ' 50%, #000 ' + Math.max(0, R - F).toFixed(1) + 'px, transparent ' + R.toFixed(1) + 'px)');
        }
      }
      if (!circle && !touch) {   // (desktop saja) fade + geser pelan: panel yang pergi memudar & sedikit tertinggal, yang datang muncul bertahap (hanya opacity/transform = ringan)
        if (a >= 1) { o.pn.style.visibility = 'hidden'; o.pn.style.opacity = '0'; o.kids.forEach(c => { c.style.transform = ''; }); }
        else if (a < .004) { o.pn.style.visibility = ''; o.pn.style.opacity = ''; o.kids.forEach(c => { c.style.transform = ''; }); }
        else { const k = 1 - a, op = Math.min(1, k * 1.7), tx = 'translate3d(' + (d * 12).toFixed(2) + '%,0,0)'; o.pn.style.visibility = ''; o.pn.style.opacity = op.toFixed(3); o.kids.forEach(c => { c.style.transform = tx; }); }
      }
      if (i === 0) return;
      if (a < .6 && !o.on) turnOn(o); else if (a > .9 && o.on) turnOff(o);
      if (a < .6 && !o.typed) type(o); else if (a > .95 && o.typed) resetType(o);
    });
  };
  let q = false;
  const schedule = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; update(); }); };
  track.addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);

  /* Geser desktop dikerjakan sendiri (bukan smooth-scroll bawaan browser) supaya posisi panel dan lingkaran
     diperbarui di frame yang sama -> tidak ada jeda/patah. Di HP tetap pakai geser asli (swipe). */
  if (!touch) {
    let g = null;
    const ease = k => 1 - Math.pow(1 - k, 3);
    const stop = () => { if (g) { cancelAnimationFrame(g.raf); g = null; track.style.scrollSnapType = ''; } };
    window.goPanel = i => {
      const w = track.clientWidth || 1; i = Math.max(0, Math.min(track.children.length - 1, i));
      const from = track.scrollLeft, to = i * w; if (Math.abs(to - from) < 1) return;
      stop(); track.style.scrollSnapType = 'none';
      const t0 = performance.now(), dur = 520 + Math.min(Math.abs(to - from) / w - 1, 2) * 80, me = {}; g = me;
      const step = now => {
        if (g !== me) return;   // animasi ini sudah digantikan/dihentikan
        const k = Math.min(1, (now - t0) / dur);
        track.scrollLeft = from + (to - from) * ease(k); update();
        if (k < 1) me.raf = requestAnimationFrame(step); else { track.scrollLeft = to; stop(); update(); }
      };
      me.raf = requestAnimationFrame(step);
    };
    track.addEventListener('pointerdown', stop);   // kalau pengunjung menyeret manual, hentikan animasi
  }
  update();
}