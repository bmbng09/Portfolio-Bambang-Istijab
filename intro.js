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
  AUTO_MS: 3500,
  STRAP_TEXT: !(navigator.deviceMemory && navigator.deviceMemory <= 2),   // tulisan di pita; otomatis mati di perangkat berRAM kecil. Set false untuk mematikan   // setelah siap, masuk otomatis kalau kartu tidak disentuh (0 = matikan, harus klik Mulai)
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
.lan-edge{fill:none;stroke:#8e4a20;stroke-linejoin:round;stroke-linecap:butt}
.lan-band{fill:none;stroke:#d98a50;stroke-linejoin:round;stroke-linecap:butt}
.lan-sheen{fill:none;stroke:rgba(255,255,255,.17);stroke-linejoin:round;stroke-linecap:butt}
.lan-stitch{fill:none;stroke:rgba(255,255,255,.5);stroke-linecap:butt}
.lan-tp{fill:none;stroke:none}
.lan-txt{fill:rgba(255,255,255,.9);font-weight:700;letter-spacing:.14em;white-space:pre;font-family:inherit;pointer-events:none}
.lan-card{position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;transform-origin:50% 0;will-change:transform;pointer-events:auto;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.lan-card.grab{cursor:grabbing}
.lan-hw{position:absolute;left:50%;bottom:calc(100% - 10px);width:20px;height:28px;margin-left:-10px;z-index:3;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}
.lan-cr{position:absolute;left:0;top:0;width:56px;height:31px;transform-origin:28px 31px;will-change:transform;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.38))}
.lan-in::before{content:'';position:absolute;left:50%;top:5px;width:20px;height:6px;margin-left:-10px;border-radius:3px;background:#2b2b2b;box-shadow:inset 0 1px 2px rgba(0,0,0,.65)}
.lan-in{position:absolute;inset:0;border-radius:18px;background:linear-gradient(160deg,#f8f5ef,#e9e4d9);box-shadow:0 20px 44px rgba(0,0,0,.38),inset 0 0 0 1px rgba(255,255,255,.65);overflow:hidden;color:#111;padding:20px 16px 14px}
.lan-top{display:flex;align-items:center;gap:6px;font-size:9.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:rgba(17,17,17,.55)}
.lan-top svg{flex-shrink:0}.lan-top em{margin-left:auto;font-style:normal}
.lan-photo{height:126px;margin-top:10px;border-radius:14px;background:#171717 url(gambarly.png) -112px 2px/420px auto no-repeat;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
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
  const TXT = Array(3).fill('BAMBANG ISTIJAB  •  PORTOFOLIO  •  ').join('') + 'BAMBANG ISTIJAB  •  ';
  const strand = k => `<g class="lan-strand"><path class="lan-edge"/><path class="lan-band"/><path class="lan-sheen"/><path class="lan-stitch"/><path class="lan-stitch"/><path class="lan-tp" id="lanTp${k}"/><text class="lan-txt"><textPath href="#lanTp${k}" startOffset="4%">${TXT}</textPath></text></g>`;
  layer.innerHTML = `<svg class="lan-svg" aria-hidden="true">${strand(0)}${strand(1)}</svg><svg class="lan-cr" viewBox="0 0 56 31" width="56" height="31" aria-hidden="true"><defs><linearGradient id="lanMH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#858585"/><stop offset=".35" stop-color="#fafafa"/><stop offset=".65" stop-color="#cdcdcd"/><stop offset="1" stop-color="#777"/></linearGradient><linearGradient id="lanMV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f6f6"/><stop offset="1" stop-color="#9c9c9c"/></linearGradient></defs><rect x="2" y="0.8" width="52" height="17" rx="3.5" fill="url(#lanMH)" stroke="#6b6b6b" stroke-width=".8"/><path d="M2.5 6.3h51M2.5 12.3h51" stroke="rgba(0,0,0,.2)" stroke-width=".8"/><rect x="24" y="17" width="8" height="10" rx="2" fill="url(#lanMV)" stroke="#767676" stroke-width=".7"/></svg>
<div class="lan-card" id="lanCard" role="group" aria-label="Kartu ID Bambang Istijab"><svg class="lan-hw" viewBox="0 0 20 28" width="20" height="28" aria-hidden="true"><g transform="translate(-18 -24)"><circle cx="28" cy="29" r="4.2" fill="none" stroke="url(#lanMV)" stroke-width="2.2"/><path d="M28 33.4c-7 1.2-8.2 11-0.6 16.2.4.3.9.3 1.2 0C36.2 44.4 35 34.6 28 33.4Z" fill="none" stroke="url(#lanMV)" stroke-width="2.4" stroke-linejoin="round"/><path d="M24.4 37.6l1.8 1.4" stroke="#6a6a6a" stroke-width="1.2" stroke-linecap="round"/></g></svg><div class="lan-in">
<div class="lan-top"><svg width="12" height="12" viewBox="0 0 48 48" fill="#cf8047"><path d="M24 2c2.2 13.8 7.9 19.6 22 22-14.1 2.4-19.8 8.2-22 22-2.2-13.8-7.9-19.6-22-22 14.1-2.4 19.8-8.2 22-22Z"/></svg>Portofolio<em>2026</em></div>
<div class="lan-photo" role="img" aria-label="Foto Bambang Istijab"></div>
<div class="lan-name">Bambang Istijab</div><div class="lan-role">Pengembang Web &amp; Desain Grafis</div>
<ul class="lan-meta"><li><b>S1</b> Informatika · Univ. Pertamina</li><li><b>IT &amp; Media</b> · SMP YUPPENTEK 1 Legok</li></ul>
<div class="lan-bar"></div>
<button class="lan-start" type="button"><span class="lan-fill"></span><span class="lan-label">Mulai sekarang</span><span class="lan-pct">0%</span></button>
</div></div>`;
  document.body.appendChild(layer);
  const card = $('lanCard'), crimp = layer.querySelector('.lan-cr'), btn = card.querySelector('.lan-start');
  const strands = [...layer.querySelectorAll('.lan-strand')].map(g => ({ edge: g.querySelector('.lan-edge'), band: g.querySelector('.lan-band'), sheen: g.querySelector('.lan-sheen'), st1: g.querySelectorAll('.lan-stitch')[0], st2: g.querySelectorAll('.lan-stitch')[1], tp: g.querySelector('.lan-tp'), txt: g.querySelector('.lan-txt') }));
  const btnFill = card.querySelector('.lan-fill'), lbl = card.querySelector('.lan-label'), pct = card.querySelector('.lan-pct');
  const fillEl = $('loaderFill'), counterEl = $('loaderCounter');

  /* ----------------------------- fisika ---------------------------- */
  // titik 0..N = tali (0 terkunci di jangkar), N+1 = pusat kartu
  const pts = Array.from({ length: N + 2 }, () => ({ x: 0, y: 0, px: 0, py: 0, w: 1 }));
  const clipP = pts[N], cc = pts[N + 1]; pts[0].w = 0; cc.w = .35;
  let cur = loaderParams(), state = 'loader', anim = null, dragging = null, touched = false, started = false;
  let lenK = 1, energy = 1, still = 0, running = false, lastT = 0, acc = 0, rafId = 0, lastW = -1, alpha = 1;
  const KEYS = ['mx', 'my', 'lx', 'ly', 'rx', 'ry', 'S', 'seg', 'D', 'strapW'];

  function loaderParams() {
    const vw = innerWidth, vh = innerHeight, wide = vw >= 900 && vw / vh >= 1.15;
    const S = clamp(Math.min(vh * (wide ? .56 : .44) / CH, vw * (wide ? .26 : .62) / CW), .45, 1.05);
    const rope = clamp(vh * (wide ? .2 : .17), 80, 190), sp = 40 * S;
    return { mx: wide ? vw * .72 : vw / 2, my: -18, lx: -sp, ly: 0, rx: sp, ry: 0, S, seg: rope / N, D: CH * S / 2, strapW: 26 * S };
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
    for (let i = 0; i <= N; i++) { const p = pts[i]; p.x = p.px = p.ox = cur.mx + Math.sin(a) * cur.seg * i; p.y = p.py = p.oy = cur.my + Math.cos(a) * cur.seg * i; }
    cc.x = cc.px = clipP.x + Math.sin(a) * cur.D; cc.y = cc.py = clipP.y + Math.cos(a) * cur.D; for (const p of pts) { p.ox = p.x; p.oy = p.y; }
  }
  function satisfy(a, b, len) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, ws = a.w + b.w; if (!ws) return;
    const k = (d - len) / d; a.x += dx * k * a.w / ws; a.y += dy * k * a.w / ws; b.x -= dx * k * b.w / ws; b.y -= dy * k * b.w / ws;
  }
  function stepPhys(dt) {
    for (const p of pts) { p.ox = p.x; p.oy = p.y; }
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
  /* ---- gambar lanyard: pita lebar bertekstur (tepi, kilau, jahitan, tulisan mengikuti lengkung) -> penjepit logam -> cincin -> kait ke kartu ---- */
  const RING = 13, CRH = 31;   // jarak cincin dari tepi atas kartu, dan tinggi penjepit + swivel (px CSS pada skala 1)
  const f1 = v => v.toFixed(1);
  const ipx = p => (p.ox === undefined ? p.x : p.ox + (p.x - p.ox) * alpha), ipy = p => (p.oy === undefined ? p.y : p.oy + (p.y - p.oy) * alpha);   // interpolasi antar langkah fisika = mulus di layar 90/120 Hz
  const smooth = c => {   // kurva Bezier kuadrat lewat titik tengah: mulus, bukan garis patah
    let d = 'M' + f1(c[0][0]) + ' ' + f1(c[0][1]);
    for (let i = 1; i < c.length - 1; i++) d += 'Q' + f1(c[i][0]) + ' ' + f1(c[i][1]) + ' ' + f1((c[i][0] + c[i + 1][0]) / 2) + ' ' + f1((c[i][1] + c[i + 1][1]) / 2);
    const l = c[c.length - 1]; return d + 'L' + f1(l[0]) + ' ' + f1(l[1]);
  };
  const offsetLine = (c, dist) => c.map((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [p[0] - ty / l * dist, p[1] + tx / l * dist]; });
  function styleStrap() {   // tebal garis & ukuran huruf mengikuti lebar pita (berubah hanya bila skala berubah)
    const w = cur.strapW; if (w === lastW) return; lastW = w;
    strands.forEach(s => {
      s.edge.style.strokeWidth = (w + 2.4).toFixed(2); s.band.style.strokeWidth = w.toFixed(2); s.sheen.style.strokeWidth = (w * .34).toFixed(2);
      s.st1.style.strokeWidth = s.st2.style.strokeWidth = Math.max(.8, w * .05).toFixed(2); s.st1.style.strokeDasharray = s.st2.style.strokeDasharray = (w * .13).toFixed(1) + ' ' + (w * .19).toFixed(1);
      s.txt.style.fontSize = (w * .4).toFixed(1) + 'px'; s.txt.setAttribute('dy', (w * .14).toFixed(2)); s.txt.style.display = (w < 9 || !CFG.STRAP_TEXT) ? 'none' : '';
    });
  }
  function render() {
    styleStrap();
    const cx = ipx(clipP), cy = ipy(clipP), dx0 = ipx(cc) - cx, dy0 = ipy(cc) - cy, dl = Math.hypot(dx0, dy0) || 1, ux = dx0 / dl, uy = dy0 / dl, S = cur.S;
    const Rx = cx - ux * RING * S, Ry = cy - uy * RING * S;   // cincin: ikut kartu
    const qx = ipx(pts[N - 3]), qy = ipy(pts[N - 3]); let rx0 = Rx - qx, ry0 = Ry - qy; const rl = Math.hypot(rx0, ry0) || 1; rx0 /= rl; ry0 /= rl;   // arah tali di dekat ujung
    const ex = Rx - rx0 * CRH * S, ey = Ry - ry0 * CRH * S;   // bibir atas penjepit: penjepit berputar bebas (swivel) mengikuti tali, hanya kait yang mengikuti kartu
    const base = []; for (let k = 0; k <= N - 4; k++) base.push([ipx(pts[k]), ipy(pts[k])]);
    base.push([ex, ey]);
    const m = base.length - 1, px = ry0, py = -rx0, hem = cur.strapW / 2, ed = Math.max(1.6, hem - 2.6 * Math.max(.5, S));
    strands.forEach((s, si) => {
      const sg = si ? 1 : -1, vx = si ? cur.rx : cur.lx, vy = si ? cur.ry : cur.ly;
      const c = base.map((p, j) => { const t = 1 - j / m; return [p[0] + vx * t + sg * px * hem * (1 - t), p[1] + vy * t + sg * py * hem * (1 - t)]; });   // dua helai: renggang di atas, berdampingan di penjepit
      const d = smooth(c); s.edge.setAttribute('d', d); s.band.setAttribute('d', d); s.sheen.setAttribute('d', d);
      s.st1.setAttribute('d', smooth(offsetLine(c, ed))); s.st2.setAttribute('d', smooth(offsetLine(c, -ed))); s.tp.setAttribute('d', smooth(c.slice().reverse()));
    });
    crimp.style.transform = 'translate3d(' + (Rx - 28).toFixed(1) + 'px,' + (Ry - 31).toFixed(1) + 'px,0) rotate(' + (Math.atan2(ry0, rx0) - Math.PI / 2).toFixed(4) + 'rad) scale(' + S.toFixed(4) + ')';
    const th = Math.atan2(dy0, dx0) - Math.PI / 2;
    card.style.transform = 'translate3d(' + (cx - CW / 2).toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + th.toFixed(4) + 'rad) scale(' + S.toFixed(4) + ')';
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
    alpha = state === 'going' ? 1 : clamp(acc * 60, 0, 1);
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