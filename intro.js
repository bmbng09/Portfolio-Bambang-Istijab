/* ============================================================
   intro.js — layar pembuka
   • loader transparan (hero sedikit kelihatan) dengan progres NYATA (font, foto hero, modul galeri, persiapan galeri)
   • lanyard + kartu ID yang bisa ditarik/digoyang (fisika verlet 2D, ringan, tanpa library)
   • tombol "Mulai" ada di kartu: bisa langsung ditekan, atau ditunggu sampai siap (masuk otomatis kalau kartunya tidak disentuh)
   • setelah "Mulai", lanyard berpindah menggantung di nama (kiri atas) dan tetap bisa ditarik/dimainkan kapan saja
   Pasang di index.html SETELAH icons.js dan SEBELUM hero-extra.js:  <script type="module" src="./intro.js"></script>
   ============================================================ */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const eio = t => (1 - Math.cos(Math.PI * t)) / 2;   // sine: puncak kecepatan lebih rendah dari cubic, jadi lanyard tidak melecut
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover:none)').matches;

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
  const hero = document.querySelector('.hero'), track = $('track');
  const N = 9, CW = 232, CH = 372, G = 1900, ITER = 14;
  const DAMP = { loader: .9945, hung: .992 };   // redaman per fase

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
.lan-layer{position:fixed;inset:0;z-index:125;pointer-events:none;opacity:0;transition:opacity .5s ease-out}
.lan-layer.on{opacity:1}
.lan-layer.hung{z-index:60}   /* di atas header (50), di bawah menu/modal/galeri */
.lan-card::before{content:'';position:absolute;inset:-14px}   /* area sentuh lebih lebar */
.lan-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.lan-strap{fill:none;stroke:#c9733a;stroke-linejoin:round;stroke-linecap:butt}
.lan-stitch{fill:none;stroke:rgba(255,255,255,.5);stroke-width:1.2;stroke-dasharray:2.5 4.5}
.lan-card{position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;transform-origin:50% 0;will-change:transform;pointer-events:auto;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.lan-card.grab{cursor:grabbing}
.lan-clip{position:absolute;left:50%;top:-15px;width:32px;height:28px;margin-left:-16px;border-radius:7px 7px 3px 3px;background:linear-gradient(#f0f0f0,#9d9d9d);box-shadow:0 2px 5px rgba(0,0,0,.4);z-index:3}
.lan-clip::after{content:'';position:absolute;left:50%;top:9px;width:13px;height:5px;margin-left:-6.5px;border-radius:3px;background:#3a3a3a}
.lan-in{position:absolute;inset:0;border-radius:18px;background:linear-gradient(160deg,#f8f5ef,#e9e4d9);box-shadow:0 20px 44px rgba(0,0,0,.38),inset 0 0 0 1px rgba(255,255,255,.65);overflow:hidden;color:#111;padding:20px 16px 14px}
.lan-top{display:flex;align-items:center;gap:6px;font-size:9.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:rgba(17,17,17,.55)}
.lan-top svg{flex-shrink:0}.lan-top em{margin-left:auto;font-style:normal}
.lan-photo{height:126px;margin-top:10px;border-radius:14px;background:#171717 url(foto4-4.png) -112px 2px/420px auto no-repeat;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.lan-name{margin-top:10px;font-size:21px;font-weight:700;letter-spacing:-.02em;line-height:1.05}
.lan-role{margin-top:4px;font-size:11.5px;color:rgba(17,17,17,.62);line-height:1.25}
.lan-meta{margin:8px 0 0;padding:0;list-style:none;font-size:10.5px;line-height:1.5;color:rgba(17,17,17,.78)}
.lan-meta b{color:#b15f2c;font-weight:700}
.lan-bar{height:16px;margin-top:10px;border-radius:2px;opacity:.7;background:repeating-linear-gradient(90deg,#111 0 2px,transparent 2px 4px,#111 4px 5px,transparent 5px 8px,#111 8px 11px,transparent 11px 12px)}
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

  const layer = document.createElement('div'); layer.className = 'lan-layer'; layer.id = 'lanLayer';
  layer.innerHTML = `<svg class="lan-svg" aria-hidden="true"><path class="lan-strap"/><path class="lan-stitch"/><path class="lan-strap"/><path class="lan-stitch"/></svg>
<div class="lan-card" id="lanCard" role="group" aria-label="Kartu ID Bambang Istijab"><div class="lan-clip"></div><div class="lan-in">
<div class="lan-top"><svg width="12" height="12" viewBox="0 0 48 48" fill="#cf8047"><path d="M24 2c2.2 13.8 7.9 19.6 22 22-14.1 2.4-19.8 8.2-22 22-2.2-13.8-7.9-19.6-22-22 14.1-2.4 19.8-8.2 22-22Z"/></svg>Portofolio<em>2026</em></div>
<div class="lan-photo" role="img" aria-label="Foto Bambang Istijab"></div>
<div class="lan-name">Bambang Istijab</div><div class="lan-role">Pengembang Web &amp; Desain Grafis</div>
<ul class="lan-meta"><li><b>S1</b> Ilmu Komputer · Univ. Pertamina</li><li><b>IT &amp; Media</b> · SMP YUPPENTEK 1 Legok</li></ul>
<div class="lan-bar"></div>
<button class="lan-start" type="button"><span class="lan-fill"></span><span class="lan-label">Mulai sekarang</span><span class="lan-pct">0%</span></button>
</div></div>`;
  document.body.appendChild(layer);
  const paths = layer.querySelectorAll('svg path'), card = $('lanCard'), btn = card.querySelector('.lan-start');
  const btnFill = card.querySelector('.lan-fill'), lbl = card.querySelector('.lan-label'), pct = card.querySelector('.lan-pct');
  const fillEl = $('loaderFill'), counterEl = $('loaderCounter');

  /* ----------------------------- fisika ---------------------------- */
  // titik 0..N = tali (0 terkunci di jangkar), N+1 = pusat kartu
  const pts = Array.from({ length: N + 2 }, () => ({ x: 0, y: 0, px: 0, py: 0, w: 1 }));
  const clipP = pts[N], cc = pts[N + 1]; pts[0].w = 0; cc.w = .35;
  let cur = loaderParams(), state = 'loader', anim = null, dragging = null, touched = false, started = false;
  let lenK = 1, energy = 1, still = 0, running = false, lastT = 0, acc = 0, rafId = 0, lastW = -1;
  const KEYS = ['mx', 'my', 'lx', 'ly', 'rx', 'ry', 'S', 'seg', 'D', 'strapW'];

  function loaderParams() {
    const vw = innerWidth, vh = innerHeight, wide = vw >= 900 && vw / vh >= 1.15;
    const S = clamp(Math.min(vh * (wide ? .56 : .44) / CH, vw * (wide ? .26 : .62) / CW), .45, 1.05);
    const rope = clamp(vh * (wide ? .2 : .17), 80, 190), sp = 34 * S;
    return { mx: wide ? vw * .72 : vw / 2, my: -18, lx: -sp, ly: 0, rx: sp, ry: 0, S, seg: rope / N, D: CH * S / 2, strapW: 22 * S };
  }
  function restRect(el, par) {   // posisi elemen saat diam (tanpa translate animasi masuk)
    const r = el.getBoundingClientRect(); let tx = 0, ty = 0;
    try { const tr = getComputedStyle(par || el).transform; if (tr && tr !== 'none') { const m = new DOMMatrix(tr); tx = m.m41; ty = m.m42; } } catch (err) { /* abaikan */ }
    return { left: r.left - tx, right: r.right - tx, top: r.top - ty, bottom: r.bottom - ty };
  }
  function hungParams() {   // menggantung dari nama di kiri atas; ukuran kartu menyesuaikan sisa ruang di atas teks hero
    const br = document.querySelector('.header__brand'), hd = document.querySelector('.header'), eb = $('heroEyebrow');
    const r = br ? restRect(br, hd) : { left: 24, right: 220, bottom: 66 };
    const mx = (r.left + r.right) / 2, my = r.bottom - 8, limit = (eb ? restRect(eb).top : innerHeight * .3) - 10;
    const avail = Math.max(120, limit - my), rope = clamp(avail * .28, 26, 52), S = clamp((avail - rope) / CH, .22, touch ? .42 : .36);
    return { mx, my, lx: -12, ly: -3, rx: 12, ry: -3, S, seg: rope / N, D: CH * S / 2, strapW: Math.max(5, 22 * S) };
  }
  function resetPose(a = .55) {   // gantung (default agak miring supaya langsung berayun saat muncul)
    for (let i = 0; i <= N; i++) { const p = pts[i]; p.x = p.px = cur.mx + Math.sin(a) * cur.seg * i; p.y = p.py = cur.my + Math.cos(a) * cur.seg * i; }
    cc.x = cc.px = clipP.x + Math.sin(a) * cur.D; cc.y = cc.py = clipP.y + Math.cos(a) * cur.D;
  }
  function satisfy(a, b, len) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, ws = a.w + b.w; if (!ws) return;
    const k = (d - len) / d; a.x += dx * k * a.w / ws; a.y += dy * k * a.w / ws; b.x -= dx * k * b.w / ws; b.y -= dy * k * b.w / ws;
  }
  function stepPhys(dt) {
    pts[0].x = cur.mx; pts[0].y = cur.my; let e = 0; const dm = DAMP[state] || DAMP.loader;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i]; if (dragging && p === cc) continue;
      const vx = (p.x - p.px) * dm, vy = (p.y - p.py) * dm; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G * dt * dt;
      e = Math.max(e, Math.abs(vx), Math.abs(vy));
    }
    if (dragging) { cc.px = cc.x; cc.py = cc.y; cc.x += (dragging.tx - cc.x) * .6; cc.y += (dragging.ty - cc.y) * .6; e = 1; }
    const tk = dragging ? (state === 'hung' ? 4 : 1.3) : 1; lenK += (tk - lenK) * (dragging ? .12 : .2); const sg = cur.seg * lenK;   // tali memanjang elastis saat ditarik, memantul balik saat dilepas
    for (let it = 0; it < ITER; it++) { for (let i = 0; i < N; i++) satisfy(pts[i], pts[i + 1], sg); satisfy(clipP, cc, cur.D); }
    energy = e;
  }
  function goingPose() {   // saat dipakai: tali & kartu mengikuti jalur halus (miring sedikit searah gerak), bukan fisika bebas -> tidak melecut
    const s = clamp(anim.u / .3, 0, 1), b = s * s * (3 - 2 * s), a = anim.lean, sx = Math.sin(a), cy = Math.cos(a);
    for (let i = 0; i <= N; i++) {
      const p = pts[i]; p.x = cur.mx + lerp(anim.rel[i][0], sx * i, b) * cur.seg; p.y = cur.my + lerp(anim.rel[i][1], cy * i, b) * cur.seg; p.px = p.x; p.py = p.y;
    }
    cc.x = clipP.x + lerp(anim.relC[0], sx, b) * cur.D; cc.y = clipP.y + lerp(anim.relC[1], cy, b) * cur.D; cc.px = cc.x; cc.py = cc.y;
  }
  function render() {
    if (cur.strapW !== lastW) { lastW = cur.strapW; paths[0].style.strokeWidth = paths[2].style.strokeWidth = cur.strapW.toFixed(2); }
    let a = '', b = '';
    for (let k = 0; k <= N; k++) {
      const t = 1 - k / N, p = pts[k], c = k ? 'L' : 'M';
      a += c + (p.x + cur.lx * t).toFixed(1) + ' ' + (p.y + cur.ly * t).toFixed(1); b += c + (p.x + cur.rx * t).toFixed(1) + ' ' + (p.y + cur.ry * t).toFixed(1);
    }
    paths[0].setAttribute('d', a); paths[1].setAttribute('d', a); paths[2].setAttribute('d', b); paths[3].setAttribute('d', b);
    const th = Math.atan2(cc.y - clipP.y, cc.x - clipP.x) - Math.PI / 2;
    card.style.transform = 'translate3d(' + (clipP.x - CW / 2).toFixed(1) + 'px,' + clipP.y.toFixed(1) + 'px,0) rotate(' + th.toFixed(4) + 'rad) scale(' + cur.S.toFixed(4) + ')';
  }

  /* --------------------- progres nyata + loop ---------------------- */
  const stages = [], t0 = performance.now();
  const imgReady = im => (!im ? Promise.resolve() : (im.complete && im.naturalWidth ? Promise.resolve() : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }))
    .then(() => (im.decode ? im.decode().catch(() => {}) : 0)));
  const stage = (w, p) => { const s = { w, d: 0 }; stages.push(s); Promise.resolve(p).catch(() => {}).then(() => { s.d = 1; }); return p; };
  const heroImg = imgReady($('heroBaseImg'));
  stage(1, document.fonts ? document.fonts.ready : null);
  stage(3, heroImg);
  stage(2, window.__loadGal ? window.__loadGal() : null);
  stage(2, heroImg.then(() => (window.__prepGallery ? window.__prepGallery() : null)));

  let shown = 0, lastV = -1, ready = false, readyAt = 0;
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
  function frame(now) {
    rafId = 0;
    if (document.hidden || (state === 'hung' && document.body.classList.contains('gl-on'))) { running = false; return; }
    const dt = Math.min((now - lastT) / 1000, .05); lastT = now; acc += dt;
    if (anim) {
      const u = clamp((now - anim.t0) / anim.dur, 0, 1), e = eio(u), pm = cur.mx;
      KEYS.forEach(k => { cur[k] = lerp(anim.from[k], anim.to[k], e); });
      anim.u = u; anim.lean += (clamp(-(cur.mx - pm) / Math.max(dt, 1 / 120) * .00055, -.4, .4) - anim.lean) * .2;
      if (u >= 1) { anim = null; resetPose(0); finishWear(); } else goingPose();
    }
    if (state !== 'going') { let n = 0; while (acc >= 1 / 60 && n < 4) { stepPhys(1 / 60); acc -= 1 / 60; n++; } } else acc = 0;
    render();
    if (state === 'loader') updateProgress(now);
    if (state === 'hung' && energy < .02 && !dragging && Math.abs(lenK - 1) < .01) { if (++still > 90) { running = false; return; } } else still = 0;
    rafId = requestAnimationFrame(frame);
  }
  function wake() { if (running || state === 'gone') return; running = true; lastT = performance.now(); acc = 0; still = 0; rafId = requestAnimationFrame(frame); }

  /* ---------------------------- interaksi -------------------------- */
  card.addEventListener('pointerdown', e => {
    if (state === 'going' || state === 'out' || e.target.closest('.lan-start')) return;
    touched = true; try { card.setPointerCapture(e.pointerId); } catch (err) {}
    card.classList.add('grab'); dragging = { id: e.pointerId, ox: cc.x - e.clientX, oy: cc.y - e.clientY, tx: cc.x, ty: cc.y }; cc.w = 0; wake();
  });
  card.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== dragging.id) return;
    let tx = e.clientX + dragging.ox, ty = e.clientY + dragging.oy; const dx = tx - cur.mx, dy = ty - cur.my, L = N * cur.seg * (state === 'hung' ? 4 : 1.3) + cur.D, d = Math.hypot(dx, dy);
    if (d > L) { tx = cur.mx + dx / d * L; ty = cur.my + dy / d * L; } dragging.tx = clamp(tx, 8, innerWidth - 8); dragging.ty = clamp(ty, 8, innerHeight - 8);
  });
  const drop = () => { if (!dragging) return; dragging = null; cc.w = .35; card.classList.remove('grab'); };
  card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', drop);
  btn.addEventListener('click', () => go());

  /* ------------------- "Mulai": lanyard dipakai -------------------- */
  function go() {   // Mulai: loader & lanyard memudar bersamaan, lalu hero muncul (lanyard dibuang)
    if (started) return; started = true; state = 'out'; drop();
    btn.disabled = true; lbl.textContent = 'Masuk…'; card.classList.add('going'); loader.classList.add('out');
    layer.style.pointerEvents = 'none'; layer.style.transition = 'opacity .6s ease-out'; layer.classList.remove('on');   // fisika tetap jalan selagi memudar, jadi kartu masih berayun
    setTimeout(() => window.dispatchEvent(new Event('intro:reveal')), reduce ? 0 : 350);
    setTimeout(finish, reduce ? 50 : 750);
  }
  function finish() { state = 'gone'; running = false; if (rafId) cancelAnimationFrame(rafId); layer.remove(); loader.remove(); }
  addEventListener('resize', () => { if (anim || state === 'gone') return; if (state === 'loader') Object.assign(cur, loaderParams()); else if (state === 'hung') { Object.assign(cur, hungParams()); resetPose(0); } wake(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  window.addEventListener('gallery:closed', wake);

  resetPose(); render(); wake();
  requestAnimationFrame(() => layer.classList.add('on'));
}