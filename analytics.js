/* ============================================================
   analytics.js — statistik pengunjung ringan TANPA cookie (GoatCounter, ±1 KB), menghormati "Do Not Track".
   Cara aktif: daftar gratis di goatcounter.com, lalu isi GC_CODE dengan nama akun lu (mis. 'bambang' -> https://bambang.goatcounter.com).
   Kosong = mati total (tidak ada request apa pun).
   Yang dicatat: kunjungan halaman, karya yang dibuka, tombol Bagikan, unduh CV, klik kontak.
   ============================================================ */
const GC_CODE = 'https://bambang.goatcounter.com/';

const dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1';
let optOut = false; try { optOut = localStorage.getItem('bi-notrack') === '1'; } catch (e) { /* abaikan */ }
if (GC_CODE && !dnt && !optOut && !/^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname)) {
  const queue = [];
  const send = (name, title) => { try { window.goatcounter.count({ path: 'event/' + name, title: title || name, event: true }); } catch (e) { /* abaikan */ } };
  const track = (name, title) => { if (window.goatcounter && window.goatcounter.count) send(name, title); else queue.push([name, title]); };
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = 'https://' + GC_CODE + '.goatcounter.com/count';
  s.onload = () => { queue.splice(0).forEach(a => send(a[0], a[1])); };
  document.head.appendChild(s);
  window.addEventListener('track', e => { const d = e.detail || {}; if (d.name) track(d.name, d.title); });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[download],.social__item,[data-track]'); if (!a) return;
    if (a.hasAttribute('download')) track('cv-unduh'); else if (a.dataset.track) track(a.dataset.track);
    else { const n = a.querySelector('.social__name'); track('kontak-' + (n ? n.textContent.trim().toLowerCase() : 'lain')); }
  }, true);
}