/* ============================================================
   polish.js — sentuhan halus yang ringan (hanya transform/opacity, tanpa library):
   1) kursor cincin yang membesar & berlabel di atas elemen interaktif (hanya mouse; HP tidak kena)
   2) angka/teks statistik menghitung naik saat panel Tentang muncul
   3) tombol "tertarik" kursor (magnetic) + kartu karya miring tipis saat di-hover (hanya mouse)
   4) gambar kartu fade-in halus saat selesai dimuat
   5) pintasan keyboard desktop: G galeri · C kontak · T tema · ? bantuan
   6) judul tab berubah saat ditinggalkan
   Pasang SETELAH hero-extra.js:  <script type="module" src="./polish.js"></script>
   ============================================================ */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const E = 'cubic-bezier(.22,1,.36,1)';

const st = document.createElement('style');
st.textContent = `
.cur{position:fixed;left:0;top:0;z-index:200;pointer-events:none;opacity:0;transition:opacity .25s;will-change:transform}
.cur.on{opacity:1}
.cur__r{position:absolute;left:-15px;top:-15px;width:30px;height:30px;border-radius:50%;border:1.5px solid rgba(177,95,44,.9);transition:transform .3s ${E},background .3s,border-color .3s}
.cur.big .cur__r{transform:scale(1.7);background:rgba(177,95,44,.1)}
.cur.lbl .cur__r{transform:scale(2.2);background:rgba(177,95,44,.94);border-color:transparent}
.cur.dn .cur__r{transform:scale(.8)}.cur.big.dn .cur__r,.cur.lbl.dn .cur__r{transform:scale(1.4)}
.cur__t{position:absolute;left:-40px;top:-6px;width:80px;text-align:center;font:600 10px/12px 'Onest',system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#fff;opacity:0;transition:opacity .2s}
.cur.lbl .cur__t{opacity:1}
.pill{transition:transform .35s cubic-bezier(.2,.8,.2,1),translate .3s ease-out}
.works{perspective:1000px}.hero__right{perspective:1200px}
.work{transition-property:transform,box-shadow,rotate}.hero-card{transition:rotate .35s ease-out}
img.pf{opacity:0;transform:scale(1.04);filter:blur(10px);transition:opacity .5s ease-out,transform .8s ${E},filter .5s ease-out}
img.pf.in{opacity:1;transform:none;filter:none}
.kbd{position:fixed;left:max(1rem,env(safe-area-inset-left));bottom:1.25rem;z-index:40}
.kbd__btn{width:2rem;height:2rem;border-radius:9999px;border:1px solid rgba(230,229,226,.9);background:rgba(255,255,255,.7);color:rgba(17,17,17,.65);font:600 .8rem 'Onest',system-ui,sans-serif;cursor:pointer;display:grid;place-items:center;transition:background .25s,transform .25s}
.kbd__btn:hover{background:#fff;transform:translateY(-2px)}
.kbd__pop{position:absolute;left:0;bottom:2.6rem;width:15.5rem;padding:.9rem 1rem;border-radius:1rem;background:rgba(255,255,255,.94);border:1px solid rgba(230,229,226,.9);box-shadow:0 18px 40px -16px rgba(0,0,0,.35);font-size:.78rem;line-height:1.5;opacity:0;transform:translateY(8px);pointer-events:none;transition:opacity .25s,transform .35s ${E}}
.kbd.open .kbd__pop{opacity:1;transform:none;pointer-events:auto}
.kbd__pop h4{margin:0 0 .55rem;font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;color:rgba(17,17,17,.5);font-weight:600}
.kbd__pop dl{display:grid;grid-template-columns:auto 1fr;gap:.35rem .8rem;margin:0;align-items:center}
.kbd__pop dt{display:flex;gap:.25rem}
.kbd__pop kbd{font:600 .7rem 'Onest',system-ui,sans-serif;min-width:1.4rem;padding:.1rem .35rem;border-radius:.4rem;border:1px solid rgba(17,17,17,.18);background:rgba(17,17,17,.04);text-align:center}
.kbd__pop dd{margin:0;color:rgba(17,17,17,.75)}
[data-theme=dark] .kbd__btn{background:rgba(24,26,32,.7);border-color:rgba(255,255,255,.14);color:rgba(241,241,239,.85)}
[data-theme=dark] .kbd__pop{background:rgba(22,25,32,.95);border-color:rgba(255,255,255,.12);color:#f1f1ef}
[data-theme=dark] .kbd__pop h4{color:rgba(255,255,255,.5)}[data-theme=dark] .kbd__pop dd{color:rgba(241,241,239,.8)}
[data-theme=dark] .kbd__pop kbd{border-color:rgba(255,255,255,.2);background:rgba(255,255,255,.06)}
body.gl-on .kbd{display:none}
@media(max-height:560px){.kbd{display:none}}
`;
document.head.appendChild(st);

/* 1) kursor cincin (hanya mouse) */
if (fine && !reduce) {
  const cur = document.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<div class="cur__r"></div><div class="cur__t"></div>'; document.body.appendChild(cur);
  const txt = cur.querySelector('.cur__t');
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false, mode = '', label = '';
  const loop = () => { raf = 0; x += (tx - x) * .24; y += (ty - y) * .24; cur.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; if (Math.hypot(tx - x, ty - y) > .3) raf = requestAnimationFrame(loop); };
  const kind = t => {
    if (!t || !t.closest) return ['', ''];
    if (t.matches('canvas.drag')) return ['lbl', 'Geser'];
    if (t.matches('canvas.hov')) return ['lbl', 'Lihat'];
    if (t.closest('.lan-start')) return ['big', ''];
    if (t.closest('.lan-card')) return ['lbl', 'Tarik'];
    const d = t.closest('[data-cursor]'); if (d) return ['lbl', d.dataset.cursor];
    if (t.closest('.gl-m img')) return ['lbl', 'Zoom'];
    if (t.closest('a[download]')) return ['lbl', 'Unduh'];
    if (t.closest('.work,.hero-card__body,.gl-card')) return ['lbl', 'Lihat'];
    if (t.closest('a,button,summary,.social__item,.gl-chip,[role=button]')) return ['big', ''];
    return ['', ''];
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY; if (!shown) { x = tx; y = ty; shown = true; cur.classList.add('on'); }
    const [m, l] = kind(e.target);
    if (m !== mode) { cur.classList.remove('big', 'lbl'); if (m) cur.classList.add(m); mode = m; }
    if (l !== label) { txt.textContent = l; label = l; }
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') cur.classList.add('dn'); });
  addEventListener('pointerup', () => cur.classList.remove('dn'));
  document.documentElement.addEventListener('mouseleave', () => { cur.classList.remove('on'); shown = false; });
}

/* 2) statistik menghitung naik / teks tersusun saat panel Tentang muncul */
const track = $('track'), stats = [...document.querySelectorAll('.stat b')];
if (track && stats.length && !reduce) {
  const tween = (ms, fn) => { const t0 = performance.now(), step = now => { const u = clamp((now - t0) / ms, 0, 1); fn(1 - Math.pow(1 - u, 3), u); if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  const run = () => stats.forEach((b, i) => {
    const orig = b.dataset.v || (b.dataset.v = b.textContent.trim()), m = orig.match(/^(\D*)(\d+)(\D*)$/);
    if (m) tween(700 + i * 120, e => { b.textContent = m[1] + Math.round(+m[2] * e) + m[3]; });
    else tween(750 + i * 120, e => { const k = Math.floor(orig.length * e); b.textContent = orig.slice(0, k) + orig.slice(k).replace(/[^\s]/g, c => String.fromCharCode((c === c.toUpperCase() ? 65 : 97) + Math.floor(Math.random() * 26))); });
  });
  let ran = false;
  track.addEventListener('scroll', () => {
    const p = Math.abs(track.scrollLeft / (track.clientWidth || 1) - 1);
    if (p < .65) { if (!ran) { ran = true; run(); } } else if (p > 1) ran = false;
  }, { passive: true });
}

/* 3) tombol tertarik kursor + kartu karya miring tipis (hanya mouse) */
if (fine && !reduce) {
  let q = 0, ev = null, lastTilt = null;
  const frame = () => {
    q = 0; const e = ev; if (!e || document.body.classList.contains('gl-on')) return;
    document.querySelectorAll('.hero__track .pill').forEach(p => {
      const r = p.getBoundingClientRect(); if (!r.width) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), reach = Math.max(r.width, r.height) / 2 + 70, d = Math.hypot(dx, dy);
      if (d < reach) { const s = 1 - d / reach; p.style.translate = (dx * .22 * s).toFixed(1) + 'px ' + (dy * .3 * s).toFixed(1) + 'px'; p._m = 1; } else if (p._m) { p.style.translate = ''; p._m = 0; }
    });
    const c = e.target.closest && e.target.closest('.work,.hero-card');
    if (lastTilt && lastTilt !== c) { lastTilt.style.rotate = ''; lastTilt = null; }
    if (c) {
      const r = c.getBoundingClientRect(), nx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), ny = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1), a = Math.hypot(nx, ny) * 5;
      c.style.rotate = a > .1 ? (-ny).toFixed(3) + ' ' + nx.toFixed(3) + ' 0 ' + a.toFixed(2) + 'deg' : ''; lastTilt = c;
    }
  };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; ev = e; if (!q) q = requestAnimationFrame(frame); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { document.querySelectorAll('.hero__track .pill').forEach(p => { p.style.translate = ''; p._m = 0; }); if (lastTilt) { lastTilt.style.rotate = ''; lastTilt = null; } });
}

/* 4) gambar kartu fade-in halus saat selesai dimuat */
{
  const SEL = '.work__img img,.gl-card img';
  const prep = im => {
    if (im.dataset.pf) return; im.dataset.pf = '1'; if (im.complete && im.naturalWidth) return;
    im.classList.add('pf'); const done = () => im.classList.add('in'); im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true });
  };
  document.querySelectorAll(SEL).forEach(prep);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return; if (n.matches && n.matches(SEL)) prep(n); if (n.querySelectorAll) n.querySelectorAll(SEL).forEach(prep);
  }))).observe(document.body, { childList: true, subtree: true });
}

/* 5) pintasan keyboard desktop */
if (fine) {
  const box = document.createElement('div'); box.className = 'kbd';
  box.innerHTML = '<button class="kbd__btn" type="button" aria-label="Pintasan keyboard" aria-expanded="false" aria-controls="kbdPop">?</button>' +
    '<div class="kbd__pop" id="kbdPop" role="dialog" aria-label="Pintasan keyboard"><h4>Pintasan keyboard</h4><dl>' +
    '<dt><kbd>G</kbd></dt><dd>Buka galeri</dd><dt><kbd>C</kbd></dt><dd>Kontak</dd><dt><kbd>T</kbd></dt><dd>Ganti tema</dd>' +
    '<dt><kbd>←</kbd><kbd>→</kbd></dt><dd>Pindah panel</dd><dt><kbd>?</kbd></dt><dd>Buka/tutup bantuan</dd></dl></div>';
  document.body.appendChild(box);
  const btn = box.querySelector('.kbd__btn');
  const setOpen = on => { box.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on)); };
  btn.addEventListener('click', () => setOpen(!box.classList.contains('open')));
  document.addEventListener('click', e => { if (!box.contains(e.target)) setOpen(false); });
  const busy = () => document.body.classList.contains('gl-on') || document.querySelector('.nav-menu.open,.modal-backdrop.open') || $('pageLoader');
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    const k = e.key;
    if (k === 'Escape') { setOpen(false); return; }
    if (k === '?') { if (!$('pageLoader')) setOpen(!box.classList.contains('open')); return; }
    if ($('pageLoader')) return;
    if (k === 't' || k === 'T') { if (!document.body.classList.contains('gl-on')) { const b = $('themeBtn'); if (b) b.click(); } return; }
    if (busy()) return;
    if (k === 'g' || k === 'G') { if (window.openGalleri) window.openGalleri(); }
    else if (k === 'c' || k === 'C') { if (window.openModal) window.openModal(); }
  });
}

/* 6) judul tab berubah saat ditinggalkan */
{
  let base = '';
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (!base) { base = document.title; document.title = 'Balik lagi, ya ' + base; } }
    else if (base) { document.title = base; base = ''; }
  });
}