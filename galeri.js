import * as THREE from 'three';
import { ITEMS } from './frames.js';
import { slugsOf } from './slug.js';

/* Data frame ada di frames.js (ubah di sana). Musik: lihat fungsi Music() di bawah. */
const TOTAL = 36, SH = ['p', 'l', 'q', 'p', 'l', 'l', 'p', 'q'];
for (let i = ITEMS.length; i < TOTAL; i++) ITEMS.push({ t: 'Poster Placeholder ' + String(i + 1).padStart(2, '0'), c: 'Poster', y: 2026, s: SH[i % SH.length], img: '', link: '', tools: ['Canva', 'Photoshop'], d: 'Ganti deskripsi ini: ceritakan tujuan poster, target audiens, dan ide desainnya.' });

/* ---------- Zona: frame dikelompokkan otomatis, tiap zona dapat tulisan besar di tembok ----------
   Zona ditentukan dari kategori (c) / judul (t). Mau atur manual? tambah field  z: 'NAMA ZONA'  di frames.js */
const ZN = ['POSTER', 'WEB & SISTEM', 'RISET & DATA', 'TENTANG BAMBANG'];
const TITLE0 = document.title;
const SLUGS = slugsOf(ITEMS);   // id link langsung per karya (#slug)
function zoneOf(it) {
  if (it.z) return it.z;
  const c = (it.c || '').toLowerCase(), t = (it.t || '').toLowerCase();
  if (/personal|pribadi|kontak/.test(c)) return ZN[3];
  if (/^poster/.test(t)) return ZN[0];
  if (/riset|research|data/.test(c)) return ZN[2];
  if (/web|projek|ui\/ux|sistem/.test(c)) return ZN[1];
  return ZN[0];
}
const ZORDER = [...ZN]; ITEMS.forEach(it => { const z = zoneOf(it); if (!ZORDER.includes(z)) ZORDER.push(z); });
ITEMS.sort((a, b) => ZORDER.indexOf(zoneOf(a)) - ZORDER.indexOf(zoneOf(b)));   // urutan dalam zona = urutan baris di frames.js

/* ============================================================ */
const RIN = 10, ROUT = 16, RM = 13, H = 6, EYE = 2.3, N_IN = 14, N_OUT = 22;
const SZ = { p: [2.2, 3], l: [3.4, 2.3], q: [2.6, 2.6] };
const PAL = [['#cf8047', '#7a3a12', '#fff'], ['#0a0a0a', '#2b2b2b', '#cf8047'], ['#8e5bd8', '#d65ccf', '#fff'], ['#1f8a8a', '#0b3d4a', '#fff'], ['#d9443b', '#7a1d2a', '#fff'], ['#2f5bd8', '#78c3ff', '#fff'], ['#f2c14e', '#e07a2f', '#111'], ['#e9e9e4', '#bdbdb4', '#111']];
const Y = new THREE.Vector3(0, 1, 0);
const AMB = 1.3, WASH = .55;
const GLOSS = !matchMedia('(hover:none)').matches;   // lantai mengkilap (pantulan). Kalau HP terasa berat, ubah jadi false
const LITE = matchMedia('(hover:none)').matches, DUST = LITE ? 90 : 220;   // jumlah partikel debu cahaya   // terang ruangan & kuat cahaya sorot (ubah kalau kurang/lebih terang)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
const sizeOf = it => { const [w, h] = SZ[it.s] || SZ.q, k = it.fav ? 1.3 : 1; return [w * k, h * k]; };   // karya unggulan (fav: true) lebih besar

const CSS = `
.gl{position:fixed;inset:0;z-index:100;background:#f1f1ef;opacity:0;visibility:hidden;transition:opacity .4s ease-out,visibility 0s .4s;font-family:'Onest',sans-serif;color:#111}
.gl.open{opacity:1;visibility:visible;transition:opacity .4s ease-out}
.gl canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none}
.gl canvas.drag{cursor:grabbing}.gl canvas.hov{cursor:pointer}
.gl-top{position:absolute;z-index:6;inset:0 0 auto;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:20px 24px;pointer-events:none}
.gl-top>*{pointer-events:auto}
.gl-brand{display:flex;gap:8px;align-items:center;font-weight:600;font-size:17px;letter-spacing:-.01em}
.gl-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.gl-chip{border:1px solid rgba(17,17,17,.12);background:rgba(255,255,255,.65);backdrop-filter:blur(6px);border-radius:14px;padding:9px 14px;font:500 12px 'Onest',sans-serif;text-transform:uppercase;letter-spacing:.05em;color:#111;cursor:pointer;transition:background .25s,transform .3s}
.gl-chip:hover{background:#fff;transform:scale(1.05)}
.gl-chip.off{opacity:.5;text-decoration:line-through}
.gl-chip.dark{background:#0a0a0a;color:#fff;border-color:#0a0a0a}
.gl-cap{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);text-align:center;pointer-events:none;width:min(92vw,520px)}
.gl-cap small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:rgba(17,17,17,.5)}
.gl-cap b{display:block;margin:6px 0;font-size:22px;font-weight:700;letter-spacing:-.01em;line-height:1.1}
.gl-ctrl{position:absolute;right:24px;bottom:24px;display:flex;gap:8px}
.gl-ctrl .gl-chip{width:44px;height:44px;padding:0;display:grid;place-items:center;font-size:18px;border-radius:50%}
.gl-md{position:absolute;z-index:8;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(17,17,17,.3);backdrop-filter:blur(10px);opacity:0;visibility:hidden;transition:opacity .45s cubic-bezier(.22,1,.36,1),visibility 0s .45s}
@media(hover:none){.gl-md{backdrop-filter:none;-webkit-backdrop-filter:none;background:rgba(17,17,17,.42)}}
.gl-md.open{opacity:1;visibility:visible;transition:opacity .45s cubic-bezier(.22,1,.36,1)}
.gl-pn{color:#111;position:relative;width:min(100%,880px);max-height:92vh;max-height:92dvh;overflow:auto;display:grid;grid-template-columns:1fr;gap:12px;background:#fff;border-radius:28px;padding:12px;box-shadow:0 25px 50px -12px rgba(0,0,0,.3);transform:translateY(18px) scale(.985);opacity:0;transition:transform .7s cubic-bezier(.22,1,.36,1),opacity .5s cubic-bezier(.22,1,.36,1)}
@media(min-width:720px){.gl-pn{grid-template-columns:1fr 1fr}}
.gl-md.open .gl-pn{transform:none;opacity:1;transition-delay:.06s}
.gl-pv{border-radius:18px;overflow:hidden;background:#0a0a0a;display:grid;place-items:center;min-height:220px}
.gl-pv img,.gl-pv video{width:100%;height:100%;max-height:70dvh;object-fit:contain;display:block}
.gl-in{padding:14px 12px 12px;display:flex;flex-direction:column;gap:10px}
.gl-meta{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:rgba(17,17,17,.5)}
.gl-in h2{font-size:28px;font-weight:700;letter-spacing:-.02em;line-height:1.1}
.gl-in p{font-size:14.5px;line-height:1.65;color:rgba(17,17,17,.65)}
.gl-lb{font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:.05em;color:rgba(17,17,17,.45);margin-top:6px}
.gl-tags{display:flex;flex-wrap:wrap;gap:6px}
.gl-tags span{border:1px solid rgba(17,17,17,.12);background:rgba(17,17,17,.05);border-radius:9999px;padding:5px 11px;font-size:12px}
.gl-act{display:flex;gap:8px;margin-top:auto;padding-top:10px;flex-wrap:wrap}
.gl-act a,.gl-act button{border-radius:9999px;padding:12px 22px;font:500 14px 'Onest',sans-serif;cursor:pointer;text-decoration:none}
.gl-act .p{background:#0a0a0a;color:#fff}.gl-act .o{border:1px solid #e6e5e2;background:none;color:#111}
.gl-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.16))}
.gl-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid rgba(17,17,17,.08);padding-top:10px;font-size:12px;color:rgba(17,17,17,.5)}
.gl-nav button{border:1px solid #e6e5e2;border-radius:9999px;padding:8px 14px;font:500 12px 'Onest',sans-serif;cursor:pointer;background:none;color:#111}
.gl-nav button:hover{background:#f1f0ee}
.gl-pv{position:relative}.gl-m{transition:opacity .25s;width:100%;display:grid;place-items:center}
.gl-sl{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.85);cursor:pointer;font-size:18px;z-index:2}.gl-sl.l{left:10px}.gl-sl.r{right:10px}
.gl-dots{position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:center;gap:6px;z-index:2}
.gl-dots i{width:7px;height:7px;border-radius:9px;background:rgba(255,255,255,.5);cursor:pointer;transition:width .25s,background .25s}.gl-dots i.on{background:#fff;width:18px}
.gl-scap{position:absolute;left:10px;top:10px;background:rgba(0,0,0,.6);color:#fff;font-size:11px;padding:5px 10px;border-radius:9999px;text-transform:uppercase;letter-spacing:.05em;z-index:2}
.gl-fade{position:absolute;inset:0;background:#f1f1ef;opacity:1;pointer-events:none}
.gl.night .gl-fade{background:#0b0d12}
.gl-load{position:absolute;inset:0;background:#f1f1ef;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;transition:opacity .7s;z-index:10}
.gl-load.off{opacity:0;pointer-events:none}.gl-load b{font-size:18px;font-weight:600}
.gl-load span{font-size:12px;letter-spacing:.08em;color:rgba(17,17,17,.5);text-transform:uppercase}
.gl-lbar{width:min(260px,70vw);height:3px;background:rgba(17,17,17,.1);border-radius:9px;overflow:hidden}.gl-lbar i{display:block;height:100%;width:0;background:#cf8047;transition:width .3s}
.gl-load svg{animation:glsp 2.4s linear infinite}@keyframes glsp{to{transform:rotate(360deg)}}
.gl-more{display:none}.gl-sec{display:contents}
.gl-zones{position:absolute;z-index:2;top:74px;left:24px;display:flex;gap:6px;flex-wrap:wrap;max-width:60vw}
.gl-zones button{border:1px solid rgba(17,17,17,.12);background:rgba(255,255,255,.55);backdrop-filter:blur(6px);border-radius:9999px;padding:6px 12px;font:500 11px 'Onest',sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#111;cursor:pointer;transition:background .25s}
.gl-zones button:hover{background:#fff}
.gl.listing .gl-zones,.gl.listing .gl-cap,.gl.listing .gl-ctrl,.gl.touring .gl-zones,.gl.touring .gl-cap,.gl.nogl .gl-zones,.gl.nogl .gl-cap,.gl.nogl .gl-ctrl,.gl.nogl [data-a=list],.gl.nogl [data-a=tour],.gl.nogl [data-a=auto],.gl.nogl [data-a=night],.gl.nogl [data-a=gyro]{display:none}
.gl-list{position:absolute;inset:0;background:#f1f1ef;overflow:auto;padding:84px 24px 48px;opacity:0;visibility:hidden;transition:opacity .35s,visibility 0s .35s}
.gl-list.open{opacity:1;visibility:visible;transition:opacity .35s}
.gl-lf{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:18px}
.gl-lf button{border:1px solid rgba(17,17,17,.12);background:rgba(255,255,255,.7);border-radius:9999px;padding:7px 14px;font:500 12px 'Onest',sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#111;cursor:pointer}
.gl-lf button.on{background:#0a0a0a;color:#fff}
.gl-lz{margin-bottom:28px}.gl-lz h3{font-size:14px;font-weight:700;letter-spacing:.04em;margin-bottom:10px;text-transform:uppercase}.gl-lz h3 small{font-weight:500;color:rgba(17,17,17,.45);margin-left:8px}
.gl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.gl-card{text-align:left;background:#fff;border:1px solid rgba(17,17,17,.08);border-radius:18px;padding:8px;cursor:pointer;display:flex;flex-direction:column;gap:8px;transition:transform .25s,box-shadow .25s;font-family:inherit;color:inherit}
.gl-card:hover{transform:translateY(-4px);box-shadow:0 14px 30px -14px rgba(0,0,0,.3)}
.gl-card .ci{aspect-ratio:4/3;border-radius:12px;overflow:hidden;background:#0a0a0a;position:relative}
.gl-card img{width:100%;height:100%;object-fit:cover;display:block}
.gl-card b{font-size:14px;font-weight:600;line-height:1.25;padding:0 4px}
.gl-card span{font-size:11px;color:rgba(17,17,17,.5);padding:0 4px 4px;text-transform:uppercase;letter-spacing:.04em}
.gl-card i{position:absolute;right:8px;top:8px;background:rgba(0,0,0,.65);color:#fff;font-style:normal;font-size:11px;padding:3px 8px;border-radius:9999px}
.gl-tour{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);width:min(92vw,460px);background:rgba(255,255,255,.84);backdrop-filter:blur(10px);border:1px solid rgba(17,17,17,.1);border-radius:20px;padding:14px 16px;display:none;flex-direction:column;gap:4px}
.gl.touring .gl-tour{display:flex}
.gl-tour small{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:rgba(17,17,17,.5)}
.gl-tour b{font-size:20px;font-weight:700;line-height:1.15}.gl-tour span{font-size:12px;color:rgba(17,17,17,.55)}
.gl-tbar{height:3px;background:rgba(17,17,17,.1);border-radius:9px;overflow:hidden;margin-top:6px}.gl-tbar i{display:block;height:100%;width:0;background:#cf8047}
.gl-tour div.gl-tb{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
.gl-tour button{border:1px solid #e6e5e2;border-radius:9999px;padding:8px 16px;font:500 12px 'Onest',sans-serif;cursor:pointer;background:none;color:#111}
.gl-tour button.p{background:#0a0a0a;color:#fff;border-color:#0a0a0a}
.gl.night{background:#0b0d12;color:#eee}
.gl.night .gl-vig{background:radial-gradient(ellipse at center,transparent 40%,rgba(0,0,0,.55))}
.gl.night .gl-chip,.gl.night .gl-zones button,.gl.night .gl-lf button{background:rgba(22,25,32,.65);color:#eee;border-color:rgba(255,255,255,.14)}
.gl.night .gl-chip.dark,.gl.night .gl-lf button.on{background:#f1f1ef;color:#0a0a0a}
.gl.night .gl-chip:hover,.gl.night .gl-zones button:hover{background:rgba(40,44,54,.9)}
.gl.night .gl-cap b,.gl.night .gl-lz h3,.gl.night .gl-card b{color:#f1f1ef}
.gl.night .gl-cap small,.gl.night .gl-card span,.gl.night .gl-lz h3 small,.gl.night .gl-tour small,.gl.night .gl-tour span{color:rgba(255,255,255,.55)}
.gl.night .gl-list{background:#0f1218}.gl.night .gl-card{background:#171b23;border-color:rgba(255,255,255,.08)}
.gl.night .gl-tour{background:rgba(20,23,30,.84);border-color:rgba(255,255,255,.1);color:#f1f1ef}
.gl.night .gl-tour button{color:#eee;border-color:rgba(255,255,255,.2)}.gl.night .gl-tour button.p{background:#f1f1ef;color:#0a0a0a}
.gl.night .gl-load{background:#0b0d12;color:#eee}.gl.night .gl-sec{background:rgba(20,23,30,.92)}
@media(max-width:640px){.gl-more{display:inline-block}
.gl-sec{display:none;position:absolute;top:62px;right:14px;flex-direction:column;gap:6px;padding:8px;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-radius:16px;box-shadow:0 14px 30px -12px rgba(0,0,0,.3)}
.gl-btns.open .gl-sec{display:flex}
.gl-zones{top:66px;left:14px;max-width:calc(100vw - 28px);gap:5px}.gl-zones button{padding:5px 10px;font-size:10px;white-space:nowrap}
.gl-list{padding:118px 14px 40px}.gl-tour{bottom:16px}}
/* warna teks panel dikunci eksplisit supaya tidak ikut warna lorong (mode Malam) */
.gl .gl-pn,.gl .gl-in h2,.gl .gl-tags span,.gl .gl-x,.gl .gl-sl{color:#111}
.gl-x{position:absolute;right:16px;top:16px;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.9);border:0;cursor:pointer;font-size:14px;z-index:2}
@media(max-width:640px){.gl-brand span{display:none}.gl-chip{padding:8px 11px}.gl-pv{min-height:0}.gl-pv img,.gl-pv video{max-height:34dvh}.gl-top{padding:14px}.gl-cap b{font-size:18px}.gl-cap{bottom:84px}.gl-ctrl{right:50%;transform:translateX(50%);bottom:20px}.gl-in h2{font-size:24px}}
@media(max-height:500px){.gl-cap{display:none}.gl-ctrl{bottom:14px}.gl-pv img,.gl-pv video{max-height:80dvh}}
.gl{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.gl .gl-in,.gl .gl-in *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
.gl-ctrl .gl-chip,.gl-chip{touch-action:manipulation}
.gl-list{overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;outline:none}
.gl-list:focus,.gl-list:focus-visible{outline:none}
.gl-lfr{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:-8px 0 18px}
.gl-lfl{font:600 11px 'Onest',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:rgba(17,17,17,.45);margin-right:4px}
.gl-lfr button{border:1px solid rgba(17,17,17,.12);background:rgba(255,255,255,.7);border-radius:9999px;padding:5px 12px;font:500 11px 'Onest',sans-serif;color:#111;cursor:pointer}
.gl-lfr button.on{background:#b15f2c;border-color:#b15f2c;color:#fff}
.gl-empty{padding:40px 0;text-align:center;color:rgba(17,17,17,.5);font:500 14px 'Onest',sans-serif}
.gl.night .gl-lfr button{background:rgba(22,25,32,.65);color:#eee;border-color:rgba(255,255,255,.14)}.gl.night .gl-lfr button.on{background:#cf8047;border-color:#cf8047;color:#0a0a0a}
.gl.night .gl-lfl,.gl.night .gl-empty{color:rgba(255,255,255,.5)}
.gl-toast{position:absolute;z-index:9;left:50%;bottom:92px;transform:translate(-50%,10px);max-width:min(92vw,470px);padding:10px 18px;border-radius:9999px;background:rgba(10,10,10,.88);color:#fff;font:500 13px/1.35 'Onest',sans-serif;text-align:center;opacity:0;pointer-events:none;transition:opacity .3s,transform .3s}
.gl-toast.on{opacity:1;transform:translate(-50%,0)}
.gl.night .gl-toast{background:rgba(241,241,239,.94);color:#0a0a0a}
.gl button:focus-visible,.gl a:focus-visible{outline:2px solid #b15f2c;outline-offset:2px}
@media(max-width:640px){.gl-toast{bottom:150px}}
.gl-m img{cursor:zoom-in}
.gl-zm{position:absolute;inset:0;z-index:12;display:none;place-items:center;background:rgba(8,9,12,.95);touch-action:none;overflow:hidden}
.gl-zm.on{display:grid}
.gl-zm img{max-width:94vw;max-height:88dvh;object-fit:contain;transform-origin:50% 50%;will-change:transform;-webkit-user-drag:none;user-select:none;-webkit-user-select:none;touch-action:none}
.gl-zmx{position:absolute;top:calc(16px + env(safe-area-inset-top));right:16px;z-index:2;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.1);color:#fff;font-size:16px;cursor:pointer}
.gl-zmh{position:absolute;left:0;right:0;bottom:calc(20px + env(safe-area-inset-bottom));text-align:center;color:rgba(255,255,255,.6);font:500 12px 'Onest',sans-serif;pointer-events:none;animation:zmh 4.5s forwards}
@keyframes zmh{0%,70%{opacity:1}100%{opacity:0}}
.gl-top{padding-top:calc(20px + env(safe-area-inset-top))}
.gl-zones{top:calc(74px + env(safe-area-inset-top))}
@media(min-width:641px){.gl-ctrl{bottom:calc(24px + env(safe-area-inset-bottom))}.gl-cap{bottom:calc(28px + env(safe-area-inset-bottom))}.gl-count{bottom:calc(26px + env(safe-area-inset-bottom))}}
@media(max-width:640px){.gl-top{padding-top:calc(14px + env(safe-area-inset-top))}.gl-zones{top:calc(66px + env(safe-area-inset-top))}.gl-cap{bottom:calc(84px + env(safe-area-inset-bottom))}.gl-ctrl{bottom:calc(20px + env(safe-area-inset-bottom))}.gl-count{bottom:calc(76px + env(safe-area-inset-bottom))}.gl-toast{bottom:calc(150px + env(safe-area-inset-bottom))}.gl-tour{bottom:calc(16px + env(safe-area-inset-bottom))}}
.gl-count{position:absolute;z-index:3;left:24px;bottom:26px;display:flex;align-items:center;gap:10px;font:600 13px 'Onest',sans-serif;letter-spacing:.04em;color:rgba(17,17,17,.75);pointer-events:none}
.gl-count svg{flex-shrink:0}.gl-count b{font-weight:700}
.gl-count small{font-size:11px;font-weight:500;letter-spacing:.07em;text-transform:uppercase;color:rgba(17,17,17,.5)}
.gl.night .gl-count{color:#eee}.gl.night .gl-count small{color:rgba(255,255,255,.55)}
.gl.listing .gl-count,.gl.touring .gl-count,.gl.nogl .gl-count{display:none}
.gl-tip{position:absolute;left:0;top:0;z-index:7;max-width:260px;padding:6px 12px;border-radius:9999px;background:rgba(10,10,10,.84);color:#fff;font:500 12px 'Onest',sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;opacity:0;transition:opacity .18s}
.gl.night .gl-tip{background:rgba(241,241,239,.92);color:#0a0a0a}
.gl-grab{display:none}
.gl-pn,.gl-md{overscroll-behavior:contain}
@media(hover:none){.gl-tip{display:none}}
@media(max-width:640px){
.gl-count{left:auto;right:24px;bottom:76px}.gl-count small{display:none}
.gl-md{align-items:flex-end;padding:0}
.gl-pn{width:100%;max-height:90dvh;border-radius:26px 26px 0 0;transform:translateY(100%);opacity:1;transition:transform .5s cubic-bezier(.22,1,.36,1)}
.gl-md.open .gl-pn{transform:none;transition-delay:0s}
.gl-grab{display:block;position:absolute;top:6px;left:50%;width:38px;height:4px;margin-left:-19px;border-radius:4px;background:rgba(17,17,17,.2);z-index:3;pointer-events:none}}
/* blok dampak karya: masalah / solusi / hasil / manfaat */
.gl-imp{display:flex;flex-direction:column;gap:11px;margin:2px 0 6px;padding:14px;border-radius:16px;background:rgba(177,95,44,.06);border:1px solid rgba(177,95,44,.18)}
.gl-st{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#7a3a12;background:rgba(177,95,44,.14);border-radius:9999px;padding:4px 10px}
.gl-st::before{content:'';width:6px;height:6px;border-radius:50%;background:#b15f2c}
.gl-ir{display:grid;grid-template-columns:74px 1fr;gap:10px;align-items:baseline;font-size:14px;line-height:1.55;color:rgba(17,17,17,.82)}
.gl-ir>b{font-size:10.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#b15f2c}
.gl-ir ul{margin:0;padding:0 0 0 16px;list-style:disc;display:flex;flex-direction:column;gap:4px}
.gl-q{margin:0;border-left:2px solid #b15f2c;padding:2px 0 2px 12px;font-size:13.5px;line-height:1.55;color:rgba(17,17,17,.75)}
.gl-q small{display:block;margin-top:4px;font-size:11.5px;color:rgba(17,17,17,.5)}
@media(max-width:640px){.gl-ir{grid-template-columns:1fr;gap:2px}}
`;

function lines(g, text, maxW) {
  const out = []; let line = '';
  for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  out.push(line); return out;
}

function makeTex(it, i, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), s = Math.min(w, h), [a, b, ink] = PAL[i % PAL.length];
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = ink; g.globalAlpha = .13;
  g.beginPath(); g.arc(w * .78, h * .3, s * .38, 0, 7); g.fill();
  g.beginPath(); g.arc(w * .2, h * .8, s * .22, 0, 7); g.fill();
  g.globalAlpha = 1; g.textBaseline = 'top';
  g.font = `700 ${s * .14}px Onest,sans-serif`; g.fillText(String(i + 1).padStart(2, '0'), s * .08, s * .07);
  g.font = `600 ${s * .045}px Onest,sans-serif`; g.globalAlpha = .8; g.fillText(it.c.toUpperCase() + ' · ' + it.y, s * .08, s * .07 + s * .17); g.globalAlpha = 1;
  g.font = `700 ${s * .1}px Onest,sans-serif`;
  const L = lines(g, it.t, w - s * .16), lh = s * .12;
  L.forEach((l, k) => g.fillText(l, s * .08, h - s * .08 - (L.length - k) * lh));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  let u; Object.defineProperty(it, '_thumb', { configurable: true, get() { return u || (u = c.toDataURL('image/jpeg', .85)); } }); return t;
}

function plaque(it) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 120;
  const g = c.getContext('2d'); g.textBaseline = 'top'; g.fillStyle = '#fff'; g.font = "600 34px Onest,sans-serif";
  const base = (it.fav ? '★ ' : '') + it.t; let t = base; while (g.measureText(t).width > 610 && t.length > 3) t = t.slice(0, -2);
  if (t !== base) t += '…';
  g.fillText(t, 8, 10); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = "500 26px Onest,sans-serif"; g.fillText(it.c + ' · ' + it.y, 8, 64);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

/* Satu karya banyak gambar: img = gambar di tembok; imgs = slide di panel (opsional)
   imgs: ['a.png', 'b.png']  atau  [{ src: 'a.png', cap: 'Poster final' }, { src: 'b.png', cap: 'Mockup' }] */
/* Blok dampak karya (dari field `impact` di frames.js). Karya tanpa `impact` tampil seperti biasa. */
const impactHtml = it => {
  const m = it.impact; if (!m) return '';
  const row = (k, v) => v ? `<div class="gl-ir"><b>${k}</b><div>${v}</div></div>` : '';
  const hasil = m.hasil && m.hasil.length ? `<div class="gl-ir"><b>Hasil</b><ul>${m.hasil.map(x => `<li>${x}</li>`).join('')}</ul></div>` : '';
  const q = m.masukan ? `<blockquote class="gl-q">${m.masukan.teks}<small>${m.masukan.oleh}</small></blockquote>` : '';
  return `<div class="gl-imp">${m.status ? `<span class="gl-st">${m.status}</span>` : ''}${row('Masalah', m.masalah)}${row('Solusi', m.solusi)}${hasil}${row('Manfaat', m.manfaat)}${q}</div><div class="gl-lb">Detail teknis</div>`;
};
const slidesOf = it => Array.isArray(it.imgs) && it.imgs.length ? it.imgs.map(x => typeof x === 'string' ? { src: x } : x) : (it.img ? [{ src: it.img }] : []);
const isVid = s => !!s && (!!s.video || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(s.src || ''));
const mainSrc = it => it.img || ((slidesOf(it).find(x => !isVid(x))) || {}).src || '';
const mediaHtml = (s, alt) => isVid(s) ? `<video src="${s.src}" ${s.poster ? `poster="${s.poster}"` : ''} controls autoplay muted loop playsinline></video>` : `<img src="${s.src}" alt="${alt}">`;

/* ---------- Musik: ceria & upbeat, dibuat otomatis (WebAudio, tanpa file) ----------
   Mau pakai lagu sendiri? taruh file di folder yang sama lalu isi MUSIC_SRC = 'musik.mp3'
   Mau lebih cepat/lambat? ubah BPM di bawah. */
const MUSIC_SRC = '';
function Music() {
  const BPM = 112, SD = 60 / BPM / 4;
  let ctx, master, fx, noise, tm = 0, audio = null, nextT = 0, step = 0;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const CH = [[0, 4], [9, 3], [5, 4], [7, 4]]; // C - Am - F - G
  function osc(type, f, t, d, v, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .05);
  }
  function nz(t, d, v, fq, type) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = type; f.frequency.value = fq;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d + .05);
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
    g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .2);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + .25);
  }
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0; master.connect(comp);
    fx = ctx.createGain(); const dl = ctx.createDelay(1), fb = ctx.createGain(); dl.delayTime.value = .27; fb.gain.value = .3; // gema buat lead
    fx.connect(master); fx.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function play(n, t) {
    const s = n % 16, [root, third] = CH[Math.floor(n / 16) % 4], base = 48 + root, tones = [0, third, 7, 12, 12 + third, 19];
    if (s % 8 === 0 || (s === 10 && Math.random() < .5)) kick(t);
    if (s === 4 || s === 12) nz(t, .14, .22, 1800, 'bandpass');
    if (s % 2 === 0) nz(t, .04, s % 4 === 2 ? .12 : .06, 7000, 'highpass');
    if ([0, 3, 8, 10, 14].includes(s)) osc('triangle', hz(base - 12 + (s === 8 ? 7 : 0)), t, .26, .4);
    if (s === 0 || s === 6 || s === 10) [0, third, 7].forEach(x => osc('square', hz(base + 12 + x), t, .18, .035));
    if (Math.random() < (s % 2 ? .45 : .6)) osc(Math.random() < .5 ? 'square' : 'triangle', hz(base + 24 + tones[Math.floor(Math.random() * 6)]), t, .16, .055, fx);
  }
  function sched() { while (nextT < ctx.currentTime + .2) { play(step++, nextT); nextT += SD; } }
  return {
    start() {
      if (MUSIC_SRC) { audio = audio || Object.assign(new Audio(MUSIC_SRC), { loop: true, volume: .4 }); audio.play().catch(() => {}); return; }
      if (!ctx) build();
      ctx.resume(); nextT = ctx.currentTime + .1; master.gain.setTargetAtTime(.6, ctx.currentTime, .3);
      if (!tm) tm = setInterval(sched, 25);
    },
    stop() {
      if (audio) audio.pause();
      if (ctx) { master.gain.setTargetAtTime(0, ctx.currentTime, .2); clearInterval(tm); tm = 0; }
    }
  };
}
const music = Music();

/* ---------- Efek suara kecil (WebAudio, ikut tombol Musik) ---------- */
function Sfx() {
  let ctx, nz, on = true;
  const g = () => { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); nz = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } ctx.resume(); return ctx; };
  const tone = (f0, f1, d, v, type = 'sine', t0 = 0) => {
    if (!on) return; const c = g(), t = c.currentTime + t0, o = c.createOscillator(), a = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a); a.connect(c.destination); o.start(t); o.stop(t + d + .05);
  };
  const sweep = (f0, f1, d, v) => {
    if (!on) return; const c = g(), t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = nz; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
    a.gain.setValueAtTime(.001, t); a.gain.linearRampToValueAtTime(v, t + d * .4); a.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(a); a.connect(c.destination); s.start(t); s.stop(t + d + .05);
  };
  return {
    set(v) { on = v; },
    click() { tone(900, 1400, .08, .12); },
    zoom() { sweep(300, 2600, .7, .22); },
    open() { tone(659, 659, .45, .09); tone(988, 988, .55, .07, 'sine', .08); },
    close() { tone(700, 420, .14, .1); },
    tick() { tone(1100, 900, .05, .08, 'triangle'); },
    swell() { sweep(120, 900, 1.6, .25); tone(110, 220, 1.4, .06); }
  };
}
const sfx = Sfx();

/* init dibagi jadi potongan kecil yang bergantian dengan browser (tidak membekukan layar); dijalankan saat idle selagi pengunjung masih di hero */
let eager = false;
const yieldTurn = () => new Promise(r => { if (eager || !window.requestIdleCallback) setTimeout(r, 0); else requestIdleCallback(() => r(), { timeout: 200 }); });
async function init() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.className = 'gl';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Galeri karya');
  el.innerHTML = `<canvas></canvas><div class="gl-vig"></div><div class="gl-fade"></div><div class="gl-list"></div>
<div class="gl-top"><div class="gl-brand"><svg width="20" height="20" viewBox="0 0 48 48" fill="#b15f2c"><path d="M24 2c2.2 13.8 7.9 19.6 22 22-14.1 2.4-19.8 8.2-22 22-2.2-13.8-7.9-19.6-22-22 14.1-2.4 19.8-8.2 22-22Z"/></svg><span>Bambang Istijab</span></div>
<div class="gl-btns"><button class="gl-chip" data-a="list">Daftar</button><button class="gl-chip" data-a="tour">Tur</button><button class="gl-chip gl-more" data-a="more">Opsi ▾</button><div class="gl-sec"><button class="gl-chip" data-a="auto">Auto: On</button><button class="gl-chip" data-a="music">Musik</button><button class="gl-chip" data-a="night">Malam</button><button class="gl-chip off" data-a="gyro" hidden>Gyro</button><button class="gl-chip" data-a="kontak">Kontak</button></div><button class="gl-chip dark" data-a="exit">Keluar ✕</button></div></div>
<div class="gl-zones"></div>
<div class="gl-cap"><small>Galeri Bambang</small><b>Karya, cerita, dan sedikit tentang saya.</b><small>Geser untuk memutar · scroll untuk maju · klik frame untuk melihat detail</small></div>
<div class="gl-count" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="none" stroke="rgba(17,17,17,.14)" stroke-width="2.5"/><circle class="gl-ring" cx="15" cy="15" r="12" fill="none" stroke="#b15f2c" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="75.4" stroke-dashoffset="75.4" transform="rotate(-90 15 15)"/></svg><span><b>01</b> / ${ITEMS.length}</span><small></small></div><div class="gl-ctrl"><button class="gl-chip" data-a="back" aria-label="Mundur">‹</button><button class="gl-chip" data-a="fwd" aria-label="Maju">›</button></div>
<div class="gl-tour"></div>
<div class="gl-md" role="dialog" aria-modal="true" aria-label="Detail karya"><div class="gl-pn"></div></div>
<div class="gl-load" role="status"><svg width="30" height="30" viewBox="0 0 48 48" fill="#cf8047"><path d="M24 2c2.2 13.8 7.9 19.6 22 22-14.1 2.4-19.8 8.2-22 22-2.2-13.8-7.9-19.6-22-22 14.1-2.4 19.8-8.2 22-22Z"/></svg><b>Menyiapkan galeri…</b><span class="gl-lt">0 / 0</span><div class="gl-lbar"><i></i></div></div>`;
  document.body.appendChild(el);
  const $ = s => el.querySelector(s), cv = $('canvas'), md = $('.gl-md'), pn = $('.gl-pn'), fade = $('.gl-fade'), loadEl = $('.gl-load'), lt = $('.gl-lt'), lb = $('.gl-lbar i'), listEl = $('.gl-list'), zonesEl = $('.gl-zones'), tourEl = $('.gl-tour');

  /* ---- scene ---- */
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0xe4e3df); sc.fog = new THREE.Fog(0xe4e3df, 10, 42);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd0d0cc, AMB); sc.add(hemi);
  const wm = new THREE.MeshStandardMaterial({ color: 0xfafaf8, roughness: .95, side: THREE.DoubleSide });
  [RIN, ROUT].forEach(r => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, H, 160, 1, true), wm); m.position.y = H / 2; sc.add(m); if (GLOSS) { const m2 = m.clone(); m2.position.y = -H / 2; sc.add(m2); } });
  const ring = (col, y, r0, r1, basic) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 160), basic ? new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ color: col, roughness: .5, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; sc.add(m); return m;
  };
  const floor = new THREE.Mesh(new THREE.RingGeometry(RIN - .1, ROUT + .1, 160), new THREE.MeshStandardMaterial({ color: 0xc9c8c3, roughness: .4, transparent: GLOSS, opacity: GLOSS ? .72 : 1, side: THREE.DoubleSide }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = -1; sc.add(floor);
  const ceil = ring(0xdcdbd7, H, RIN - .1, ROUT + .1); ring(0xe8dcc4, H - .02, RM - .3, RM + .3, true);

  let totalImg = 0, loadedImg = 0, ready = false, introT = 0, faded = true, baseFov = 70, noGL = false;
  const lightMats = [], shMats = [], signMats = [], plqMats = [];
  const loadTxt = () => { lt.textContent = loadedImg + ' / ' + totalImg; lb.style.width = (totalImg ? loadedImg / totalImg * 100 : 100) + '%'; };
  function markReady() { if (ready) return; ready = true; loadEl.classList.add('off'); }
  const done = () => { loadedImg++; loadTxt(); if (loadedImg >= totalImg) markReady(); };
  const glow = stops => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
  const washTex = glow([[0, 'rgba(255,244,225,1)'], [.55, 'rgba(255,244,225,.4)'], [1, 'rgba(255,244,225,0)']]);
  const shTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.shadowColor = '#000'; g.shadowBlur = 22; g.fillStyle = '#000'; g.fillRect(32, 32, 64, 64); return new THREE.CanvasTexture(c); })();
  const soft = (map, w, h, o, add) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: o, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  const slots = [];
  for (let k = 0; k < N_OUT; k++) slots.push({ r: ROUT - .1, th: k / N_OUT * Math.PI * 2 + .1 });
  for (let k = 0; k < N_IN; k++) slots.push({ r: RIN + .1, th: k / N_IN * Math.PI * 2 + .45 });
  slots.sort((a, b) => a.th - b.th);
  const pend = [], slotR = [], ths = [], pick = [], loader = new THREE.TextureLoader(), boxMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .6 });
  for (let i = 0; i < slots.length; i++) { const sl = slots[i];
    const it = ITEMS[i], [w, h] = sizeOf(it), gp = new THREE.Group(), fv = it.fav ? 1.6 : 1, gy = it.fav ? 2.65 : 2.85;
    const box = new THREE.Mesh(new THREE.BoxGeometry(w + .16, h + .16, .07), boxMat); box.position.z = .035; gp.add(box);
    const img = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: makeTex(it, i, Math.round(w * 220), Math.round(h * 220)) }));
    img.position.z = .075; img.userData.i = i; gp.add(img); pick.push(img);
    const pq = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .356), new THREE.MeshBasicMaterial({ map: plaque(it), transparent: true }));
    pq.position.set(-w / 2 + .95, -(h / 2 + .32), .01); gp.add(pq); plqMats.push(pq.material); pq.material.color.set(0x222222);
    const sh = soft(shTex, (w + .16) * 2, (h + .16) * 2, .3); sh.position.set(0, -.14, -.085); gp.add(sh); shMats.push(sh.material);          // bayangan di belakang frame
    const ws = soft(washTex, w + 3, h + 2.6, WASH * fv, true); ws.position.set(0, .15, -.09); gp.add(ws); lightMats.push([ws.material, WASH * fv]);   // cahaya sorot di tembok
    const pool = soft(washTex, w + 1.6, 3.4 * fv, WASH * .7 * fv, true); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .02 - gy, 1.8); gp.add(pool); lightMats.push([pool.material, WASH * .7 * fv]);   // cahaya jatuh di lantai
    if (it.fav) {   // lampu sorot khusus karya unggulan: lampu + berkas cahaya
      const ly = H - .35 - gy, lamp = new THREE.Group(), bulb = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff4d6 }));
      bulb.position.y = -.13; lamp.add(new THREE.Mesh(new THREE.CylinderGeometry(.14, .1, .22, 10), boxMat), bulb); lamp.position.set(0, ly, 1.7); gp.add(lamp);
      const len = Math.hypot(ly, 1.6), cone = new THREE.Mesh(new THREE.CylinderGeometry(.05, w * .62, len, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffeccd, transparent: true, opacity: .07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      cone.position.set(0, ly / 2, .9); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, ly, 1.6).normalize()); gp.add(cone); lightMats.push([cone.material, .07]);
    }
    ths[i] = sl.th; slotR[i] = sl.r;
    const rr = sl.r + (sl.r > RM ? -1 : 1) * (it.fav ? .08 : 0), x = rr * Math.sin(sl.th), z = rr * Math.cos(sl.th);
    gp.position.set(x, gy, z); gp.lookAt(RM * Math.sin(sl.th), gy, RM * Math.cos(sl.th)); sc.add(gp);
    if (GLOSS) { const mg = new THREE.Group(); mg.add(box.clone(), img.clone()); mg.position.set(x, -gy, z); mg.lookAt(RM * Math.sin(sl.th), -gy, RM * Math.cos(sl.th)); mg.scale.y = -1; sc.add(mg); }   // pantulan di lantai
    const src = mainSrc(it); if (src) pend.push({ i, src, w, h, img, st: 0 });
    if (i % 3 === 2) await yieldTurn();
  }

  await yieldTurn();
  /* ---- pantulan, lampu garis, dekorasi, partikel ---- */
  const ceil2 = GLOSS ? ring(0xdcdbd7, -H, RIN - .1, ROUT + .1) : null; if (GLOSS) ring(0xe8dcc4, -(H - .02), RM - .3, RM + .3, true);
  [[.9, .05], [.5, .06], [.2, .07]].forEach(([w, o]) => {   // cahaya lampu garis jatuh ke lantai
    const m = new THREE.Mesh(new THREE.RingGeometry(RM - w, RM + w, 128), new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.y = .012; sc.add(m); lightMats.push([m.material, o]);
  });
  const strip = new THREE.Group(); sc.add(strip);   // kilau cahaya berjalan di lampu garis
  for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.RingGeometry(RM - .34, RM + .34, 24, 1, k * 2.094, .7), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = H - .03; strip.add(m); }
  const stdMat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .8 });
  const seatM = stdMat(0x2d2823), legM = stdMat(0x151515), potM = stdMat(0x7a5238), leaf = [stdMat(0x2f6b3a), stdMat(0x3d8a49), stdMat(0x25572f)];
  const bg0 = new THREE.BoxGeometry(2.4, .12, .55), bg1 = new THREE.BoxGeometry(.12, .42, .45), pg = new THREE.CylinderGeometry(.24, .18, .45, 14), sg = new THREE.SphereGeometry(.27, 10, 8), cg = new THREE.ConeGeometry(.13, .95, 6);
  for (let k = 0; k < N_IN; k += 2) {   // bangku di sela frame tembok dalam
    const th = k / N_IN * Math.PI * 2 + .45 + Math.PI / N_IN, g = new THREE.Group(), seat = new THREE.Mesh(bg0, seatM); seat.position.y = .48; g.add(seat);
    [-1, 1].forEach(sd => { const l = new THREE.Mesh(bg1, legM); l.position.set(sd, .24, 0); g.add(l); });
    g.position.set(11.3 * Math.sin(th), 0, 11.3 * Math.cos(th)); g.rotation.y = th; sc.add(g);
  }
  for (let k = 0; k < N_OUT; k += LITE ? 3 : 2) {   // tanaman di sela frame tembok luar
    const th = k / N_OUT * Math.PI * 2 + .1 + Math.PI / N_OUT, g = new THREE.Group(), pot = new THREE.Mesh(pg, potM); pot.position.y = .225; g.add(pot);
    [[0, .95, 0, 0], [.15, .7, .08, 1], [-.14, .75, -.1, 2]].forEach(([x, y, z, c]) => { const b = new THREE.Mesh(sg, leaf[c]); b.position.set(x, y, z); b.scale.set(1, 1.5, 1); g.add(b); });
    const cn = new THREE.Mesh(cg, leaf[1]); cn.position.y = 1.25; g.add(cn);
    g.position.set(15.2 * Math.sin(th), 0, 15.2 * Math.cos(th)); sc.add(g);
  }
  const dcount = DUST, dpos = new Float32Array(dcount * 3), dph = new Float32Array(dcount);   // debu cahaya melayang
  for (let i = 0; i < dcount; i++) { const a = Math.random() * 6.283, r = RIN + 1 + Math.random() * (ROUT - RIN - 2); dpos.set([r * Math.sin(a), .5 + Math.random() * 5, r * Math.cos(a)], i * 3); dph[i] = Math.random() * 6.283; }
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dustMat = new THREE.PointsMaterial({ map: washTex, size: .12, color: 0xfff1d6, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }); sc.add(new THREE.Points(dgeo, dustMat));
  loadTxt(); if (!pend.length) markReady();

  /* ---- tulisan zona (kecil, dibungkus per baris biar tidak menabrak zona lain) ---- */
  function sign(label, r, th0, span) {
    const fp = 150, g0 = document.createElement('canvas').getContext('2d'), font = `800 ${fp}px Onest,sans-serif`;
    g0.font = font; const words = label.split(' '), maxW = span * r * .92;
    let wpp = .4 / fp; const widest = Math.max(...words.map(w => g0.measureText(w).width));
    if (widest * wpp > maxW) wpp = maxW / widest;
    const limit = maxW / wpp, ls = []; let cur = '';
    words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (g0.measureText(t).width > limit && cur) { ls.push(cur); cur = w; } else cur = t; }); ls.push(cur);
    const lh = fp * 1.15, c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = Math.ceil(Math.max(...ls.map(l => g0.measureText(l).width))) + 20; c.height = Math.ceil(lh * ls.length + 20);
    g.font = font; g.fillStyle = '#fff'; g.textBaseline = 'middle'; ls.forEach((l, k) => g.fillText(l, 10, 10 + lh * (k + .5)));
    let wh = c.height * wpp, ww = c.width * wpp; if (wh > 1.25) { const k = 1.25 / wh; wh *= k; ww *= k; }
    const outer = r > RM, tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    if (outer) { tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = -1; tex.offset.x = 1; }
    const sm = new THREE.MeshBasicMaterial({ map: tex, color: 0x111111, transparent: true, opacity: .88, depthWrite: false, side: outer ? THREE.BackSide : THREE.FrontSide }); signMats.push(sm);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, wh, 48, 1, true, th0, ww / r), sm);
    m.position.y = 5.3; sc.add(m);
  }
  { const zn = []; ITEMS.forEach(it => { const z = zoneOf(it); if (!zn.includes(z)) zn.push(z); });   // nomor zona global
    [true, false].forEach(outer => {   // tiap tembok dihitung sendiri: tulisan hanya muncul di tembok yang punya frame zona itu
      const idx = ITEMS.map((_, i) => i).filter(i => (slotR[i] > RM) === outer), runs = [];
      idx.forEach(i => { const z = zoneOf(ITEMS[i]); if (!runs.length || runs[runs.length - 1].z !== z) runs.push({ z, i }); });
      runs.forEach((rn, k) => {
        const nx = k + 1 < runs.length ? ths[runs[k + 1].i] : ths[runs[0].i] + Math.PI * 2, th0 = ths[rn.i] - .09, span = Math.max(.05, nx - th0 - .12);
        sign(String(zn.indexOf(rn.z) + 1).padStart(2, '0') + ' ' + rn.z, outer ? ROUT - .03 : RIN + .03, th0, span);
      });
    }); }

  let rd = null; try { rd = new THREE.WebGLRenderer({ canvas: cv, antialias: !LITE, powerPreference: 'high-performance' }); } catch (err) { noGL = true; el.classList.add('nogl'); }
  const cam = new THREE.PerspectiveCamera(70, 1, .1, 80);
  const size = () => { if (rd) { rd.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1.5 : 2)); rd.setSize(innerWidth, innerHeight, false); } cam.aspect = innerWidth / innerHeight; const asp = cam.aspect; cam.fov = asp < 1.4 ? Math.max(70, Math.min(105, 2 * Math.atan(.767 / asp) * 180 / Math.PI)) : 70; baseFov = cam.fov; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);

  /* ---- state ---- */
  let musicOn = true, phi = 0, yaw = 0, pitch = 0, vel = 0, hold = 0, idle = 3, auto = true, hov = -1, raf = 0, last = 0, cb = null;
  let mode = 'free', anim = null, fi = -1, listOn = false, night = false, tour = null, tw = null, gyroOn = false;
  /* ---- muat gambar bertahap: yang terdekat dengan kamera dulu, diperkecil sebelum dikirim ke GPU ---- */
  const MAXTEX = LITE ? 1024 : 1600, MAXC = LITE ? 2 : 3; let active = 0, pumpT = 0, cntT = 0, cntKey = '', snap = null, snapArm = false, yv = 0;
  function loadOne(p) {
    p.st = 1; active++;
    const fin = () => { active--; if (p.first) done(); pump(); };
    loader.load(p.src, t => {
      try {
        const im = t.image, k = Math.min(1, MAXTEX / Math.max(im.width, im.height)); let map = t;
        if (k < 1) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); map = new THREE.CanvasTexture(c); t.dispose(); }
        map.colorSpace = THREE.SRGBColorSpace;
        const ia = map.image.width / map.image.height, fa = p.w / p.h;
        if (ia > fa) { map.repeat.x = fa / ia; map.offset.x = (1 - map.repeat.x) / 2; } else { map.repeat.y = ia / fa; map.offset.y = (1 - map.repeat.y) / 2; }
        p.img.material.map = map; p.img.material.needsUpdate = true;
      } catch (err) { /* tetap pakai placeholder */ }
      fin();
    }, undefined, fin);
  }
  function pump() {
    if (!el.classList.contains('open')) return;
    while (active < MAXC) {
      let best = null, bd = 9; for (const p of pend) if (!p.st) { const d = Math.abs(wrap(ths[p.i] - phi)); if (d < bd) { bd = d; best = p; } }
      if (!best) return; loadOne(best);
    }
  }
  const cNum = $('.gl-count b'), cZone = $('.gl-count small'), cRing = $('.gl-ring');
  const rc = new THREE.Raycaster(), mv = new THREE.Vector2();
  const hit = (x, y) => { mv.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); rc.setFromCamera(mv, cam); const h = rc.intersectObjects(pick, false)[0]; return h ? h.object.userData.i : -1; };

  const P = new THREE.Vector3(), Lk = new THREE.Vector3(), f = new THREE.Vector3();
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const normalPose = (p, l) => { p.set(RM * Math.sin(phi), EYE, RM * Math.cos(phi)); f.set(Math.cos(phi), 0, -Math.sin(phi)).applyAxisAngle(Y, yaw); l.set(p.x + f.x, EYE + Math.tan(pitch), p.z + f.z); const o = 1 - ease(introT); p.y += o * 3; l.y -= o * 5; };
  const targetPose = (i, p, l) => {
    const it = ITEMS[i], gy = it.fav ? 2.65 : 2.85, rf = slotR[i], th = ths[i], h = sizeOf(it)[1], d = clamp(h * 1.2 + .9, 3.2, 4.8), rcam = rf + (rf > RM ? -1 : 1) * (d + .1);
    p.set(rcam * Math.sin(th), gy - .15, rcam * Math.cos(th)); l.set(rf * Math.sin(th), gy, rf * Math.cos(th));
  };
  const go = (p1, l1, done, dur = 1.05) => { anim = { p0: P.clone(), l0: Lk.clone(), p1, l1, t: 0, dur, done }; };

  function fill(i) {
    const it = ITEMS[i], sl = slidesOf(it); if (!sl.length) sl.push({ src: it._thumb });
    const pv = `<div class="gl-pv"><div class="gl-m">${mediaHtml(sl[0], it.t)}</div>${sl.length > 1 ? `<button class="gl-sl l" aria-label="Gambar sebelumnya">‹</button><button class="gl-sl r" aria-label="Gambar berikutnya">›</button><div class="gl-dots">${sl.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div>` : ''}<span class="gl-scap"></span></div>`;
    pn.innerHTML = `<div class="gl-grab"></div><button class="gl-x" aria-label="Tutup">✕</button>${pv}<div class="gl-in"><div class="gl-meta">${it.c} · ${it.y}</div><h2>${it.t}</h2>${impactHtml(it)}<p>${it.d}</p><div class="gl-lb">Tools</div><div class="gl-tags">${it.tools.map(t => `<span>${t}</span>`).join('')}</div><div class="gl-act">${it.link ? `<a class="p" href="${it.link}" target="_blank" rel="noopener">Buka proyek</a>` : ''}${it.impact && it.impact.halaman ? `<a class="${it.link ? 'o' : 'p'}" href="${it.impact.halaman}">${it.impact.halamanLabel || 'Baca selengkapnya'}</a>` : ''}<button class="o gl-share" type="button">Bagikan</button><button class="o gl-close">Tutup</button></div><div class="gl-nav"><button data-n="-1">‹ Sebelumnya</button><span>${i + 1} / ${ITEMS.length}</span><button data-n="1">Berikutnya ›</button></div></div>`;
    pn.querySelector('.gl-x').onclick = closeD; pn.querySelector('.gl-close').onclick = closeD;
    pn.querySelectorAll('[data-n]').forEach(b => b.onclick = () => step(+b.dataset.n));
    let si = 0; const mEl = pn.querySelector('.gl-m'), scap = pn.querySelector('.gl-scap'), dots = pn.querySelectorAll('.gl-dots i');
    const cap = () => { scap.textContent = sl[si].cap || ''; scap.style.display = sl[si].cap ? '' : 'none'; };
    const show = k => { si = (k + sl.length) % sl.length; mEl.style.opacity = 0; setTimeout(() => { mEl.innerHTML = mediaHtml(sl[si], it.t); mEl.style.opacity = 1; }, 120); dots.forEach((d, j) => d.classList.toggle('on', j === si)); cap(); };
    cap();
    pn.querySelectorAll('.gl-sl').forEach(b => b.onclick = () => { sfx.tick(); show(si + (b.classList.contains('r') ? 1 : -1)); });
    dots.forEach((d, j) => d.onclick = () => { sfx.tick(); show(j); });
    const pvEl = pn.querySelector('.gl-pv'); let sx = null; pvEl.onpointerdown = e => { sx = e.clientX; };
    pvEl.onpointerup = e => { if (sx !== null && sl.length > 1 && Math.abs(e.clientX - sx) > 40) { sfx.tick(); show(si + (e.clientX < sx ? 1 : -1)); } sx = null; };
    pn.scrollTop = 0;
    const sh = pn.querySelector('.gl-share');
    sh.onclick = async () => {
      const url = location.href.split('#')[0] + '#' + SLUGS[i]; sfx.tick();
      try { if (navigator.share && matchMedia('(hover:none)').matches) await navigator.share({ title: it.t + ' — Bambang Istijab', text: it.t, url }); else { await copyText(url); toast('Link karya disalin'); } }
      catch (err) { if (err && err.name === 'AbortError') return; try { await copyText(url); toast('Link karya disalin'); } catch (e2) { toast(url, 5000); } }
      window.dispatchEvent(new CustomEvent('track', { detail: { name: 'bagikan/' + SLUGS[i], title: it.t } }));
    };
    try { history.replaceState(null, '', '#' + SLUGS[i]); } catch (err) { /* abaikan */ } document.title = it.t + ' — Bambang Istijab';
    window.dispatchEvent(new CustomEvent('track', { detail: { name: 'karya/' + SLUGS[i], title: it.t } }));
    if (!md.classList.contains('open')) setTimeout(() => { const x = pn.querySelector('.gl-x'); if (x) x.focus({ preventScroll: true }); }, 80);
  }
  const clearHash = () => { try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* abaikan */ } document.title = TITLE0; };
  async function copyText(s) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s);
    const ta = document.createElement('textarea'); ta.value = s; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); if (!ok) throw new Error('copy');
  }
  let toastT = 0; const toastEl = document.createElement('div'); toastEl.className = 'gl-toast'; toastEl.setAttribute('role', 'status'); el.appendChild(toastEl);
  function toast(msg, ms = 2200) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), ms); }
  /* ---- zoom gambar di detail karya: ketuk gambar -> layar penuh; cubit / roda mouse / ketuk dua kali untuk zoom, geser untuk menggeser ---- */
  const zm = document.createElement('div'); zm.className = 'gl-zm'; zm.setAttribute('role', 'dialog'); zm.setAttribute('aria-label', 'Zoom gambar');
  zm.innerHTML = '<button class="gl-zmx" type="button" aria-label="Tutup zoom">✕</button><img alt=""><p class="gl-zmh">Ketuk dua kali atau cubit untuk zoom</p>'; el.appendChild(zm);
  const zmi = zm.querySelector('img'), lp = new Map(); let lz = { s: 1, x: 0, y: 0 }, zmOn = false, lpd = 0, lastTap = 0, zmMoved = false, lx0 = 0, ly0 = 0;
  const zmApply = () => { zmi.style.transform = 'translate3d(' + lz.x.toFixed(1) + 'px,' + lz.y.toFixed(1) + 'px,0) scale(' + lz.s.toFixed(3) + ')'; };
  const zmClamp = () => {
    const mx = Math.max(0, (zmi.offsetWidth * lz.s - zm.clientWidth) / 2), my = Math.max(0, (zmi.offsetHeight * lz.s - zm.clientHeight) / 2);
    lz.x = clamp(lz.x, -mx, mx); lz.y = clamp(lz.y, -my, my); if (lz.s <= 1.001) { lz.x = 0; lz.y = 0; }
  };
  const zmZoomAt = (cx, cy, ns) => {
    ns = clamp(ns, 1, 5); const r = zm.getBoundingClientRect(), px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2, k = ns / lz.s;
    lz.x = px - (px - lz.x) * k; lz.y = py - (py - lz.y) * k; lz.s = ns; zmClamp(); zmApply();
  };
  function openZoom(src, alt) { zmi.src = src; zmi.alt = alt || ''; lz = { s: 1, x: 0, y: 0 }; zmApply(); zm.classList.add('on'); zmOn = true; zm.querySelector('.gl-zmx').focus({ preventScroll: true }); }
  function closeZoom() { zm.classList.remove('on'); zmOn = false; lp.clear(); }
  zm.querySelector('.gl-zmx').addEventListener('click', closeZoom);
  zm.addEventListener('pointerdown', e => {
    if (e.target.closest('.gl-zmx')) return; lp.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (lp.size === 2) { const [a, b] = [...lp.values()]; lpd = Math.hypot(a.x - b.x, a.y - b.y); } else { lpd = 0; zmMoved = false; lx0 = e.clientX; ly0 = e.clientY; }
  });
  zm.addEventListener('pointermove', e => {
    const p = lp.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (Math.hypot(e.clientX - lx0, e.clientY - ly0) > 8) zmMoved = true;
    if (lp.size === 2) { const [a, b] = [...lp.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (lpd) zmZoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, lz.s * d / lpd); lpd = d; zmMoved = true; }
    else if (lz.s > 1.001) { lz.x += dx; lz.y += dy; zmClamp(); zmApply(); }
  });
  const zmUp = e => {
    if (!lp.has(e.pointerId)) return; lp.delete(e.pointerId); lpd = 0;
    if (zmMoved || lp.size) return; const now = performance.now();
    if (now - lastTap < 300) { zmZoomAt(e.clientX, e.clientY, lz.s > 1.2 ? 1 : 2.6); lastTap = 0; } else { lastTap = now; if (e.target === zm) closeZoom(); }   // ketuk latar = tutup
  };
  zm.addEventListener('pointerup', zmUp); zm.addEventListener('pointercancel', e => { lp.delete(e.pointerId); lpd = 0; });
  zm.addEventListener('wheel', e => { e.preventDefault(); zmZoomAt(e.clientX, e.clientY, lz.s * Math.exp(-e.deltaY * .0015)); }, { passive: false });
  document.addEventListener('keydown', e => { if (!zmOn) return; e.stopPropagation(); if (e.key === 'Escape') closeZoom(); }, true);   // tangkap tombol lebih dulu supaya Esc hanya menutup zoom
  let pdx = 0, pdy = 0; pn.addEventListener('pointerdown', e => { pdx = e.clientX; pdy = e.clientY; }, true);
  pn.addEventListener('click', e => { const im = e.target.closest && e.target.closest('.gl-m img'); if (!im || Math.hypot(e.clientX - pdx, e.clientY - pdy) > 8) return; openZoom(im.currentSrc || im.src, im.alt); });
  function openD(i) {   // kamera terbang mendekat ke frame, baru panel muncul
    if (mode === 'zoom') return;
    mode = 'zoom'; fi = i; idle = 0; sfx.click(); sfx.zoom(); vib(8); tipHide();
    const p1 = new THREE.Vector3(), l1 = new THREE.Vector3(); targetPose(i, p1, l1);
    go(p1, l1, () => { fill(i); md.classList.add('open'); sfx.open(); });
  }
  function step(n) {    // sebelumnya / berikutnya (3D maupun daftar)
    if (!md.classList.contains('open')) return;
    fi = (fi + n + ITEMS.length) % ITEMS.length; fill(fi); sfx.tick(); vib(6);
    pn.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    if (mode === 'zoom' && !listOn) { const p1 = new THREE.Vector3(), l1 = new THREE.Vector3(); targetPose(fi, p1, l1); go(p1, l1); }
  }
  function closeD() {   // panel tutup; di 3D kamera mundur ke posisi semula
    const wasOpen = md.classList.contains('open');
    if (wasOpen) { md.classList.remove('open'); clearHash(); sfx.close(); vib(6); pn.querySelectorAll('video').forEach(v => v.pause()); }
    if (tour) { if (wasOpen) tourDwell(); return; }
    if (mode !== 'zoom') { idle = 0; return; }
    const p1 = new THREE.Vector3(), l1 = new THREE.Vector3(); normalPose(p1, l1);
    go(p1, l1, () => { mode = 'free'; anim = null; idle = 0; }, .8);
  }

  /* ---- mode daftar, lompat zona, tur, malam, gyro ---- */
  const openList = i => { fi = i; sfx.click(); fill(i); md.classList.add('open'); sfx.open(); };
  function setList(on) {
    listOn = on; el.classList.toggle('listing', on); listEl.classList.toggle('open', on); $('[data-a=list]').textContent = on ? '3D' : 'Daftar';
    if (on) { if (tour) stopTour(true); if (mode === 'zoom') { md.classList.remove('open'); mode = 'free'; anim = null; } listEl.scrollTop = 0; listEl.tabIndex = 0; setTimeout(() => listEl.focus({ preventScroll: true }), 60); }
  }
  (function buildList() {
    const zl = []; ITEMS.forEach((it, i) => { const z = zoneOf(it); let g = zl.find(x => x.z === z); if (!g) zl.push(g = { z, ids: [] }); g.ids.push(i); });
    const tc = {}; ITEMS.forEach(it => (it.tools || []).forEach(x => { tc[x] = (tc[x] || 0) + 1; }));
    const tl = Object.keys(tc).filter(k => tc[k] >= 2).sort((a, b) => tc[b] - tc[a]).slice(0, 8);
    const toolRow = tl.length ? `<div class="gl-lfr"><span class="gl-lfl">Tools</span>${tl.map(x => `<button data-tool="${x}">${x}</button>`).join('')}</div>` : '';
    listEl.innerHTML = `<div class="gl-lf"><button class="on" data-f="">Semua</button>${zl.map((g, k) => `<button data-f="${k}">${g.z}</button>`).join('')}</div>${toolRow}<p class="gl-empty" hidden>Belum ada karya dengan filter ini.</p>` + zl.map((g, k) => `<section class="gl-lz" data-z="${k}"><h3>${String(k + 1).padStart(2, '0')} ${g.z}<small>${g.ids.length} karya</small></h3><div class="gl-grid">${g.ids.map(i => { const it = ITEMS[i], bd = [it.fav ? '★ Unggulan' : '', slidesOf(it).some(isVid) ? '▶ Video' : ''].filter(Boolean).join(' · '); return `<button class="gl-card" data-i="${i}" data-tools="${(it.tools || []).join('|')}"><div class="ci"><img loading="lazy" decoding="async" src="${mainSrc(it) || it._thumb}" alt="${it.t}">${bd ? `<i>${bd}</i>` : ''}</div><b>${it.t}</b><span>${it.c} · ${it.y}</span></button>`; }).join('')}</div></section>`).join('');
    let fz = '', ft = '';
    const applyFilter = () => {
      let any = 0;
      listEl.querySelectorAll('.gl-lz').forEach(sc2 => {
        let vis = 0; sc2.querySelectorAll('.gl-card').forEach(c => { const ok = !ft || (c.dataset.tools || '').split('|').includes(ft); c.style.display = ok ? '' : 'none'; if (ok) vis++; });
        const zoneOk = !fz || sc2.dataset.z === fz, show = zoneOk && vis > 0; sc2.style.display = show ? '' : 'none'; if (show) any++;
        const sm = sc2.querySelector('h3 small'); if (sm) sm.textContent = vis + ' karya';
      });
      listEl.querySelector('.gl-empty').hidden = any > 0;
    };
    listEl.onclick = e => {
      const c = e.target.closest('.gl-card'); if (c) { openList(+c.dataset.i); return; }
      const z = e.target.closest('[data-f]'), tb = e.target.closest('[data-tool]'); if (!z && !tb) return; sfx.tick();
      if (z) { fz = z.dataset.f; listEl.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === z)); }
      else { ft = ft === tb.dataset.tool ? '' : tb.dataset.tool; listEl.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x.dataset.tool === ft)); }
      applyFilter(); listEl.scrollTop = 0;
    };
    const zs = []; ITEMS.forEach((it, i) => { const z = zoneOf(it); if (!zs.some(x => x.z === z)) zs.push({ z, i }); });
    zonesEl.innerHTML = zs.map(x => `<button data-i="${x.i}">${x.z}</button>`).join('');
    zonesEl.onclick = e => { const b = e.target.closest('button'); if (b) flyTo(+b.dataset.i); };
  })();
  function flyTo(i) {   // terbang ke zona
    if (mode !== 'free' || introT < 1 || listOn) return;
    const d = wrap(ths[i] - .35 - phi); tw = { t: 0, dur: clamp(Math.abs(d) / 2.2 + .8, .9, 2.6), p0: phi, d, y0: yaw, pt0: pitch }; idle = 0; sfx.zoom();
  }
  const tourList = () => {
    const all = ITEMS.map((_, i) => i); let l = all.filter(i => ITEMS[i].fav);
    if (!l.length) { const r = all.filter(i => mainSrc(ITEMS[i]) || slidesOf(ITEMS[i]).length), n = Math.min(10, r.length); l = r.length <= 10 ? r : Array.from({ length: n }, (_, k) => r[Math.floor(k * r.length / n)]); }
    return l;
  };
  function tourGo(k) {
    if (!tour) return; tour.k = k; const i = tour.list[k], it = ITEMS[i]; fi = i;
    tourEl.innerHTML = `<small>Tur ${k + 1} / ${tour.list.length}</small><b>${it.t}</b><span>${it.c} · ${it.y}</span><div class="gl-tbar"><i></i></div><div class="gl-tb"><button class="p" data-t="detail">Lihat detail</button><button data-t="next">Lewati</button><button data-t="stop">Selesai</button></div>`;
    const p1 = new THREE.Vector3(), l1 = new THREE.Vector3(); targetPose(i, p1, l1); sfx.zoom(); go(p1, l1, tourDwell, 1.5);
  }
  function tourDwell() {
    if (!tour) return; const bar = tourEl.querySelector('.gl-tbar i');
    if (bar) { bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth; bar.style.transition = 'width 4.4s linear'; bar.style.width = '100%'; }
    clearTimeout(tour.timer); tour.timer = setTimeout(tourNext, 4400);
  }
  function tourNext() { if (tour) tour.k + 1 < tour.list.length ? tourGo(tour.k + 1) : stopTour(); }
  function startTour() {
    if (mode !== 'free' || introT < 1 || listOn) return;
    tour = { list: tourList(), k: 0, timer: 0 }; mode = 'zoom'; el.classList.add('touring'); $('[data-a=tour]').textContent = 'Stop'; sfx.click(); tourGo(0);
  }
  function stopTour(now) {
    if (!tour) return; clearTimeout(tour.timer); tour = null; el.classList.remove('touring'); $('[data-a=tour]').textContent = 'Tur'; md.classList.remove('open');
    if (now) { mode = 'free'; anim = null; return; }
    const p1 = new THREE.Vector3(), l1 = new THREE.Vector3(); normalPose(p1, l1); go(p1, l1, () => { mode = 'free'; anim = null; idle = 0; }, 1);
  }
  tourEl.onclick = e => {
    const b = e.target.closest('button'); if (!b || !tour) return; const a = b.dataset.t;
    if (a === 'stop') stopTour(); else if (a === 'next') { clearTimeout(tour.timer); tourNext(); } else if (a === 'detail') { clearTimeout(tour.timer); fill(fi); md.classList.add('open'); sfx.open(); }
  };
  function setNight(on) {
    night = on; el.classList.toggle('night', on); document.documentElement.dataset.theme = on ? 'dark' : 'light'; try { localStorage.setItem('bi-theme', on ? 'dark' : 'light'); } catch (err) { /* abaikan */ } document.dispatchEvent(new Event('theme:change')); $('[data-a=night]').textContent = on ? 'Siang' : 'Malam';
    const bg = on ? 0x0b0d12 : 0xe4e3df; sc.background.set(bg); sc.fog.color.set(bg);
    hemi.intensity = on ? AMB * .3 : AMB; hemi.color.set(on ? 0x9fb0ff : 0xffffff); hemi.groundColor.set(on ? 0x151821 : 0xd0d0cc);
    floor.material.color.set(on ? 0x14161c : 0xc9c8c3); ceil.material.color.set(on ? 0x161a22 : 0xdcdbd7); if (ceil2) ceil2.material.color.copy(ceil.material.color);
    lightMats.forEach(([m, o]) => { m.opacity = Math.min(1, o * (on ? 2.4 : 1)); }); shMats.forEach(m => { m.opacity = on ? .55 : .3; });
    signMats.forEach(m => m.color.set(on ? 0xf1f1ef : 0x111111)); plqMats.forEach(m => m.color.set(on ? 0xeeeeee : 0x222222)); dustMat.opacity = on ? .95 : .55;
  }
  let ga = null, gb = null;   // gyroscope: gerakkan HP buat melihat sekitar
  const onOri = e => {
    if (e.alpha == null || mode === 'zoom' || listOn) return;
    if (ga !== null) { yaw += wrap((e.alpha - ga) * Math.PI / 180); const port = screen.orientation ? Math.abs(screen.orientation.angle) % 180 === 0 : Math.abs(window.orientation || 0) !== 90; if (port) pitch = clamp(pitch + (e.beta - gb) * Math.PI / 180, -.6, .6); idle = 0; }
    ga = e.alpha; gb = e.beta;
  };
  const gyroOff = () => { gyroOn = false; removeEventListener('deviceorientation', onOri); $('[data-a=gyro]').classList.add('off'); };
  if (LITE && 'DeviceOrientationEvent' in window) $('[data-a=gyro]').hidden = false;
  md.addEventListener('click', e => { if (e.target === md) closeD(); });
  /* geser di panel detail (HP): tarik ke bawah = tutup, geser kiri/kanan = karya sebelumnya/berikutnya */
  { let sx = 0, sy = 0, lock = '', dy = 0, inPv = false, on = false;
    pn.addEventListener('touchstart', e => { if (e.touches.length !== 1) { on = false; return; } const t = e.touches[0]; sx = t.clientX; sy = t.clientY; lock = ''; dy = 0; on = true; inPv = !!e.target.closest('.gl-pv'); }, { passive: true });
    pn.addEventListener('touchmove', e => {
      if (!on) return; const t = e.touches[0], mx = t.clientX - sx, my = t.clientY - sy;
      if (!lock) { if (Math.abs(mx) < 10 && Math.abs(my) < 10) return; lock = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'; if (lock === 'y' && (my < 0 || pn.scrollTop > 0 || innerWidth > 640)) lock = 'n'; if (lock === 'y') pn.style.transition = 'none'; }
      if (lock === 'y') { e.preventDefault(); dy = Math.max(0, my); pn.style.transform = 'translateY(' + (dy * .92).toFixed(1) + 'px)'; }
    }, { passive: false });
    const end = e => {
      if (!on) return; on = false; const t = e.changedTouches && e.changedTouches[0], mx = t ? t.clientX - sx : 0;
      if (lock === 'y') { pn.style.transition = ''; pn.style.transform = ''; if (dy > 90) closeD(); }
      else if (lock === 'x' && !inPv && Math.abs(mx) > 60) step(mx < 0 ? 1 : -1);
      lock = '';
    };
    pn.addEventListener('touchend', end); pn.addEventListener('touchcancel', end);
  }
  const tip = document.createElement('div'); tip.className = 'gl-tip'; el.appendChild(tip);
  const tipShow = (txt, x, y) => { if (!txt) { tip.style.opacity = 0; return; } if (tip.textContent !== txt) tip.textContent = txt; tip.style.transform = 'translate3d(' + Math.min(x + 16, innerWidth - 280) + 'px,' + (y + 18) + 'px,0)'; tip.style.opacity = 1; };
  function tipHide() { tip.style.opacity = 0; }

  /* ---- input ---- */
  let dn = false, mvd = 0, px = 0, py = 0, lastMoveT = 0;
  cv.addEventListener('pointerdown', e => { if (mode === 'zoom' || introT < 1) return; tw = null; snap = null; snapArm = false; yv = 0; dn = true; mvd = 0; px = e.clientX; py = e.clientY; idle = 0; lastMoveT = performance.now(); if (e.pointerType !== 'mouse') hov = hit(e.clientX, e.clientY); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (dn) {
      const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; mvd += Math.abs(dx) + Math.abs(dy); idle = 0;
      if (mvd > 6) { yaw += dx * .005; pitch = clamp(pitch + dy * .004, -.6, .6); cv.classList.add('drag'); const n = performance.now(), dtm = Math.max(8, n - lastMoveT) / 1000; lastMoveT = n; yv = clamp(yv * .5 + dx * .005 / dtm * .5, -3.5, 3.5); if (hov >= 0) { hov = -1; tipHide(); } }
    } else if (e.pointerType === 'mouse') { hov = hit(e.clientX, e.clientY); cv.classList.toggle('hov', hov >= 0); tipShow(hov >= 0 ? ITEMS[hov].t : '', e.clientX, e.clientY); }
  });
  cv.addEventListener('pointerup', e => { const was = dn; dn = false; cv.classList.remove('drag'); if (performance.now() - lastMoveT > 90) yv = 0; if (e.pointerType !== 'mouse') hov = -1; if (was && mvd <= 6) { const i = hit(e.clientX, e.clientY); if (i >= 0) openD(i); } });
  cv.addEventListener('pointercancel', () => { dn = false; hov = -1; cv.classList.remove('drag'); });
  cv.addEventListener('pointerleave', () => { if (!dn) { hov = -1; tipHide(); cv.classList.remove('hov'); } });
  el.addEventListener('wheel', e => {
    e.stopPropagation(); if (listOn || md.classList.contains('open') || mode === 'zoom') return;
    e.preventDefault(); tw = null; snap = null; vel = clamp(vel + e.deltaY * .004, -1.2, 1.2); idle = 0;
  }, { passive: false });

  const hb = (sel, v) => {
    const b = $(sel), on = e => { e.preventDefault(); hold = v; idle = 0; try { b.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ } }, off = () => { hold = 0; };
    b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, off)); b.addEventListener('contextmenu', e => e.preventDefault());
  };
  addEventListener('blur', () => { hold = 0; });
  const inText = n => { const x = n && n.nodeType === 3 ? n.parentNode : n; return !!(x && x.closest && x.closest('.gl-in')); };
  el.addEventListener('selectstart', e => { if (!inText(e.target)) e.preventDefault(); });   // iOS/Android: tidak ada blok teks saat menekan tombol
  el.addEventListener('contextmenu', e => { if (!inText(e.target)) e.preventDefault(); });
  hb('[data-a=fwd]', 1); hb('[data-a=back]', -1);
  $('[data-a=auto]').onclick = e => { sfx.tick(); auto = !auto; e.currentTarget.textContent = 'Auto: ' + (auto ? 'On' : 'Off'); };
  $('[data-a=music]').onclick = e => { musicOn = !musicOn; sfx.set(musicOn); sfx.tick(); e.currentTarget.classList.toggle('off', !musicOn); musicOn ? music.start() : music.stop(); };
  $('[data-a=kontak]').onclick = () => { sfx.tick(); window.openModal && window.openModal(); };
  $('[data-a=list]').onclick = () => { sfx.tick(); setList(!listOn); };
  $('[data-a=tour]').onclick = () => tour ? stopTour() : startTour();
  $('[data-a=night]').onclick = () => { sfx.tick(); setNight(!night); };
  $('[data-a=more]').onclick = () => $('.gl-btns').classList.toggle('open');
  $('.gl-sec').addEventListener('click', e => { if (e.target.closest('button')) $('.gl-btns').classList.remove('open'); });   // menu Opsi menutup setelah dipilih
  $('[data-a=gyro]').onclick = async e => {
    sfx.tick(); const b = e.currentTarget;
    if (gyroOn) { gyroOff(); return; }
    try { if (typeof DeviceOrientationEvent.requestPermission === 'function' && await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch (err) { return; }
    ga = gb = null; gyroOn = true; addEventListener('deviceorientation', onOri); b.classList.remove('off');
  };
  $('[data-a=exit]').onclick = exit;

  const kd = e => {
    if (e.key === 'Escape') { if (md.classList.contains('open')) closeD(); else if (tour) stopTour(); else if (mode === 'zoom') closeD(); else if (listOn) setList(false); else if (!document.getElementById('requestModal')?.classList.contains('open')) exit(); return; }
    if (md.classList.contains('open')) { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); return; }
    if (mode === 'zoom' || listOn) return;
    const k = e.key; idle = 0; tw = null;
    if (k === 'ArrowUp' || k === 'w') { hold = 1; e.preventDefault(); }
    else if (k === 'ArrowDown' || k === 's') { hold = -1; e.preventDefault(); }
    else if (k === 'ArrowLeft') { yaw += .15; e.preventDefault(); }
    else if (k === 'ArrowRight') { yaw -= .15; e.preventDefault(); }
  };
  const ku = e => { if (['ArrowUp', 'ArrowDown', 'w', 's'].includes(e.key)) hold = 0; };

  /* ---- loop ---- */
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((t - last) / 1000, .05); last = t; idle += dt;
    if (listOn) return;
    const tt = t / 1000;
    if (ready && introT < 1) {   // intro sinematik: fade dari gelap + kamera turun
      if (!faded) { faded = true; fade.style.transition = 'opacity .9s cubic-bezier(.22,1,.36,1)'; fade.style.opacity = 0; sfx.swell(); }
      introT = Math.min(1, introT + dt / 2.1); cam.fov = baseFov + (1 - ease(introT)) * 14; cam.updateProjectionMatrix();
    }
    strip.rotation.y = tt * .35;
    const dp = dgeo.attributes.position.array;
    for (let i = 0; i < dcount; i++) { const j = i * 3; dp[j + 1] += (.05 + Math.sin(tt * .5 + dph[i]) * .04) * dt; dp[j] += Math.sin(tt * .3 + dph[i] * 2) * .06 * dt; if (dp[j + 1] > 5.8) dp[j + 1] = .4; }
    dgeo.attributes.position.needsUpdate = true;
    if (mode === 'free') {
      if (hold) idle = 0;
      if (tw) { snap = null; snapArm = false; tw.t += dt / tw.dur; const k = ease(Math.min(tw.t, 1)); phi = tw.p0 + tw.d * k; yaw = tw.y0 * (1 - k); pitch = tw.pt0 * (1 - k); idle = 0; if (tw.t >= 1) tw = null; }
      else {
        if (snap) { snap.t += dt / snap.dur; phi = snap.p0 + snap.d * ease(Math.min(snap.t, 1)); if (snap.t >= 1) snap = null; }
        else phi += hold * .22 * dt + vel * dt;
        vel *= Math.exp(-dt * 4);
        if (!dn && yv) { yaw += yv * dt; yv *= Math.exp(-dt * 5); if (Math.abs(yv) < .02) yv = 0; }   // inersia geser pandangan
        if (Math.abs(vel) > .15 || hold) { snapArm = true; snap = null; }
        else if (snapArm && !dn && !snap && Math.abs(vel) < .06 && !yv) {   // setelah meluncur, menempel halus ke frame terdekat
          snapArm = false; let bi = 0, bd = 9; for (let i = 0; i < ths.length; i++) { const d = Math.abs(wrap(ths[i] - .35 - phi)); if (d < bd) { bd = d; bi = i; } }
          const d = wrap(ths[bi] - .35 - phi); if (Math.abs(d) > .012) snap = { t: 0, dur: clamp(Math.abs(d) * 3 + .3, .3, .7), p0: phi, d };
        }
        if (auto && idle > 2.5 && !hold) { phi += .07 * dt; const k = Math.min(1, dt * .9); yaw -= yaw * k; pitch -= pitch * k; }
      }
    }
    if (anim) { anim.t += dt / anim.dur; const k = ease(Math.min(anim.t, 1)); P.lerpVectors(anim.p0, anim.p1, k); Lk.lerpVectors(anim.l0, anim.l1, k); if (anim.t >= 1) { const d = anim.done; anim = null; d && d(); } }
    else if (mode === 'free') normalPose(P, Lk);
    cam.position.copy(P); cam.lookAt(Lk);
    pick.forEach(m => {
      const g = m.parent, i = m.userData.i, s = g.scale.x + ((i === hov ? 1.04 : 1) - g.scale.x) * Math.min(1, dt * 10); g.scale.setScalar(s);
      // karya yang dekat kamera menyala pelan, yang jauh sedikit meredup -> mata terarah ke yang sedang dilihat
      const k = mode === 'zoom' ? (i === fi ? 1 : 0) : clamp(1 - Math.abs(wrap(ths[i] - phi)) / .75, 0, 1), tg = .8 + .2 * k * k * (3 - 2 * k) + (i === hov ? .07 : 0);
      const c = m.material.color, nv = c.r + (tg - c.r) * Math.min(1, dt * 4); if (Math.abs(nv - c.r) > .002) c.setScalar(nv);
    });
    pumpT += dt; if (pumpT > .5) { pumpT = 0; pump(); }
    cntT += dt; if (cntT > .12) {   // penghitung posisi di lorong: nomor frame terdekat + cincin progres
      cntT = 0; let bi = 0, bd = 9; for (let i = 0; i < ths.length; i++) { const d = Math.abs(wrap(ths[i] - phi)); if (d < bd) { bd = d; bi = i; } }
      const pr = (((phi % 6.2832) + 6.2832) % 6.2832) / 6.2832, key = bi + ':' + Math.round(pr * 100);
      if (key !== cntKey) { cntKey = key; cNum.textContent = String(bi + 1).padStart(2, '0'); cZone.textContent = zoneOf(ITEMS[bi]); cRing.style.strokeDashoffset = (75.4 * (1 - pr)).toFixed(1); }
    }
    if (rd) rd.render(sc, cam);
  }

  function exit() {
    md.classList.remove('open'); clearHash(); closeZoom(); pn.querySelectorAll('video').forEach(v => v.pause()); if (tour) stopTour(true); setList(false); tw = null; gyroOff(); mode = 'free'; anim = null; el.classList.remove('open'); music.stop();
    document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku);
    setTimeout(() => { if (!el.classList.contains('open')) cancelAnimationFrame(raf); }, 950);
    cb && cb();
  }
  /* ---- siapkan GPU lebih dulu (kompilasi shader + unggah tekstur placeholder) supaya frame pertama tidak tersendat ---- */
  if (rd) {
    try { sc.updateMatrixWorld(true); if (rd.compileAsync) await rd.compileAsync(sc, cam); else rd.compile(sc, cam); } catch (err) { /* abaikan */ }
    const maps = new Set(); sc.traverse(o => { if (o.material && o.material.map) maps.add(o.material.map); });
    let k = 0; for (const m of maps) { try { rd.initTexture(m); } catch (err) { /* abaikan */ } if (++k % 4 === 0) await yieldTurn(); }
  }
  return {
    open(onClose, focus, detail) {
      cb = onClose; mode = 'free'; anim = null; tw = null; idle = 3; hold = 0; sfx.set(musicOn); introT = 0; faded = false; fade.style.transition = 'none'; fade.style.opacity = 1; vel = 0; yaw = 0; pitch = 0; last = performance.now();
      const fk = focus ? String(focus).toLowerCase() : '';
      const fi = !focus ? -1 : (() => { let k = ITEMS.findIndex(it => it.t === focus || it.c === focus); if (k < 0) k = ITEMS.findIndex(it => (it.t || '').toLowerCase().includes(fk)); return k; })();
      if (fi >= 0) {
        // taruh kamera sedikit di belakang frame, lalu hadap ke frame
        phi = ths[fi] - .2;
        const r = (ths[fi] > -1 && slotR[fi]) || RM, C = [RM * Math.sin(phi), RM * Math.cos(phi)];
        const dx = r * Math.sin(ths[fi]) - C[0], dz = r * Math.cos(ths[fi]) - C[1];
        const a = Math.atan2(-dz, dx) - Math.atan2(Math.sin(phi), Math.cos(phi));
        yaw = Math.atan2(Math.sin(a), Math.cos(a)); idle = -5;
      }
      if (!ready) {   // layar muat hanya menunggu beberapa karya terdekat; sisanya menyusul di latar
        const near = pend.filter(p => !p.st).sort((a, b) => Math.abs(wrap(ths[a.i] - phi)) - Math.abs(wrap(ths[b.i] - phi))).slice(0, LITE ? 3 : 4);
        near.forEach(p => { p.first = true; }); totalImg = near.length; loadedImg = 0; loadTxt(); if (!totalImg) markReady(); else setTimeout(markReady, 1100);
      }
      { const dk = document.documentElement.dataset.theme === 'dark'; if (dk !== night) setNight(dk); }
      window.dispatchEvent(new CustomEvent('track', { detail: { name: 'galeri-buka', title: 'Galeri' } }));
      if (detail && fi >= 0) setTimeout(() => { if (listOn || noGL) openList(fi); else if (mode === 'free') openD(fi); }, noGL ? 400 : 1600);   // link langsung ke satu karya
      else { let seen = false; try { seen = localStorage.getItem('bi-hint') === '1'; } catch (err) { /* abaikan */ }
        if (!seen) { setTimeout(() => { if (!md.classList.contains('open')) { toast(matchMedia('(hover:none)').matches ? 'Geser untuk melihat sekeliling · tahan ‹ › untuk berjalan · ketuk karya untuk detail' : 'Geser untuk memutar · scroll atau tahan ↑ untuk maju · klik karya untuk detail', 6000); try { localStorage.setItem('bi-hint', '1'); } catch (err) { /* abaikan */ } } }, noGL ? 900 : 3400); } }
      $('[data-a=music]').classList.toggle('off', !musicOn); if (musicOn) music.start();
      if (noGL) { markReady(); introT = 1; fade.style.opacity = 0; setList(true); } else { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
      document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
      void el.offsetWidth; requestAnimationFrame(() => { el.classList.add('open'); pump(); });   // reflow dulu supaya transisi masuk benar-benar jalan
    }
  };
}

let G = null, P = null;
export function prewarm() { return P || (P = init().then(g => (G = g)).catch(err => { P = null; throw err; })); }   // siapkan scene di latar (idle) sebelum dibuka
export const isReady = () => !!G;
export async function openGallery({ onClose, focus, detail } = {}) { eager = true; const g = G || await prewarm(); g.open(onClose, focus, detail); }