/* ============================================================
   hero-lanyard.js — lanyard dongker di sisi kanan hero, HANYA di panel "04 Masuk"
   • muncul (memudar + berayun masuk) saat panel 04 aktif, memudar & berhenti saat pindah panel / galeri dibuka
   • bisa ditarik dan dimainkan; tombol "Ajak ngobrol" di kartu membuka modal kontak
   • berhenti menghitung saat diam (hemat baterai); mesin sama dengan intro (lanyard.js)
   Pasang SETELAH intro.js:  <script type="module" src="./hero-lanyard.js"></script>
   ============================================================ */
import { createLanyard, cardInner, CARD } from './lanyard.js';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PANEL = 3;   // indeks panel "04 Masuk" (0-based)
const track = $('track');
if (track) init();

function init() {
  const { W: CW, H: CH, N } = CARD;
  let L = null, shown = false, q = 0, pauseT = 0;

  const params = () => {
    const vw = innerWidth, vh = innerHeight, narrow = vw < 700;
    const S = narrow ? clamp(Math.min(vh * .3 / CH, vw * .3 / CW), .34, .52) : clamp(Math.min(vh * .42 / CH, vw * .16 / CW), .5, .85);
    const rope = clamp(vh * (narrow ? .12 : .17), 56, 150), sp = 40 * S;
    return { mx: narrow ? vw - CW * S / 2 - 16 : vw * .8, my: -18, lx: -sp, ly: 0, rx: sp, ry: 0, S, seg: rope / N, D: CH * S / 2, strapW: 26 * S };
  };
  const make = () => {
    L = createLanyard({
      id: 'lanHero', layerClass: 'lan-layer--hero', params, stretch: 3.2, sleep: true, pauseOnGallery: true, damp: .993, noDrag: '.lan-btn',
      cardHTML: cardInner('<button class="lan-btn" type="button">Ajak ngobrol</button>'),
    });
    L.card.querySelector('.lan-btn').addEventListener('click', () => { if (window.openModal) window.openModal(); });
  };
  const want = () => Math.abs(track.scrollLeft / (track.clientWidth || 1) - PANEL) < .6 && !$('pageLoader') && !document.body.classList.contains('gl-on') && innerHeight >= 480;
  const update = () => {
    q = 0; const w = want();
    if (w && !shown) {   // masuk panel 04: berayun masuk dari sisi acak
      shown = true; clearTimeout(pauseT); if (!L) make(); L.show((Math.random() < .5 ? -1 : 1) * (.28 + Math.random() * .22));
    } else if (!w && shown) {
      shown = false; L.hide(); pauseT = setTimeout(() => { if (!shown) L.pause(); }, 600);
    }
  };
  const schedule = () => { if (!q) q = requestAnimationFrame(update); };
  track.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('intro:reveal', () => setTimeout(update, 1000));
  window.addEventListener('gallery:closed', () => setTimeout(update, 120));
  addEventListener('resize', () => { if (L && shown) L.relayout(); });
  update();
}