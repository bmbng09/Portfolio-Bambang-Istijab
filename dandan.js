/* ============================================================
   dandan.js — panel ke-5 di hero: "Dandanin saya" (pasang aksesoris di foto)

   CARA PASANG (index.html, tepat sebelum </body>, URUTANNYA PENTING):
     <script type="module" src="./icons.js"></script>
     <script type="module" src="./dandan.js"></script>
     <script type="module" src="./hero-fx.js"></script>

   CARA BIKIN ASESORISNYA:
   • Tiap aksesoris = 1 file PNG transparan, UKURAN KANVAS SAMA PERSIS dengan foto hero (foto3.png).
     Gambar aksesorisnya di posisi yang pas di atas foto, sisanya transparan. Ekspor sebagai PNG.
   • Taruh semua file di folder  aksesoris/  (sejajar dengan index.html).
   • Daftar di bawah boleh diisi lebih banyak dari file yang ada: file yang tidak ketemu otomatis
     disembunyikan, kategori yang kosong ikut disembunyikan, dan kalau tidak ada satu pun file
     panel ke-5 tidak ditampilkan sama sekali.
   • Ubah nama tombolnya (kolom pertama) sesuai gaya aksesorisnya.
   ============================================================ */
const FOLDER = 'aksesoris/';
const TAMPIL_WALAU_KOSONG = false;   // true = panel tetap muncul (dengan pesan) walau belum ada file, berguna saat menyusun

/* [nama tombol, nama file].  z = urutan tumpukan (besar = di atas) */
const AKSESORIS = [
  { k: 'baju',     label: 'Baju / Jaket', z: 10, opsi: [['Model 1', 'baju-1.png'], ['Model 2', 'baju-2.png'], ['Model 3', 'baju-3.png'], ['Model 4', 'baju-4.png']] },
  { k: 'dasi',     label: 'Dasi',         z: 15, opsi: [['Model 1', 'dasi-1.png'], ['Model 2', 'dasi-2.png'], ['Model 3', 'dasi-3.png']] },
  { k: 'kalung',   label: 'Kalung',       z: 20, opsi: [['Model 1', 'kalung-1.png'], ['Model 2', 'kalung-2.png'], ['Model 3', 'kalung-3.png']] },
  { k: 'kacamata', label: 'Kacamata',     z: 30, opsi: [['Model 1', 'kacamata-1.png'], ['Model 2', 'kacamata-2.png'], ['Model 3', 'kacamata-3.png'], ['Model 4', 'kacamata-4.png']] },
  { k: 'topi',     label: 'Topi',         z: 40, opsi: [['Model 1', 'topi-1.png'], ['Model 2', 'topi-2.png'], ['Model 3', 'topi-3.png']] }
];

const hero = document.getElementById('home'), track = document.getElementById('track'), reveal = document.getElementById('liquidReveal'), arrR = document.getElementById('arrR');
if (hero && track && reveal) init();

function init() {
  const cats = AKSESORIS.map(c => ({ k: c.k, label: c.label, z: c.z, opsi: c.opsi.map(([n, f]) => ({ n, src: FOLDER + f, ok: true })) }));

  const st = document.createElement('style');
  st.textContent = `
.acc-wrap{position:absolute;inset:0;pointer-events:none;opacity:0}
.hero__reveal img.acc-layer{opacity:0;transition:opacity .35s}
.hero__reveal img.acc-layer.on.ld{opacity:1}
.dd-groups{display:flex;flex-direction:column;gap:.55rem}
.dd-g{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .5rem}
.dd-l{width:6.4rem;flex-shrink:0;font-size:.68rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:rgba(17,17,17,.75)}
.dd-o,.dd-act{display:flex;flex-wrap:wrap;gap:.35rem}
.dd-act{margin-top:.15rem}
.dd-b{border:1px solid rgba(230,229,226,.95);background:rgba(255,255,255,.82);border-radius:9999px;padding:.35rem .8rem;font-size:.75rem;font-weight:500;color:#1b1b1b;transition:background .25s,color .25s,transform .25s}
.dd-b:hover{background:#fff;transform:translateY(-1px)}
.dd-b.on,.dd-b.p{background:#0a0a0a;color:#fff;border-color:#0a0a0a}
.dd-note{font-size:.8rem;color:rgba(17,17,17,.7)}
@media(min-width:1024px),(min-width:700px) and (orientation:landscape){.panel--dandan .hero__left{grid-column:1/span 5}}
@media(max-width:699px){.dd-l{width:100%}.hero[data-p="4"]::after{top:42%}}
.hero.has-dd[data-p="3"] .arr--r{opacity:1!important;pointer-events:auto!important}
.hero.has-dd[data-p="4"] .arr--r{opacity:.25!important;pointer-events:none!important}
`;
  document.head.appendChild(st);

  /* panel ke-5 */
  const pn = document.createElement('section'); pn.className = 'panel panel--dandan'; pn.setAttribute('aria-label', 'Dandanin saya');
  pn.innerHTML = '<div class="hero__left"><div class="hero__eyebrow"><span class="dot"></span>Dandanin saya</div>'
    + '<h2 class="panel__h2" style="max-width:13ch">Mau gaya apa hari ini?</h2>'
    + '<p class="panel__p">Pilih aksesoris, dan foto saya langsung berubah. Hasilnya bisa disimpan.</p>'
    + '<div class="dd-groups"></div>'
    + '<div class="dd-act"><button class="dd-b" data-a="acak">Acak</button><button class="dd-b" data-a="reset">Reset</button><button class="dd-b p" data-a="unduh">Unduh foto</button></div></div>';
  track.appendChild(pn); hero.classList.add('has-dd');
  const groups = pn.querySelector('.dd-groups');
  groups.innerHTML = cats.map(c => '<div class="dd-g" data-k="' + c.k + '"><span class="dd-l">' + c.label + '</span><div class="dd-o"><button class="dd-b on" data-k="' + c.k + '" data-i="-1">Tanpa</button>'
    + c.opsi.map((o, i) => '<button class="dd-b" data-k="' + c.k + '" data-i="' + i + '">' + o.n + '</button>').join('') + '</div></div>').join('');

  /* titik navigasi "05 Gaya" */
  const dot = document.createElement('button'); dot.dataset.p = '4'; dot.innerHTML = '05<span>&nbsp;Gaya</span>';
  if (arrR) arrR.insertAdjacentElement('beforebegin', dot); else document.getElementById('heroDots')?.appendChild(dot);
  dot.addEventListener('click', () => window.goPanel && window.goPanel(4));

  /* lapisan aksesoris di atas foto (di dalam wadah foto yang sama, jadi posisinya selalu ikut potongan foto) */
  const wrap = document.createElement('div'); wrap.className = 'acc-wrap'; reveal.appendChild(wrap);
  const sel = {}, L = {};
  cats.forEach(c => { sel[c.k] = -1; });
  const layer = (c, i) => {
    const id = c.k + i;
    if (!L[id]) { const im = new Image(); im.className = 'acc-layer'; im.alt = ''; im.decoding = 'async'; im.style.zIndex = c.z; im.onload = () => im.classList.add('ld'); im.src = c.opsi[i].src; wrap.appendChild(im); L[id] = im; }
    return L[id];
  };
  const apply = () => {
    cats.forEach(c => {
      c.opsi.forEach((o, i) => { if (L[c.k + i] || sel[c.k] === i) layer(c, i).classList.toggle('on', sel[c.k] === i); });
      groups.querySelectorAll('.dd-b[data-k="' + c.k + '"]').forEach(b => { b.classList.toggle('on', +b.dataset.i === sel[c.k]); b.setAttribute('aria-pressed', +b.dataset.i === sel[c.k]); });
    });
  };
  groups.addEventListener('click', e => { const b = e.target.closest('.dd-b'); if (!b) return; sel[b.dataset.k] = +b.dataset.i; apply(); });
  groups.addEventListener('pointerover', e => { const b = e.target.closest('.dd-b'); if (b && +b.dataset.i >= 0) { const c = cats.find(x => x.k === b.dataset.k); layer(c, +b.dataset.i); } });   // muat lebih dulu saat disorot

  pn.querySelector('.dd-act').addEventListener('click', e => {
    const a = e.target.closest('.dd-b')?.dataset.a; if (!a) return;
    if (a === 'reset') { cats.forEach(c => { sel[c.k] = -1; }); apply(); }
    else if (a === 'acak') { cats.forEach(c => { const idx = c.opsi.map((o, i) => o.ok ? i : -1).filter(i => i >= 0); sel[c.k] = idx.length && Math.random() < .65 ? idx[Math.floor(Math.random() * idx.length)] : -1; }); apply(); }
    else if (a === 'unduh') unduh();
  });

  async function unduh() {   // gabungkan foto + aksesoris terpilih, simpan sebagai PNG
    const base = document.getElementById('heroBaseImg') || reveal.querySelector('img:not(.acc-layer)'); if (!base) return;
    const W = base.naturalWidth || 1200, H = base.naturalHeight || 800, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.drawImage(base, 0, 0, W, H);
    const pilih = cats.filter(c => sel[c.k] >= 0).sort((a, b) => a.z - b.z);
    for (const c of pilih) { const im = layer(c, sel[c.k]); try { await im.decode(); } catch (err) { continue; } g.drawImage(im, 0, 0, W, H); }
    cv.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'bambang-dandan.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  }

  /* lapisan hanya terlihat di panel ke-5 (memudar masuk saat digeser ke sana) */
  let q = false;
  const sync = () => { q = false; const w = track.clientWidth || 1, p = track.scrollLeft / w; wrap.style.opacity = String(Math.max(0, Math.min(1, p - 3))); dot.classList.toggle('on', Math.round(p) === 4); };
  track.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(sync); } }, { passive: true });
  sync();

  /* cek file mana yang benar-benar ada; yang tidak ada disembunyikan */
  const ada = async src => { try { const r = await fetch(src, { method: 'HEAD' }); return r.ok && /^image\//.test(r.headers.get('content-type') || ''); } catch (err) { return false; } };
  Promise.all(cats.flatMap(c => c.opsi.map(async (o, i) => { o.ok = await ada(o.src); if (!o.ok) groups.querySelector('.dd-b[data-k="' + c.k + '"][data-i="' + i + '"]')?.remove(); }))).then(() => {
    cats.forEach(c => { if (!c.opsi.some(o => o.ok)) groups.querySelector('.dd-g[data-k="' + c.k + '"]')?.remove(); });
    if (groups.children.length) return;
    if (TAMPIL_WALAU_KOSONG) { groups.innerHTML = '<p class="dd-note">Belum ada aksesoris. Taruh PNG transparan di folder "' + FOLDER + '" lalu muat ulang halaman.</p>'; return; }
    pn.remove(); dot.remove(); wrap.remove(); hero.classList.remove('has-dd'); st.remove();   // tidak ada file: panel ke-5 tidak ditampilkan
  });
}