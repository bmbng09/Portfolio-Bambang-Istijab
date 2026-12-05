/* ============================================================
   intro.js — layar pembuka
   • loader transparan (hero sedikit kelihatan) dengan progres NYATA (font, foto hero, modul galeri, persiapan galeri)
   • lanyard dongker + kartu ID yang bisa ditarik/digoyang (mesin bersama: lanyard.js)
   • tombol "Mulai" ada di kartu: bisa langsung ditekan, atau ditunggu sampai siap (masuk otomatis kalau kartunya tidak disentuh)
   • setelah "Mulai": loader & lanyard memudar bersamaan lalu dibuang; hero muncul
   Pasang di index.html SETELAH icons.js dan SEBELUM hero-extra.js:  <script type="module" src="./intro.js"></script>
   ============================================================ */
import { createLanyard, cardInner, CARD } from './lanyard.js';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- pengaturan yang boleh diubah ---- */
const CFG = {
  MIN_MS: 2600,    // loader minimal tampil segini lama (ms)
  AUTO_MS: 3500,   // setelah siap, masuk otomatis kalau kartu tidak disentuh (0 = matikan, harus klik Mulai)
};

const loader = $('pageLoader');
if (!loader) { window.__introReady = true; window.dispatchEvent(new Event('intro:reveal')); }
else initIntro();

function initIntro() {
  window.__introReady = true;
  const { W: CW, H: CH, N } = CARD;

  /* ------------------------------ CSS ------------------------------ */
  const st = document.createElement('style');
  st.textContent = `
.loader{overflow:hidden}
.loader.out{opacity:0;pointer-events:none}
.loader__hint{font-size:.75rem;color:rgba(255,255,255,.42);margin-top:.15rem}
@media(min-width:900px) and (min-aspect-ratio:115/100){
 .loader{align-items:flex-start;padding-left:9vw;gap:2.25rem}
 .loader__center{align-items:flex-start}.loader__tagline{text-align:left}
 .loader__progress{width:min(24rem,36vw)}
}
@media(max-width:899px),(max-aspect-ratio:115/100){
 .loader{justify-content:flex-end;gap:1.1rem;padding-bottom:max(7dvh,2rem)}
 .loader__center{gap:.6rem}.loader__brand{font-size:1.4rem}.loader__hint{display:none}
}
.lan-start{position:absolute;left:16px;right:16px;bottom:14px;height:40px;border:0;border-radius:9999px;background:#111;color:#fff;font-weight:600;font-size:13px;line-height:1;font-family:inherit;overflow:hidden;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:opacity .3s}
.lan-start span{position:relative}
.lan-fill{position:absolute!important;left:0;top:0;bottom:0;width:0;background:#cf8047;transition:width .15s linear}
.lan-pct{font-variant-numeric:tabular-nums;opacity:.75;font-weight:500}
.lan-start.ready .lan-pct{display:none}
.lan-start.ready{animation:lanpulse 1.8s ease-in-out infinite}
@keyframes lanpulse{50%{box-shadow:0 0 0 6px rgba(207,128,71,.3)}}
.lan-card.going .lan-start{opacity:0;animation:none}
`;
  document.head.appendChild(st);

  /* ---------------------------- markup ----------------------------- */
  const hint = document.createElement('p'); hint.className = 'loader__hint'; hint.id = 'loaderHint';
  hint.textContent = 'Tarik kartunya, atau langsung tekan Mulai.';
  loader.querySelector('.loader__progress').appendChild(hint);
  const stateEl = loader.querySelector('.loader__meta span');

  function loaderParams() {
    const vw = innerWidth, vh = innerHeight, wide = vw >= 900 && vw / vh >= 1.15;
    const S = clamp(Math.min(vh * (wide ? .56 : .44) / CH, vw * (wide ? .26 : .62) / CW), .45, 1.05);
    const rope = clamp(vh * (wide ? .2 : .17), 80, 190), sp = 40 * S;
    return { mx: wide ? vw * .72 : vw / 2, my: -18, lx: -sp, ly: 0, rx: sp, ry: 0, S, seg: rope / N, D: CH * S / 2, strapW: 26 * S };
  }

  let state = 'loader', touched = false, started = false, ready = false, readyAt = 0, shown = 0, lastV = -1;
  const stages = [], t0 = performance.now();
  const L = createLanyard({
    id: 'lanLayer', layerClass: 'lan-layer--intro', params: loaderParams, stretch: 1.3, initialLean: .55, noDrag: '.lan-start',
    cardHTML: cardInner('<button class="lan-start" type="button"><span class="lan-fill"></span><span class="lan-label">Mulai sekarang</span><span class="lan-pct">0%</span></button>'),
    canDrag: () => state === 'loader', onDragStart: () => { touched = true; }, onFrame: now => { if (state === 'loader') updateProgress(now); },
  });
  const card = L.card, btn = card.querySelector('.lan-start'), btnFill = card.querySelector('.lan-fill'), lbl = card.querySelector('.lan-label'), pct = card.querySelector('.lan-pct');
  const fillEl = $('loaderFill'), counterEl = $('loaderCounter');

  /* --------------------- progres nyata ---------------------- */
  const imgReady = im => (!im ? Promise.resolve() : (im.complete && im.naturalWidth ? Promise.resolve() : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }))
    .then(() => (im.decode ? im.decode().catch(() => {}) : 0)));
  const stage = (w, p) => { const s = { w, d: 0 }; stages.push(s); Promise.resolve(p).catch(() => {}).then(() => { s.d = 1; }); return p; };
  const heroImg = imgReady($('heroBaseImg'));
  stage(1, document.fonts ? document.fonts.ready : null);
  stage(3, heroImg);
  stage(2, window.__loadGal ? window.__loadGal() : null);
  stage(2, heroImg.then(() => (window.__prepGallery ? window.__prepGallery() : null)));

  function updateProgress(now) {
    let sw = 0, sd = 0; stages.forEach(s => { sw += s.w; sd += s.w * s.d; });
    const tgt = now - t0 > 15000 ? 100 : sd / sw * 100, goal = Math.min(tgt, clamp((now - t0) / CFG.MIN_MS, 0, 1) * 100);
    shown += (goal - shown) * .12; if (goal - shown < .06) shown = goal;
    const v = Math.round(shown);
    if (v !== lastV) {
      lastV = v; fillEl.style.width = v + '%'; counterEl.textContent = String(v).padStart(3, '0'); btnFill.style.width = v + '%'; pct.textContent = v + '%';
      if (v >= 100 && !ready) { ready = true; readyAt = now; btn.classList.add('ready'); lbl.textContent = 'Mulai'; if (stateEl) stateEl.textContent = 'Siap'; }
    }
    if (ready && !started && (window.__deepLink ? now - readyAt > 400 : (!touched && CFG.AUTO_MS && now - readyAt > CFG.AUTO_MS))) go();
  }

  btn.addEventListener('click', () => go());

  /* ------------------- "Mulai": memudar lalu dibuang -------------------- */
  function go() {   // loader & lanyard memudar bersamaan, lalu hero muncul
    if (started) return; started = true; state = 'out'; L.drop();
    btn.disabled = true; lbl.textContent = 'Masuk…'; card.classList.add('going'); loader.classList.add('out');
    L.layer.style.pointerEvents = 'none'; L.layer.style.transition = 'opacity .6s ease-out'; L.hide();   // fisika tetap jalan selagi memudar, jadi kartu masih berayun
    setTimeout(() => window.dispatchEvent(new Event('intro:reveal')), reduce ? 0 : 350);
    setTimeout(finish, reduce ? 50 : 750);
  }
  function finish() { state = 'gone'; L.destroy(); loader.remove(); }

  addEventListener('resize', () => { if (state === 'loader') L.relayout(); });
  requestAnimationFrame(() => L.layer.classList.add('on'));
  L.wake();
}