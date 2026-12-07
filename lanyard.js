/* ============================================================
   lanyard.js — mesin lanyard bersama (dipakai intro.js dan hero-lanyard.js)
   • fisika verlet 2D (tali 9 ruas + kartu), tanpa library, langkah 1/120 dtk + interpolasi = mulus di layar 60/90/120 Hz
   • tampilan: dua helai pita lebar warna dongker (tepi, kilau, jahitan, tulisan mengikuti lengkung) -> penjepit logam yang
     berputar bebas mengikuti tali -> cincin + kait yang mengikuti kartu
   • mode hemat otomatis: bila frame melambat (<±38 fps) tulisan di pita dimatikan & langkah fisika dikurangi
   API: const L = createLanyard({ params, cardHTML, ... })  ->  L.layer, L.card, L.wake(), L.pause(), L.show(), L.hide(),
        L.relayout(reset?), L.resetPose(sudut), L.destroy()
   ============================================================ */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const CARD = { W: 232, H: 372, N: 9 };
const { W: CW, H: CH, N } = CARD;
const G = 1900, RING = 13, CRH = 31;   // gravitasi (px/dtk²); jarak cincin dari tepi atas kartu & tinggi penjepit+swivel (px CSS pada skala 1)
let cssDone = false, uid = 0;

function injectCSS() {
  if (cssDone) return; cssDone = true;
  const st = document.createElement('style');
  st.textContent = `
.lan-layer{--lb:#1c3260;--le:#0d1a38;position:fixed;inset:0;z-index:125;pointer-events:none;opacity:0;transition:opacity .5s ease-out}
.lan-layer--intro,[data-theme=dark] .lan-layer{--lb:#29488a;--le:#152a52}
.lan-layer--hero{z-index:40;transition-duration:.45s}
.lan-layer.on{opacity:1}
.lan-layer:not(.on) .lan-card{pointer-events:none}
.lan-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.lan-edge{fill:none;stroke:var(--le);stroke-linejoin:round;stroke-linecap:butt}
.lan-band{fill:none;stroke:var(--lb);stroke-linejoin:round;stroke-linecap:butt}
.lan-sheen{fill:none;stroke:rgba(255,255,255,.1);stroke-linejoin:round;stroke-linecap:butt}
.lan-stitch{fill:none;stroke:rgba(255,255,255,.5);stroke-linecap:butt}
.lan-tp{fill:none;stroke:none}
.lan-txt{fill:rgba(255,255,255,.9);font-weight:700;letter-spacing:.14em;white-space:pre;font-family:inherit;pointer-events:none;text-rendering:optimizeSpeed}
.lan-card{position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;transform-origin:50% 0;will-change:transform;pointer-events:auto;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.lan-card::before{content:'';position:absolute;inset:-14px}
.lan-card.grab{cursor:grabbing}
.lan-hw{position:absolute;left:50%;bottom:calc(100% - 10px);width:20px;height:28px;margin-left:-10px;z-index:3;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}
.lan-cr{position:absolute;left:0;top:0;width:56px;height:31px;transform-origin:28px 31px;will-change:transform;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.38))}
.lan-in{position:absolute;inset:0;border-radius:18px;background:linear-gradient(160deg,#f8f5ef,#e9e4d9);box-shadow:0 20px 44px rgba(0,0,0,.38),inset 0 0 0 1px rgba(255,255,255,.65);overflow:hidden;color:#111;padding:20px 16px 14px}
.lan-in::before{content:'';position:absolute;left:50%;top:5px;width:20px;height:6px;margin-left:-10px;border-radius:3px;background:#2b2b2b;box-shadow:inset 0 1px 2px rgba(0,0,0,.65)}
.lan-top{display:flex;align-items:center;gap:6px;font-size:9.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:rgba(17,17,17,.55)}
.lan-top svg{flex-shrink:0}.lan-top em{margin-left:auto;font-style:normal}
.lan-photo{height:126px;margin-top:10px;border-radius:14px;background:#171717 url(foto3.png) -112px 2px/420px auto no-repeat;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.lan-name{margin-top:10px;font-size:21px;font-weight:700;letter-spacing:-.02em;line-height:1.05}
.lan-role{margin-top:4px;font-size:11.5px;color:rgba(17,17,17,.62);line-height:1.25}
.lan-meta{margin:8px 0 0;padding:0;list-style:none;font-size:10.5px;line-height:1.5;color:rgba(17,17,17,.78)}
.lan-meta b{color:#b15f2c;font-weight:700}
.lan-bar{height:16px;margin-top:10px;border-radius:2px;opacity:.7;background:repeating-linear-gradient(90deg,#111 0 2px,transparent 2px 4px,#111 4px 5px,transparent 5px 8px,#111 8px 11px,transparent 11px 12px)}
.lan-btn{position:absolute;left:16px;right:16px;bottom:14px;height:40px;border:0;border-radius:9999px;background:#111;color:#fff;font-weight:600;font-size:13px;line-height:1;font-family:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .25s}
.lan-btn:hover{background:#b15f2c}
`;
  document.head.appendChild(st);
}

function ensureDefs() {   // gradien logam dipakai bersama (satu kali per halaman)
  if (document.getElementById('lanDefs')) return;
  const d = document.createElement('div');
  d.innerHTML = '<svg id="lanDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="lanMH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#858585"/><stop offset=".35" stop-color="#fafafa"/><stop offset=".65" stop-color="#cdcdcd"/><stop offset="1" stop-color="#777"/></linearGradient><linearGradient id="lanMV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f6f6"/><stop offset="1" stop-color="#9c9c9c"/></linearGradient></defs></svg>';
  document.body.appendChild(d.firstChild);
}

/* isi kartu ID (bagian bawah diisi tombol oleh pemakai) */
export function cardInner(bottomHTML = '') {
  return '<div class="lan-top"><svg width="12" height="12" viewBox="0 0 48 48" fill="#cf8047"><path d="M24 2c2.2 13.8 7.9 19.6 22 22-14.1 2.4-19.8 8.2-22 22-2.2-13.8-7.9-19.6-22-22 14.1-2.4 19.8-8.2 22-22Z"/></svg>Portofolio<em>2026</em></div>' +
    '<div class="lan-photo" role="img" aria-label="Foto Bambang Istijab"></div>' +
    '<div class="lan-name">Bambang Istijab</div><div class="lan-role">Pengembang Web &amp; Desain Grafis</div>' +
    '<ul class="lan-meta"><li><b>S1</b> Informatika · Univ. Pertamina</li><li><b>IT &amp; Media</b> · SMP YUPPENTEK 1 Legok</li></ul>' +
    '<div class="lan-bar"></div>' + bottomHTML;
}

const TXT = 'BAMBANG ISTIJAB  •  PORTOFOLIO  •  '.repeat(2) + 'BAMBANG ISTIJAB  •  ';
const HOOK = '<svg class="lan-hw" viewBox="0 0 20 28" width="20" height="28" aria-hidden="true"><g transform="translate(-18 -24)"><circle cx="28" cy="29" r="4.2" fill="none" stroke="url(#lanMV)" stroke-width="2.2"/><path d="M28 33.4c-7 1.2-8.2 11-0.6 16.2.4.3.9.3 1.2 0C36.2 44.4 35 34.6 28 33.4Z" fill="none" stroke="url(#lanMV)" stroke-width="2.4" stroke-linejoin="round"/><path d="M24.4 37.6l1.8 1.4" stroke="#6a6a6a" stroke-width="1.2" stroke-linecap="round"/></g></svg>';
const CRIMP = '<svg class="lan-cr" viewBox="0 0 56 31" width="56" height="31" aria-hidden="true"><rect x="2" y="0.8" width="52" height="17" rx="3.5" fill="url(#lanMH)" stroke="#6b6b6b" stroke-width=".8"/><path d="M2.5 6.3h51M2.5 12.3h51" stroke="rgba(0,0,0,.2)" stroke-width=".8"/><rect x="24" y="17" width="8" height="10" rx="2" fill="url(#lanMV)" stroke="#767676" stroke-width=".7"/></svg>';

/* ------------------------------------------------------------
   o.params()      -> { mx,my (jangkar), lx,ly,rx,ry (renggang helai kiri/kanan di atas), S (skala kartu), seg (panjang ruas), D (=H*S/2), strapW }
   o.cardHTML      -> isi kartu (pakai cardInner)
   o.layerClass / o.id / o.mount / o.label
   o.stretch       -> faktor maks tali memanjang saat ditarik (default 1.3)
   o.noDrag        -> selector elemen di kartu yang tidak memulai seretan (tombol)
   o.canDrag()     -> boleh diseret sekarang?
   o.sleep         -> berhenti menghitung saat diam (hemat baterai)
   o.pauseOnGallery-> berhenti saat galeri terbuka
   o.onFrame(now,dt), o.onDragStart(), o.initialLean, o.damp, o.text
   ------------------------------------------------------------ */
export function createLanyard(o) {
  injectCSS(); ensureDefs();
  const id = ++uid, stretchMax = o.stretch || 1.3, damp60 = o.damp || .9945;
  const wantText = o.text !== false && !(navigator.deviceMemory && navigator.deviceMemory <= 2);
  const layer = document.createElement('div'); layer.className = 'lan-layer' + (o.layerClass ? ' ' + o.layerClass : ''); if (o.id) layer.id = o.id;
  const strand = k => `<g class="lan-strand"><path class="lan-edge"/><path class="lan-band"/><path class="lan-sheen"/><path class="lan-stitch"/><path class="lan-stitch"/><path class="lan-tp" id="lanTp${id}${k}"/><text class="lan-txt"><textPath href="#lanTp${id}${k}" startOffset="4%">${TXT}</textPath></text></g>`;
  layer.innerHTML = `<svg class="lan-svg" aria-hidden="true">${strand(0)}${strand(1)}</svg>${CRIMP}<div class="lan-card" role="group" aria-label="${o.label || 'Kartu ID Bambang Istijab'}">${HOOK}<div class="lan-in">${o.cardHTML || cardInner()}</div></div>`;
  (o.mount || document.body).appendChild(layer);
  const card = layer.querySelector('.lan-card'), crimp = layer.querySelector('.lan-cr');
  const strands = [...layer.querySelectorAll('.lan-strand')].map(g => ({ edge: g.querySelector('.lan-edge'), band: g.querySelector('.lan-band'), sheen: g.querySelector('.lan-sheen'), st1: g.querySelectorAll('.lan-stitch')[0], st2: g.querySelectorAll('.lan-stitch')[1], tp: g.querySelector('.lan-tp'), txt: g.querySelector('.lan-txt') }));

  /* ----- fisika ----- */
  const pts = Array.from({ length: N + 2 }, () => ({ x: 0, y: 0, px: 0, py: 0, ox: 0, oy: 0, w: 1 }));   // 0..N = tali (0 terkunci), N+1 = pusat kartu
  const clipP = pts[N], cc = pts[N + 1]; pts[0].w = 0; cc.w = .35;
  let cur = Object.assign({}, o.params()), dragging = null, lenK = 1, energy = 1, still = 0, running = false, destroyed = false;
  let lastT = 0, acc = 0, rafId = 0, alpha = 1, lastW = -1, lowFx = false, ema = 1 / 60, slow = 0, thC = 0, thR = 0, firstAngle = true;

  function resetPose(a = 0) {
    for (let i = 0; i <= N; i++) { const p = pts[i]; p.x = p.px = p.ox = cur.mx + Math.sin(a) * cur.seg * i; p.y = p.py = p.oy = cur.my + Math.cos(a) * cur.seg * i; }
    cc.x = cc.px = cc.ox = clipP.x + Math.sin(a) * cur.D; cc.y = cc.py = cc.oy = clipP.y + Math.cos(a) * cur.D; firstAngle = true; lenK = 1;
  }
  function satisfy(a, b, len) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, ws = a.w + b.w; if (!ws) return;
    const k = (d - len) / d; a.x += dx * k * a.w / ws; a.y += dy * k * a.w / ws; b.x -= dx * k * b.w / ws; b.y -= dy * k * b.w / ws;
  }
  function step(h) {
    for (const p of pts) { p.ox = p.x; p.oy = p.y; }
    pts[0].x = cur.mx; pts[0].y = cur.my; let e = 0; const dm = Math.pow(damp60 * (energy < .1 ? .972 : 1), h * 60);   // redaman berbasis waktu (sama di semua laju frame) + gesekan halus di ujung ayunan, supaya cepat tenang seperti tali sungguhan
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i]; if (dragging && p === cc) continue;
      const vx = (p.x - p.px) * dm, vy = (p.y - p.py) * dm; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G * h * h; e = Math.max(e, Math.abs(vx), Math.abs(vy));
    }
    if (dragging) { cc.px = cc.x; cc.py = cc.y; const k = 1 - Math.pow(1 - .3, h * 120); cc.x += (dragging.tx - cc.x) * k; cc.y += (dragging.ty - cc.y) * k; e = 1; }
    const tk = dragging ? stretchMax : 1; lenK += (tk - lenK) * (dragging ? .07 : .12) * h * 120;   // tali memanjang elastis saat ditarik, memantul balik saat dilepas
    const sg = cur.seg * lenK, it = lowFx ? 10 : 8;
    for (let n = 0; n < it; n++) { for (let i = 0; i < N; i++) satisfy(pts[i], pts[i + 1], sg); satisfy(clipP, cc, cur.D); }
    energy = e;
  }

  /* ----- gambar ----- */
  const f1 = v => v.toFixed(1);
  const ipx = p => p.ox + (p.x - p.ox) * alpha, ipy = p => p.oy + (p.y - p.oy) * alpha;   // interpolasi antar langkah fisika
  const smooth = c => {   // kurva Bezier kuadrat lewat titik tengah: mulus, bukan garis patah
    let d = 'M' + f1(c[0][0]) + ' ' + f1(c[0][1]);
    for (let i = 1; i < c.length - 1; i++) d += 'Q' + f1(c[i][0]) + ' ' + f1(c[i][1]) + ' ' + f1((c[i][0] + c[i + 1][0]) / 2) + ' ' + f1((c[i][1] + c[i + 1][1]) / 2);
    const l = c[c.length - 1]; return d + 'L' + f1(l[0]) + ' ' + f1(l[1]);
  };
  const offsetLine = (c, dist) => c.map((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [p[0] - ty / l * dist, p[1] + tx / l * dist]; });
  function styleStrap() {
    const w = cur.strapW + (lowFx ? .001 : 0); if (w === lastW) return; lastW = w;
    const showTxt = wantText && !lowFx && cur.strapW >= 9;
    strands.forEach(s => {
      s.edge.style.strokeWidth = (cur.strapW + 2.4).toFixed(2); s.band.style.strokeWidth = cur.strapW.toFixed(2); s.sheen.style.strokeWidth = (cur.strapW * .34).toFixed(2);
      s.st1.style.strokeWidth = s.st2.style.strokeWidth = Math.max(.8, cur.strapW * .05).toFixed(2); s.st1.style.strokeDasharray = s.st2.style.strokeDasharray = (cur.strapW * .13).toFixed(1) + ' ' + (cur.strapW * .19).toFixed(1);
      s.txt.style.fontSize = (cur.strapW * .4).toFixed(1) + 'px'; s.txt.setAttribute('dy', (cur.strapW * .14).toFixed(2)); s.txt.style.display = showTxt ? '' : 'none';
    });
  }
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  function render(dt) {
    styleStrap();
    const cx = ipx(clipP), cy = ipy(clipP), dx0 = ipx(cc) - cx, dy0 = ipy(cc) - cy, dl = Math.hypot(dx0, dy0) || 1, ux = dx0 / dl, uy = dy0 / dl, S = cur.S;
    const Rx = cx - ux * RING * S, Ry = cy - uy * RING * S;   // cincin: ikut kartu
    const qx = ipx(pts[N - 3]), qy = ipy(pts[N - 3]); let rx0 = Rx - qx, ry0 = Ry - qy; const rl = Math.hypot(rx0, ry0) || 1; rx0 /= rl; ry0 /= rl;   // arah tali dekat ujung
    const ex = Rx - rx0 * CRH * S, ey = Ry - ry0 * CRH * S;   // bibir atas penjepit: berputar bebas (swivel) mengikuti tali, hanya kait yang mengikuti kartu
    const base = []; for (let k = 0; k <= N - 4; k++) base.push([ipx(pts[k]), ipy(pts[k])]);
    base.push([ex, ey]);
    const m = base.length - 1, px = ry0, py = -rx0, hem = cur.strapW / 2, ed = Math.max(1.6, hem - 2.6 * Math.max(.5, S));
    strands.forEach((s, si) => {
      const sg = si ? 1 : -1, vx = si ? cur.rx : cur.lx, vy = si ? cur.ry : cur.ly;
      const c = base.map((p, j) => { const t = 1 - j / m; return [p[0] + vx * t + sg * px * hem * (1 - t), p[1] + vy * t + sg * py * hem * (1 - t)]; });   // dua helai: renggang di atas, berdampingan di penjepit
      const d = smooth(c); s.edge.setAttribute('d', d); s.band.setAttribute('d', d); s.sheen.setAttribute('d', d);
      s.st1.setAttribute('d', smooth(offsetLine(c, ed))); s.st2.setAttribute('d', smooth(offsetLine(c, -ed))); if (s.txt.style.display !== 'none') s.tp.setAttribute('d', smooth(c.slice().reverse()));
    });
    const thCt = Math.atan2(dy0, dx0) - Math.PI / 2, thRt = Math.atan2(ry0, rx0) - Math.PI / 2;
    if (firstAngle) { thC = thCt; thR = thRt; firstAngle = false; }
    else { const k = 1 - Math.exp(-(dt || 1 / 60) * 70); thC += angDiff(thCt, thC) * k; thR += angDiff(thRt, thR) * k; }   // sudut diperhalus ringan (meredam getar halus)
    crimp.style.transform = 'translate3d(' + (Rx - 28).toFixed(1) + 'px,' + (Ry - 31).toFixed(1) + 'px,0) rotate(' + thR.toFixed(4) + 'rad) scale(' + S.toFixed(4) + ')';
    card.style.transform = 'translate3d(' + (cx - CW / 2).toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + thC.toFixed(4) + 'rad) scale(' + S.toFixed(4) + ')';
  }

  /* ----- loop ----- */
  function frame(now) {
    rafId = 0; if (destroyed || !running) return;   // penjaga: frame basi setelah dijeda tidak boleh menjadwalkan ulang
    if (document.hidden || (o.pauseOnGallery && document.body.classList.contains('gl-on'))) { running = false; return; }
    const dt = Math.min((now - lastT) / 1000, .05); lastT = now;
    ema += (dt - ema) * .08; if (!lowFx && ema > .022) { if (++slow > 60) { lowFx = true; lastW = -1; } } else slow = 0;   // frame lambat -> mode hemat
    acc += dt; const h = lowFx ? 1 / 60 : 1 / 120; let n = 0; while (acc >= h && n < 8) { step(h); acc -= h; n++; } alpha = clamp(acc / h, 0, 1);
    render(dt);
    if (o.onFrame) o.onFrame(now, dt);
    if (o.sleep && energy < .04 && !dragging && Math.abs(lenK - 1) < .01) { if (++still > 60) { running = false; return; } } else still = 0;   // diam -> berhenti menghitung (hemat baterai)
    rafId = requestAnimationFrame(frame);
  }
  function wake() { if (running || destroyed) return; running = true; lastT = performance.now(); acc = 0; still = 0; rafId = requestAnimationFrame(frame); }
  function pause() { running = false; if (rafId) cancelAnimationFrame(rafId); rafId = 0; }

  /* ----- seret ----- */
  card.addEventListener('pointerdown', e => {
    if (destroyed || (o.canDrag && !o.canDrag()) || (o.noDrag && e.target.closest(o.noDrag))) return;
    try { card.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
    card.classList.add('grab'); dragging = { id: e.pointerId, ox: cc.x - e.clientX, oy: cc.y - e.clientY, tx: cc.x, ty: cc.y }; cc.w = 0; wake(); if (o.onDragStart) o.onDragStart();
  });
  card.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== dragging.id) return;
    let tx = e.clientX + dragging.ox, ty = e.clientY + dragging.oy; const dx = tx - cur.mx, dy = ty - cur.my, L = N * cur.seg * stretchMax + cur.D, d = Math.hypot(dx, dy);
    if (d > L) { tx = cur.mx + dx / d * L; ty = cur.my + dy / d * L; } dragging.tx = clamp(tx, 8, innerWidth - 8); dragging.ty = clamp(ty, 8, innerHeight - 8);
  });
  const drop = () => { if (!dragging) return; dragging = null; cc.w = .35; card.classList.remove('grab'); };
  card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', drop);

  const onVis = () => { if (!document.hidden) wake(); };
  document.addEventListener('visibilitychange', onVis); window.addEventListener('gallery:closed', wake);

  const api = {
    layer, card, pts, clipP, cc,
    get cur() { return cur; }, get lenK() { return lenK; }, get lowFx() { return lowFx; }, get energy() { return energy; }, get dragging() { return !!dragging; },
    wake, pause, drop, resetPose,
    relayout(reset) { cur = Object.assign({}, o.params()); lastW = -1; if (reset !== undefined && reset !== false) resetPose(typeof reset === 'number' ? reset : 0); wake(); },
    show(lean) { api.relayout(typeof lean === 'number' ? lean : 0); requestAnimationFrame(() => layer.classList.add('on')); },
    hide() { layer.classList.remove('on'); },
    destroy() { destroyed = true; pause(); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('gallery:closed', wake); layer.remove(); },
  };
  resetPose(o.initialLean || 0); render(0);
  return api;
}