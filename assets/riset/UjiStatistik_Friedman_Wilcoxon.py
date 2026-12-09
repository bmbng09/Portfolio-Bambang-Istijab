/* halaman.css - gaya bersama untuk halaman riset.html dan studi-kasus-yupp.html (tema terang/gelap ikut portfolio) */
:root{--bg:#f1f1ef;--panel:#fff;--ink:#111;--mut:#5f5f5b;--line:#e3e2de;--acc:#b15f2c;--acc-s:rgba(177,95,44,.1);--ok:#2d6a4f;--ok-s:rgba(45,106,79,.12);--warn:#8a5a00;--warn-s:rgba(200,140,0,.14);color-scheme:light}
[data-theme=dark]{--bg:#0e1116;--panel:#161a21;--ink:#f1f1ef;--mut:#a5a59f;--line:rgba(255,255,255,.12);--acc:#e0915a;--acc-s:rgba(224,145,90,.14);--ok:#7bd3a4;--ok-s:rgba(123,211,164,.13);--warn:#f0c26b;--warn-s:rgba(240,194,107,.13);color-scheme:dark}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font-family:'Onest',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:var(--bg);color:var(--ink);line-height:1.65;font-size:16px;padding-bottom:env(safe-area-inset-bottom,0px)}
a{color:var(--acc);text-underline-offset:3px}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:2px solid var(--acc);outline-offset:3px;border-radius:6px}
img{max-width:100%;height:auto;display:block}

/* header */
.top{position:sticky;top:0;z-index:10;background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line);padding-top:env(safe-area-inset-top,0px)}
.top__in{max-width:920px;margin:0 auto;padding:.7rem 1.25rem;display:flex;align-items:center;gap:1rem}
.back{font-weight:600;color:var(--ink);text-decoration:none;font-size:.95rem}
.back:hover{color:var(--acc)}
.top__nav{margin-left:auto;display:flex;gap:1rem;font-size:.9rem}
.top__nav a{color:var(--mut);text-decoration:none}
.top__nav a:hover,.top__nav a[aria-current]{color:var(--ink)}
.theme{border:1px solid var(--line);background:var(--panel);color:var(--ink);width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:1rem;line-height:1}

/* layout */
main{max-width:920px;margin:0 auto;padding:2.5rem 1.25rem 4rem}
section{margin-top:3.25rem}
h1{font-size:clamp(1.9rem,5vw,3rem);line-height:1.12;letter-spacing:-.02em;font-weight:700;margin:.6rem 0 1rem}
h2{font-size:clamp(1.3rem,3vw,1.7rem);line-height:1.25;letter-spacing:-.01em;font-weight:700;margin-bottom:.9rem}
h3{font-size:1.05rem;font-weight:650;margin:1.4rem 0 .4rem}
p{margin-bottom:.9rem;max-width:68ch}
.lead{font-size:1.15rem;color:var(--mut);max-width:60ch}
.eyebrow{display:inline-flex;align-items:center;gap:.5rem;font-size:.75rem;letter-spacing:.09em;text-transform:uppercase;font-weight:600;color:var(--acc)}
.eyebrow::before{content:'';width:7px;height:7px;border-radius:50%;background:var(--acc)}
.muted{color:var(--mut)}
.small{font-size:.86rem}

/* kartu, kpi, chips */
.card{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:1.25rem 1.35rem}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.8rem;margin:1.6rem 0 0}
.kpi{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:1rem 1.1rem}
.kpi b{display:block;font-size:1.75rem;line-height:1.15;letter-spacing:-.02em}
.kpi span{font-size:.82rem;color:var(--mut)}
.chips{display:flex;flex-wrap:wrap;gap:.45rem;margin:.6rem 0 0}
.chip{border:1px solid var(--line);background:var(--panel);border-radius:9999px;padding:.28rem .75rem;font-size:.8rem;color:var(--mut)}
.badge{display:inline-flex;align-items:center;gap:.4rem;border-radius:9999px;padding:.3rem .8rem;font-size:.78rem;font-weight:600;background:var(--warn-s);color:var(--warn)}
.badge--ok{background:var(--ok-s);color:var(--ok)}
.callout{border-left:3px solid var(--acc);background:var(--acc-s);border-radius:0 14px 14px 0;padding:1rem 1.2rem;margin:1.2rem 0}
.callout p:last-child{margin-bottom:0}
.authors{font-size:.95rem;color:var(--ink);margin:.4rem 0 0;max-width:none}
.aff{font-size:.8rem;color:var(--mut);max-width:none}

/* bar chart tanpa library */
.bars{display:flex;flex-direction:column;gap:.55rem;margin:1rem 0 .4rem}
.bar{display:grid;grid-template-columns:118px 1fr 58px;gap:.7rem;align-items:center;font-size:.92rem}
.bar__l{color:var(--ink)}
.bar__t{height:12px;border-radius:9999px;background:var(--line);overflow:hidden}
.bar__t i{display:block;height:100%;width:var(--w);background:var(--mut);opacity:.5;border-radius:9999px}
.bar.is-top .bar__t i{background:var(--acc);opacity:1}
.bar__v{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
.mini{display:inline-block;vertical-align:middle;width:64px;height:8px;border-radius:9999px;background:var(--line);overflow:hidden;margin-right:.5rem}
.mini i{display:block;height:100%;width:var(--w);background:var(--mut);opacity:.55}
.mini.top i{background:var(--acc);opacity:1}

/* tabel */
.tw{overflow-x:auto;border:1px solid var(--line);border-radius:16px;background:var(--panel);margin:1rem 0}
table{border-collapse:collapse;width:100%;font-size:.9rem;min-width:520px}
th,td{padding:.7rem .9rem;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
th{font-size:.74rem;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);font-weight:600;white-space:nowrap}
tr:last-child td{border-bottom:0}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}
.yes{color:var(--ok);font-weight:650}
.no{color:var(--mut)}
tr.hl td{background:var(--acc-s)}
code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.85em;background:var(--acc-s);padding:.1em .4em;border-radius:6px}

/* daftar, linimasa, gambar */
ul.list{margin:.4rem 0 1rem 1.15rem;max-width:68ch}
ul.list li{margin-bottom:.45rem}
.tl{list-style:none;border-left:2px solid var(--line);margin:1rem 0 1rem .4rem;padding-left:1.2rem}
.tl li{position:relative;margin-bottom:1rem}
.tl li::before{content:'';position:absolute;left:calc(-1.2rem - 6px);top:.5rem;width:10px;height:10px;border-radius:50%;background:var(--acc)}
.tl b{display:block;font-size:.85rem;color:var(--acc)}
figure{margin:1.2rem 0}
figure img{border-radius:14px;border:1px solid var(--line);width:100%}
figcaption{font-size:.84rem;color:var(--mut);margin-top:.5rem}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.btns{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1rem}
.btn{display:inline-flex;align-items:center;gap:.45rem;border-radius:9999px;padding:.7rem 1.2rem;font-weight:600;font-size:.92rem;text-decoration:none;border:1px solid var(--line);background:var(--panel);color:var(--ink)}
.btn--p{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.btn:hover{transform:translateY(-2px)}
.cite{font-size:.88rem;background:var(--panel);border:1px dashed var(--line);border-radius:14px;padding:.9rem 1.1rem;color:var(--mut);max-width:none}
footer{max-width:920px;margin:0 auto;padding:0 1.25rem 3rem}
.cta{background:var(--ink);color:var(--bg);border-radius:22px;padding:1.6rem 1.5rem}
.cta h2{margin-bottom:.4rem}
.cta p{color:inherit;opacity:.85}
.cta .btn{background:var(--bg);color:var(--ink);border-color:var(--bg)}
.foot{font-size:.8rem;color:var(--mut);margin-top:1.2rem}

@media(max-width:640px){
  .bar{grid-template-columns:92px 1fr 52px;gap:.5rem;font-size:.86rem}
  .cols{grid-template-columns:1fr}
  main{padding-top:1.8rem}
  section{margin-top:2.5rem}
  .top__nav a:not([aria-current]){display:none}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.btn:hover{transform:none}}
@media print{.top,.theme,.btns,.cta{display:none}body{background:#fff;color:#000}.card,.kpi,.tw{border-color:#ccc}}