/* Grafik Dashboard Keuangan DHJ.
 * Hanya mengubah tampilan grafik. Angka dibaca dari data yang sudah dimuat dashboard; tidak ada permintaan ke server.
 * Jika satu grafik gagal digambar, grafik aslinya tetap tampil.
 * Matikan sementara dengan membuka alamat web ditambah ?grafik=lama
 */
(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('grafik') === 'lama') return;

  const NS = 'http://www.w3.org/2000/svg';
  const BP = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const BL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HR = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  // [kunci data, nama, warna di latar putih, warna di latar biru tua, kelas]
  const STATUS = [
    ['sistem', 'GL sistem', '#0b9e76', '#1fb589', 'g1'], ['manual', 'GL manual', '#7c4df0', '#9b7bff', 'g2'],
    ['belum', 'Belum tercatat di GL', '#e0850b', '#d98a1a', 'g3'], ['close', 'SO sudah ditutup', '#8a94a8', '#a9b2c6', 'g4']];
  const TAGIHAN = '#1d4ed8', DP = '#f59e0b';

  const fx = (n, k) => n.toLocaleString('id-ID', { minimumFractionDigits: k, maximumFractionDigits: k });
  const mil = (n) => Math.abs(n) >= 1e9 ? 'Rp ' + fx(n / 1e9, 1) + ' miliar' : Math.abs(n) >= 1e6 ? 'Rp ' + fx(n / 1e6, 1) + ' juta' : 'Rp ' + fx(n, 0);
  const persen = (x) => fx(x * 100, 1) + '%';
  const naik = (x) => (x >= 0 ? '▲ ' : '▼ ') + persen(Math.abs(x));
  const bulanIni = () => { const n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2); };
  const nama = (k, pendek) => k.length === 7 ? (pendek ? BP : BL)[+k.slice(5) - 1] : +k.slice(8) + ' ' + (pendek ? BP : BL)[+k.slice(5, 7) - 1];

  const CSS = `
.umgr.gx-on{border:0!important;padding:0!important;overflow:visible!important;background:none!important}.umgr.gx-on>svg{display:none!important}
.gx{display:grid;grid-template-columns:minmax(250px,290px) minmax(0,1fr);gap:22px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#14163a}
.gx-p{background:#15157d;color:#fff;border-radius:18px;padding:22px 20px;display:flex;flex-direction:column;gap:16px;min-width:0}.gx-p .t{font-size:14px;color:#cfd3ff}.gx-p .v{font-size:27px;font-weight:800;letter-spacing:-.03em;line-height:1.15}
.gx-r{position:relative;width:172px;margin:0 auto}.umgr .gx .gx-r svg{display:block;min-width:0!important;max-width:100%!important;width:172px!important;height:172px!important;transform:rotate(-90deg)}.gx-r div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.gx-r b{font-size:29px;font-weight:800;letter-spacing:-.03em;line-height:1.1}.gx-r span{font-size:13px;color:#cfd3ff}
.gx-l{display:grid;gap:11px}.gx-l>div{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:1px 9px;align-items:center;font-size:14px}.gx-l i{width:12px;height:12px;border-radius:4px}.gx-l b{font-weight:800;white-space:nowrap}.gx-l small{grid-column:2/-1;font-size:13px;color:#cfd3ff}
.gx-c{min-width:0;display:flex;flex-direction:column}.gx-c h4{margin:0;font-size:21px;font-weight:800;letter-spacing:-.02em;line-height:1.25;color:#14163a}.gx-c .sub{margin:4px 0 12px;font-size:14.5px;color:#52607a}
.gx-k{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:13.5px;font-weight:600}.gx-k span{display:flex;align-items:center;gap:7px}.gx-k i{width:13px;height:13px;border-radius:4px}.gx-k i.g{height:0;width:20px;border-radius:0;border-top:2px dashed #14163a}
.gx-s{overflow-x:auto;padding:26px 0 4px;flex:1}.gx-pl{position:relative;display:grid;gap:var(--sela);min-width:var(--mw)}
.gx-b{position:relative;z-index:1;font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;display:block;border-radius:10px;min-width:0;transition:opacity .18s}.gx-b:focus-visible{outline:3px solid #7c4df0;outline-offset:2px}.gx-b.on .a{background:#e9ecfb}.gx-pl:has(.gx-b:hover) .gx-b:not(:hover){opacity:.38}
.gx-b .a{display:flex;flex-direction:column;justify-content:flex-end;height:270px;border-radius:10px}.gx-b .n{font-size:13px;font-weight:800;text-align:center;margin-bottom:5px;color:#14163a;white-space:nowrap}.gx-b .bt{display:flex;flex-direction:column;gap:2px;border-radius:8px 8px 3px 3px;overflow:hidden;width:min(100%,58px);margin:0 auto}
.gx .g1{background:linear-gradient(180deg,#14b88a,#0b8f6b)}.gx .g2{background:linear-gradient(180deg,#9166ff,#6d3fe6)}.gx .g3{background:#e0850b}.gx .g4{background:#8a94a8}
.gx-b .bl{font-size:13px;font-weight:700;text-align:center;margin-top:7px}.gx-b .bs{font-size:12px;color:#5f6980;text-align:center;white-space:nowrap;overflow:hidden}.gx-b .q{margin:5px auto 0;width:max-content;max-width:100%;font-size:12.5px;font-weight:800;border-radius:8px;padding:1px 7px;background:#e3f6ef;color:#076b4f}.gx-b .q.w{background:#efe9ff;color:#5426c4}
.gx-g{position:absolute;left:0;right:0;border-top:1px solid #e8ecf6;pointer-events:none}.gx-g.r{border-top:2px dashed #14163a;opacity:.55}.gx-n{font-size:13px;color:#5f6980;margin:8px 0 0}

#cash g.kk{transition:opacity .18s}#cash svg:has(g.kk:hover) g.kk:not(:hover){opacity:.4}#cash g.kk>text,#cash text.ka{paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
#cash.gh-dp rect.b{fill:${DP}!important}#cash.gh-dp rect.b[fill^="url"]{fill:url(#ghKas)!important}#cash .gh-ub{font:700 12.5px 'Plus Jakarta Sans',system-ui,sans-serif;text-anchor:middle}
.gh-kas{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px}.gh-kas>div{background:#f4f7fe;border:1px solid #dce4f0;border-radius:12px;padding:13px 16px;min-width:0}.gh-kas span{display:block;font-size:13.5px;color:#52607a}.gh-kas b{display:block;font-size:18px;font-weight:800;color:#15157d;overflow-wrap:anywhere;line-height:1.3}.gh-kas small{display:block;font-size:13px;color:#52607a}

.gh-ins{margin:0 0 12px;padding:11px 15px;border-radius:12px;background:#eef2ff;color:#27304f;font-size:14.5px;line-height:1.5}.gh-ins b{color:#15157d;font-weight:800}
.hbars .hb{animation:none!important;opacity:1;transform:none!important;transition:opacity .18s,background .18s}.hbars:has(.hb:hover) .hb:not(:hover){opacity:.5}.hb-t{height:16px!important;border-radius:8px!important}.hb-t i{height:100%!important;border-radius:8px!important}.hbars.gh-sj .hb-t i{background:linear-gradient(90deg,#15157d,#2563eb)!important}.hbars.gh-sj .gh-neg .hb-t i{background:#c2410c!important}
.flow .fbar{position:relative;height:24px!important;border-radius:9px!important}.flow .fbar i{height:100%!important;border-radius:9px!important;background:linear-gradient(90deg,#15157d,#2457d6)!important}.flow .gh-akhir .fbar i{background:linear-gradient(90deg,#075f47,#0b7d5c)!important}.flow .gh-p{position:absolute;left:12px;top:0;line-height:24px;font-size:12.5px;font-weight:800;color:#fff;pointer-events:none}
.donut svg{overflow:visible}.donut .seg{transition:stroke-width .18s,opacity .18s;cursor:pointer}.donut svg:has(.seg:hover) .seg:not(:hover){opacity:.4}.donut .seg:hover{stroke-width:28}
.rt-bar>*{transition:opacity .18s}.rt-bar:hover>*{opacity:.5}.rt-bar>*:hover{opacity:1}
#cl_year rect.b.gh-1{fill:#a9b6d3!important}#cl_year rect.b.gh-2{fill:#0b9e76!important}.gh-v{font:800 12.5px 'Plus Jakarta Sans',system-ui,sans-serif;text-anchor:middle;fill:#076b4f}
.tx-chart rect[fill="#1E40AF"]{fill:#2457d6;transition:opacity .18s}.tx-chart svg:has(rect[fill="#1E40AF"]:hover) rect[fill="#1E40AF"]:not(:hover){opacity:.4}

#presentasi .rt-slide{min-height:clamp(480px,calc(100vh - 235px),860px);padding:clamp(24px,4.2vw,64px)!important;border:0!important;border-radius:22px!important;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#14163a}#presentasi .rt-slide:not([hidden]){display:flex;flex-direction:column}
#presentasi .rt-slide h2{font-size:clamp(27px,3.7vw,58px);font-weight:800;letter-spacing:-.03em;line-height:1.1;max-width:24ch;margin:0}#presentasi .rt-slide .say{font-size:clamp(17px,1.65vw,27px);line-height:1.45;max-width:56ch;margin:14px 0 clamp(20px,3vw,44px);color:#434a68}
#presentasi .rt-big b{font-weight:800;letter-spacing:-.035em;line-height:1.08}#presentasi .rt-big span{font-size:clamp(15px,1.35vw,22px)}#presentasi .rt-big span span{font-size:inherit;color:inherit}
#presentasi .ps-1,#presentasi .ps-6{background:#15157d!important;color:#fff}#presentasi .ps-1 .say,#presentasi .ps-6 .say,#presentasi .ps-1 .rt-big span{color:#d3d7ff}
#presentasi .ps-1 .rt-big{display:grid;grid-template-columns:max-content max-content 1fr;gap:0 clamp(22px,5vw,96px);margin-top:auto}#presentasi .ps-1 .rt-big>div{min-width:0}#presentasi .ps-1 .rt-big>div:first-child,#presentasi .ps-bagi{grid-column:1/-1;margin-bottom:clamp(18px,2.4vw,36px)}#presentasi .ps-bagi{display:flex;gap:4px;height:clamp(20px,2.4vw,40px);margin-bottom:clamp(14px,1.6vw,26px)}#presentasi .ps-bagi i{background:#8ea2ff;border-radius:10px 4px 4px 10px;min-width:4px}#presentasi .ps-bagi i+i{background:#ff9f1c;border-radius:4px 10px 10px 4px}#presentasi .ps-1 .rt-big>.ps-total b{font-size:clamp(44px,9vw,150px)}#presentasi .ps-1 .rt-big>.ps-seg b{font-size:clamp(20px,2.7vw,42px)}#presentasi .ps-1 .ps-seg{border-left:6px solid #8ea2ff;padding-left:14px}#presentasi .ps-1 .ps-seg:last-child{border-color:#ff9f1c}
#presentasi .ps-2,#presentasi .ps-3,#presentasi .ps-4{background:#fff!important}#presentasi .rt-leg{font-size:clamp(14px,1.15vw,19px);margin-bottom:14px}
#presentasi .rt-row{grid-template-columns:clamp(150px,18vw,320px) minmax(0,1fr) clamp(110px,11vw,200px);font-size:clamp(15px,1.3vw,22px);font-weight:600;padding:clamp(9px,1vw,18px) 0}#presentasi .rt-row small{font-size:clamp(13px,1vw,17px);font-weight:500}#presentasi .rt-row .r{font-weight:800}#presentasi .rt-bar{height:clamp(30px,3vw,54px);border-radius:10px}#presentasi .rt-bar i{font-size:clamp(12px,1.1vw,18px);font-weight:800}#presentasi .ps-2 .rt-bar{height:clamp(44px,6vw,110px)}#presentasi .ps-2 .rt-row{padding:clamp(14px,2vw,34px) 0}
#presentasi .ps-2 .say b,#presentasi .ps-4 .say b{font-size:1.55em;font-weight:800;color:#15157d;letter-spacing:-.02em}#presentasi .ps-4 .rt-t{font-size:clamp(14px,1.2vw,20px)}#presentasi .ps-4 .rt-t td,#presentasi .ps-4 .rt-t th{padding:clamp(10px,1vw,18px) 14px}
#presentasi .ps-5{background:#ff9f1c!important;color:#2a1700}#presentasi .ps-5 .say,#presentasi .ps-5 .rt-big span{color:#4a2b00}#presentasi .ps-5 .rt-big{margin-top:auto;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(20px,4vw,70px);align-items:end}#presentasi .ps-5 .rt-big b{font-size:clamp(34px,6.4vw,112px)}#presentasi .ps-5 .ps-bar{height:clamp(14px,1.5vw,26px);border-radius:99px;background:rgba(42,23,0,.18);margin:12px 0 8px;overflow:hidden}#presentasi .ps-5 .ps-bar i{display:block;height:100%;border-radius:99px;background:#2a1700}
#presentasi .ps-6 .rt-dl{display:grid;width:100%;max-width:none;grid-auto-flow:column;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto 1fr;gap:0 clamp(12px,1.5vw,28px);margin:auto 0 0}#presentasi .ps-6 dt,#presentasi .ps-6 dd{margin:0;background:#fff;color:#14163a;padding:0 clamp(18px,1.9vw,36px)}#presentasi .ps-6 dt{border-radius:18px 18px 0 0;padding-top:clamp(18px,2vw,36px);font-size:clamp(20px,1.9vw,32px);font-weight:800;line-height:1.2}#presentasi .ps-6 dt::before{content:attr(data-n);display:block;font-size:clamp(38px,5vw,86px);letter-spacing:-.04em;line-height:1.05;color:#15157d}#presentasi .ps-6 dd{border-radius:0 0 18px 18px;padding-top:8px;padding-bottom:clamp(20px,2.2vw,40px);font-size:clamp(16px,1.3vw,22px);line-height:1.45;color:#434a68}
#presentasi .rt-ctl{flex-wrap:wrap}.ps-dots{display:flex;align-items:center;gap:2px}.ps-dots button{border:0;background:none;padding:0;width:26px;height:44px;display:grid;place-items:center;cursor:pointer}.ps-dots button::before{content:"";width:10px;height:10px;border-radius:9px;background:#b3bad6;transition:width .2s}.ps-dots button[aria-current]::before{width:24px;background:#15157d}.ps-dots button:focus-visible{outline:3px solid #ff9f1c;border-radius:8px}
#presentasi.ps-penuh{position:fixed;inset:0;z-index:8000;background:#0d0e4a;padding:clamp(8px,1.2vw,22px);display:flex;flex-direction:column;overflow:hidden}#presentasi.ps-penuh .rt-slide:not([hidden]){flex:1;min-height:0;overflow:auto}#presentasi.ps-penuh .rt-ctl{color:#fff;margin-top:10px}#presentasi.ps-penuh .rt-btn{background:#fff;border-color:#fff;color:#15157d}#presentasi.ps-penuh .rt-btn:disabled{opacity:.35}#presentasi.ps-penuh .ps-dots button::before{background:#6a6fb8}#presentasi.ps-penuh .ps-dots button[aria-current]::before{background:#fff}
@media(max-width:700px){.flow .frow{grid-template-columns:minmax(0,1fr) auto!important;gap:6px 12px!important;margin-top:8px}.flow .frow .fbar{grid-column:1/-1;grid-row:2;width:100%}.flow .gh-p{white-space:nowrap}#presentasi:not(.ps-penuh) .rt-slide{min-height:0}#presentasi .rt-row{grid-template-columns:minmax(0,1fr) auto}#presentasi .ps-5 .rt-big{grid-template-columns:minmax(0,1fr)}#presentasi .ps-6 .rt-dl{grid-auto-flow:row;grid-template-columns:minmax(0,1fr);grid-template-rows:none}#presentasi .ps-6 dd{margin-bottom:12px}#presentasi .ps-1 .rt-big{gap:0 14px}#presentasi .ps-1 .ps-seg{padding-left:8px;border-left-width:4px}#presentasi .ps-1 .rt-big>.ps-seg b{font-size:clamp(16px,4.8vw,22px)}#presentasi .ps-1 .ps-seg span{font-size:14px}.ps-dots{order:9;width:100%;justify-content:center}}

#gh-tip{position:fixed;left:0;top:0;z-index:9000;pointer-events:none;background:#14163a;color:#fff;border-radius:12px;padding:11px 14px;font:500 13px/1.45 'Plus Jakarta Sans',system-ui,sans-serif;box-shadow:0 10px 28px rgba(12,14,78,.32);max-width:min(360px,calc(100vw - 16px));opacity:0;transition:opacity .12s}#gh-tip.on{opacity:1}#gh-tip b{display:block;font-size:17px;font-weight:800}#gh-tip .h{color:#cfd3ff;font-weight:600}#gh-tip .r{display:flex;align-items:center;gap:9px;margin-top:4px}#gh-tip .r i{width:14px;height:4px;border-radius:2px;flex:none}#gh-tip .r span:last-child{margin-left:auto;font-weight:700;padding-left:14px;white-space:nowrap}
@media(max-width:900px){.gx{grid-template-columns:minmax(0,1fr)}.gx-c h4{font-size:18px}.gh-kas{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media print{#gh-tip{display:none}}
@media screen and (prefers-reduced-motion:no-preference){
#presentasi .rt-slide:not([hidden])>*{animation:ghSlide .5s cubic-bezier(.2,.8,.2,1) both}#presentasi .rt-slide:not([hidden])>:nth-child(2){animation-delay:.07s}#presentasi .rt-slide:not([hidden])>:nth-child(n+3){animation-delay:.14s}@keyframes ghSlide{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes ghNaik{from{clip-path:inset(100% -20px 0 -20px)}to{clip-path:inset(-20px -20px 0 -20px)}}@keyframes ghKanan{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}@keyframes ghGaris{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes ghMuncul{from{opacity:0}to{opacity:1}}@keyframes ghLebar{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes ghTinggi{from{transform:scaleY(0)}to{transform:scaleY(1)}}@keyframes ghDonat{from{stroke-dasharray:0 440}}@keyframes ghRing{from{stroke-dasharray:0 100}}@keyframes ghDenyut{0%{stroke-width:3;stroke-opacity:.9}70%,100%{stroke-width:20;stroke-opacity:0}}
.gx.gh-a .bt,.gh-a g.kk{animation:ghNaik .75s cubic-bezier(.2,.8,.2,1) both paused;animation-delay:calc(var(--i)*40ms)}.gx.gh-a .gx-r circle.s{animation:ghRing 1s cubic-bezier(.2,.8,.2,1) both paused}
#tren .gh-a path[stroke]{stroke-dasharray:1;animation:ghGaris 1.3s ease-out both paused}#tren .gh-a path:not([stroke]){animation:ghMuncul .9s .6s both paused}#tren circle.gh-d{fill:none!important;stroke:#3b82f6;animation:ghDenyut 1.8s ease-out 5}
.gh-a .hb-t i,.gh-a .fbar i{transform-origin:left;animation:ghLebar .8s cubic-bezier(.2,.8,.2,1) both paused;animation-delay:calc(var(--i)*45ms)}
.gh-a .seg{animation:ghDonat .9s cubic-bezier(.2,.8,.2,1) both paused;animation-delay:calc(var(--i)*70ms)}
.gh-a rect.gh-t{transform-box:fill-box;transform-origin:bottom;animation:ghTinggi .75s cubic-bezier(.2,.8,.2,1) both paused;animation-delay:calc(var(--i)*40ms)}
.rt-bar.gh-a{animation:ghKanan .8s cubic-bezier(.2,.8,.2,1) both paused}
.gh-go,.gh-go *{animation-play-state:running!important}}`;

  /* ---------- alat bantu ---------- */
  const buatEl = (d) => (t, c, x) => { const e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const buatSvg = (d, t, o) => { const e = d.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); return e; };
  /** "230,6 M", "Rp 10.148,0 M", "71,5 jt" menjadi rupiah. null jika tidak dikenali. */
  const angka = (s) => {
    const m = /^(-|−|–)?\s*(?:Rp\s*)?(-|−|–)?\s*([\d.]+(?:,\d+)?)\s*(triliun|T|miliar|M|juta|jt)?$/i.exec(String(s).replace(/\s+/g, ' ').trim());
    if (!m) return null; const u = (m[4] || '').toLowerCase(), n = parseFloat(m[3].replace(/\./g, '').replace(',', '.'));
    return (m[1] || m[2] ? -1 : 1) * n * (u === 't' || u === 'triliun' ? 1e12 : u === 'm' || u === 'miliar' ? 1e9 : u === 'jt' || u === 'juta' ? 1e6 : 1);
  };
  const baca = (w, kode) => { try { return w.eval(kode); } catch (e) { return undefined; } };
  /** Animasi hanya sekali untuk data yang sama, dan baru berjalan saat grafik terlihat di layar. */
  const gerak = (d, e, kunci, nilai, isi) => {
    if (isi) e.querySelectorAll(isi).forEach((x, i) => x.style.setProperty('--i', i));
    if (d.__gh.k[kunci] === nilai) return; d.__gh.k[kunci] = nilai; e.classList.add('gh-a'); d.__gh.io.observe(e);
  };

  /* ---------- data uang masuk per tanggal dan per bulan ---------- */
  const kosong = () => ({ v: 0, n: 0, dp: 0, sistem: 0, manual: 0, belum: 0, close: 0, nt: { sistem: 0, manual: 0, belum: 0, close: 0 }, c: {} });
  const olah = (w) => {
    const o = baca(w, 'typeof S!=="undefined"&&S.um&&S.um.objs'); if (!o || !o.length) return null;
    if (w.__ghu && w.__ghu.o === o) return w.__ghu;
    const m = {}, cs = {};
    for (const r of o) {
      for (const k of [r.tgl, r.tgl.slice(0, 7)]) {
        const x = m[k] || (m[k] = Object.assign({ k }, kosong())); x.v += r.nilai; x.n++;
        if (r.jenis === 'DP') x.dp += r.nilai; if (r.gl in x.nt) { x[r.gl] += r.nilai; x.nt[r.gl]++; }
        x.c[r.customer] = (x.c[r.customer] || 0) + r.nilai;
      }
      cs[r.customer] = (cs[r.customer] || 0) + r.nilai;
    }
    const kini = bulanIni(), a = Object.values(m).filter((x) => x.k.length === 7).sort((p, q) => p.k < q.k ? -1 : 1);
    a.forEach((x, i) => { x.jalan = x.k === kini; x.lalu = i ? a[i - 1] : null; });
    const penuh = a.filter((x) => !x.jalan), J = (z, f) => z.reduce((s, x) => s + f(x), 0);
    return w.__ghu = { o, m, a, penuh, rata: penuh.length ? J(penuh, (x) => x.v) / penuh.length : 0, total: J(a, (x) => x.v), dp: J(a, (x) => x.dp), top: Object.entries(cs).sort((p, q) => q[1] - p[1])[0] };
  };
  const terbesar = (x) => Object.entries(x.c).sort((p, q) => q[1] - p[1])[0];

  /* ---------- 1. Grafik uang masuk ---------- */
  const uangMasuk = (d, box, v) => {
    const w = d.defaultView, T = olah(w), g = [...v.querySelectorAll('g[data-k]')]; if (!T || !g.length) return false;
    const a = g.map((x) => T.m[x.dataset.k] || Object.assign({ k: x.dataset.k }, kosong())), ada = a.filter((x) => x.v > 0); if (!ada.length) return false;
    const el = buatEl(d), bl = a[0].k.length === 7, kini = bulanIni(), J = (f) => a.reduce((s, x) => s + f(x), 0), total = J((x) => x.v);
    const pn = bl ? ada.filter((x) => x.k !== kini) : ada, dasar = pn.length ? pn : ada, rata = dasar.reduce((s, x) => s + x.v, 0) / dasar.length;
    const top = ada.slice().sort((p, q) => q.v - p.v)[0], maks = top.v, luar = (x) => x.manual + x.belum, sisa = ada.slice().sort((p, q) => luar(q) - luar(p))[0], pakai = STATUS.filter((s) => J((x) => x[s[0]]) > 0);
    const G = el('div', 'gx'), P = el('aside', 'gx-p'), h = el('div');
    h.append(el('div', 't', 'Total uang masuk, ' + (bl ? 'Tahun ' : BL[+a[0].k.slice(5, 7) - 1] + ' ') + a[0].k.slice(0, 4)), el('div', 'v', mil(total)), el('div', 't', fx(J((x) => x.n), 0) + ' transaksi'));
    const R = el('div', 'gx-r'), s = buatSvg(d, 'svg', { viewBox: '0 0 120 120', 'aria-hidden': 'true' }), ring = (c, p, o) => buatSvg(d, 'circle', { cx: 60, cy: 60, r: 50, fill: 'none', stroke: c, 'stroke-width': 13, pathLength: 100, 'stroke-dasharray': p + ' 100', 'stroke-dashoffset': -o });
    s.append(ring('#2b2c9c', 100, 0)); let mulai = 0;
    pakai.forEach((x) => { const p = J((y) => y[x[0]]) / total * 100, c = ring(x[3], Math.max(.3, p - .9), mulai); c.setAttribute('class', 's'); mulai += p; s.append(c); });
    const tengah = el('div'); tengah.append(el('b', '', persen(J((x) => x.sistem) / total)), el('span', '', 'di GL sistem')); R.append(s, tengah);
    const L = el('div', 'gx-l');
    pakai.forEach((x) => { const r = el('div'), i = el('i'), q = J((y) => y[x[0]]); i.style.background = x[3]; r.append(i, el('span', '', x[1]), el('b', '', mil(q)), el('small', '', fx(J((y) => y.nt[x[0]]), 0) + ' transaksi, ' + persen(q / total))); L.append(r); });
    P.append(h, R, L);
    const C = el('div', 'gx-c');
    C.append(el('h4', '', nama(top.k) + ' tertinggi, ' + mil(top.v)), el('p', 'sub', 'Rata-rata ' + mil(rata) + (bl ? ' per bulan' + (dasar.length < ada.length ? ' (' + dasar.length + ' bulan penuh)' : '') : ' per hari bertransaksi (' + ada.length + ' hari)') + '.' + (luar(sisa) > 0 ? ' Paling banyak belum di GL sistem: ' + nama(sisa.k) + ', ' + mil(luar(sisa)) + '.' : '')));
    const K = el('div', 'gx-k'); pakai.forEach((x) => { const r = el('span'); r.append(el('i', x[4]), x[1]); K.append(r); }); const kr = el('span'); kr.append(el('i', 'g'), 'Rata-rata'); K.append(kr); C.append(K);
    const Sc = el('div', 'gx-s'), pl = el('div', 'gx-pl'), T0 = 270, ruang = T0 - 26, garis = (y, c) => { const q = el('div', 'gx-g' + (c ? ' ' + c : '')); q.style.top = y + 'px'; pl.append(q); return q; };
    pl.style.gridTemplateColumns = 'repeat(' + a.length + ',minmax(0,1fr))'; pl.style.setProperty('--sela', bl ? '10px' : '4px'); pl.style.setProperty('--mw', (bl ? Math.min(620, a.length * 52) : a.length * 25) + 'px');
    for (let i = 0; i < 4; i++) garis(26 + ruang * i / 4); garis(T0).style.borderColor = '#b9c3da'; garis(T0 - ruang * rata / maks, 'r');
    const berlabel = new Set(ada.slice().sort((p, q) => q.v - p.v).slice(0, bl ? 12 : 6).map((x) => x.k)), pilih = baca(w, 'UM.hari') || '';
    a.forEach((x, i) => {
      const b = el('button', 'gx-b' + (pilih === x.k ? ' on' : '')), A = el('div', 'a'); b.type = 'button'; b.dataset.gk = x.k; b.setAttribute('aria-label', nama(x.k) + ': ' + mil(x.v) + ', ' + x.n + ' transaksi');
      if (x.v > 0) { if (berlabel.has(x.k)) A.append(el('div', 'n', fx(x.v / 1e9, 1))); const bt = el('div', 'bt'); STATUS.slice().reverse().forEach((t) => { if (x[t[0]] <= 0) return; const r = el('div', t[4]); r.style.height = Math.max(1.5, ruang * x[t[0]] / maks) + 'px'; bt.append(r); }); A.append(bt); }
      b.append(A, el('div', 'bl', bl ? nama(x.k, 1) : String(+x.k.slice(8))));
      if (bl) { b.append(el('div', 'bs', x.k === kini ? 'berjalan' : x.n + ' trx')); if (x.v > 0) { const z = x.sistem / x.v; b.append(el('div', 'q' + (z < .75 ? ' w' : ''), fx(z * 100, 0) + '%')); } } else b.append(el('div', 'bs', HR[new Date(x.k + 'T12:00:00').getDay()]));
      b.onclick = () => g[i].dispatchEvent(new w.MouseEvent('click', { bubbles: true })); pl.append(b); // klik diteruskan ke grafik asli
    });
    Sc.append(pl); C.append(Sc, el('p', 'gx-n', bl ? 'Persen di bawah bulan: bagian yang sudah di GL sistem. Ungu berarti di bawah 75%. Klik batang untuk melihat per tanggal.' : 'Angka dalam Rp miliar, ditampilkan untuk 6 hari tertinggi. Klik batang untuk melihat transaksinya.'));
    G.append(P, C); box.querySelectorAll('.gx').forEach((x) => x.remove()); box.append(G); box.classList.add('gx-on');
    gerak(d, G, 'um', a[0].k + a.length, '.bt'); return true;
  };

  /* ---------- 2. Arus kas masuk ---------- */
  const kunciBulan = (g) => { const q = /^([A-Z][a-z]{2}) (\d{4}): /.exec(g.getAttribute('aria-label') || ''), i = q ? BP.indexOf(q[1]) : -1; return i < 0 ? null : q[2] + '-' + ('0' + (i + 1)).slice(-2); };
  const arusKas = (d, v) => {
    const T = olah(d.defaultView), el = buatEl(d), box = d.getElementById('cash'), lg = d.getElementById('cash_leg'), kartu = v.closest('.card'), g = [...v.querySelectorAll('g.kk')]; if (!T || !g.length || !kartu) return false;
    const uang = !!lg && /Uang muka/.test(lg.textContent), ks = g.map(kunciBulan), bulan = uang && ks.every(Boolean);
    box.classList.toggle('gh-dp', uang); kartu.querySelectorAll('.gh-kas,.gh-kas-n').forEach((x) => x.remove());
    if (uang) {
      const df = buatSvg(d, 'defs', {}), gr = buatSvg(d, 'linearGradient', { id: 'ghKas', x1: 0, y1: 0, x2: 0, y2: 1 }); gr.append(buatSvg(d, 'stop', { offset: 0, 'stop-color': '#3b72f6' }), buatSvg(d, 'stop', { offset: 1, 'stop-color': TAGIHAN })); df.append(gr); v.prepend(df);
      lg.querySelectorAll('*').forEach((x) => { if (x.children.length || x.textContent.trim()) return; const p = x.parentElement.textContent; if (/^\s*Pembayaran/.test(p)) x.style.background = TAGIHAN; else if (/^\s*Uang muka/.test(p)) x.style.background = DP; });
    }
    if (bulan && T.penuh.length) {
      const tw = d.createTreeWalker(lg, 4); let n; while ((n = tw.nextNode())) if (/Garis putus/.test(n.data)) n.data = 'Garis putus-putus: rata-rata ' + mil(T.rata) + ' per bulan';
      const b = v.viewBox.baseVal, H = b.height, W = b.width; v.setAttribute('viewBox', '0 0 ' + W + ' ' + (H + 24)); if (v.hasAttribute('height')) v.setAttribute('height', H + 24); v.style.height = 'auto';
      g.forEach((x, i) => {
        const s = T.m[ks[i]], r = x.querySelector('rect.kb'); if (!s || !r) return; const c = s.lalu && !s.jalan && s.lalu.v > 0 ? s.v / s.lalu.v - 1 : null; if (c == null) return;
        const t = buatSvg(d, 'text', { class: 'gh-ub', x: +r.getAttribute('x') + r.getAttribute('width') / 2, y: H + 12 }); t.textContent = naik(c); t.style.fill = c >= 0 ? '#0b7a45' : '#b3261e'; x.append(t);
      });
      const rd = T.penuh.slice().sort((p, q) => p.v - q.v)[0], at = T.penuh.filter((x) => x.v >= T.rata), g4 = el('div', 'gh-kas');
      [['Bulan terendah', mil(rd.v), nama(rd.k, 1) + ' ' + rd.k.slice(0, 4) + ', ' + persen(Math.abs(rd.v / T.rata - 1)) + ' di bawah rata-rata'], ['Di atas rata-rata', at.length + ' dari ' + T.penuh.length + ' bulan', at.map((x) => nama(x.k, 1)).join(', ')], ['Porsi uang muka (DP)', persen(T.dp / T.total), mil(T.dp) + ' dari total uang masuk'], ['Customer terbesar', T.top[0], mil(T.top[1]) + ', ' + persen(T.top[1] / T.total) + ' dari total']].forEach(([p, q, r]) => { const x = el('div'); x.append(el('span', '', p), el('b', '', q), el('small', '', r)); g4.append(x); });
      box.after(g4); g4.after(el('p', 'note gh-kas-n', 'Persentase di bawah bulan: naik atau turun dibanding bulan sebelumnya. Bulan berjalan belum dibandingkan karena belum penuh.'));
    }
    gerak(d, v, 'kas', g.length + (g[0].getAttribute('aria-label') || ''), 'g.kk'); return true;
  };

  /* ---------- 3. Batang mendatar per produk, customer, dan lainnya ---------- */
  const batang = (d, v, i) => {
    const el = buatEl(d), z = [...v.querySelectorAll('.hb')]; z.forEach((x) => { x.dataset.gh = 1; }); v.querySelectorAll('.gh-ins').forEach((x) => x.remove()); v.classList.remove('gh-a', 'gh-go');
    const isi = z.map((x) => ({ x, n: (x.querySelector('.hb-l') || x).textContent.trim(), v: angka((x.querySelector('.hb-v') || {}).textContent || '') })), sah = isi.length > 0 && isi.every((q) => q.v != null), pos = isi.filter((q) => q.v > 0), tot = pos.reduce((s, q) => s + q.v, 0);
    const sejenis = isi.length >= 5; v.classList.toggle('gh-sj', sejenis); isi.forEach((q) => q.x.classList.toggle('gh-neg', q.v < 0));
    if (sah && sejenis && tot > 0) {
      const ur = pos.slice().sort((p, q) => q.v - p.v); ur.forEach((q, j) => { q.x.dataset.bagi = persen(q.v / tot) + ' dari yang tampil, peringkat ' + (j + 1) + ' dari ' + ur.length; });
      const tiga = ur.filter((q) => !/^lainnya$/i.test(q.n)).slice(0, 3);
      if (isi.length === pos.length && ur.length >= 5 && tiga.length === 3) { const p = el('p', 'gh-ins'); p.append(el('b', '', '3 terbesar: ' + persen(tiga.reduce((s, q) => s + q.v, 0) / tot)), ' dari yang tampil, yaitu ' + tiga[0].n + ', ' + tiga[1].n + ', dan ' + tiga[2].n + '.'); v.prepend(p); }
    }
    gerak(d, v, 'hb' + (v.id || i), v.textContent.slice(0, 160), '.hb-t i');
  };

  /* ---------- 4. Alur SO sampai pembayaran ---------- */
  const alur = (d, v) => {
    const el = buatEl(d), z = [...v.querySelectorAll('.frow')], n = z.map((x) => angka((x.querySelector('b') || {}).textContent || '')); if (!z.length) return;
    z.forEach((x, i) => { const f = x.querySelector('.fbar'); x.classList.toggle('gh-akhir', /^\s*Terbayar/.test(x.textContent)); if (f && !f.querySelector('.gh-p') && n[0] > 0 && n[i] > 0 && n[i] / n[0] > .12) f.append(el('span', 'gh-p', i ? persen(n[i] / n[0]) + ' dari nominal SO' : '100%')); });
    gerak(d, v, 'alur', v.textContent.slice(0, 200), '.fbar i');
  };

  /* ---------- 5. Tren per minggu ---------- */
  const tren = (d, v) => {
    const w = d.defaultView, el = buatEl(d), k = (d.getElementById('tr_k') || {}).value, rg = baca(w, 'S.rrange'), box = d.getElementById('tren'), p = v.querySelector('path[stroke]'), c = v.querySelector('circle');
    if (p) p.setAttribute('pathLength', 1); if (c) { const q = c.cloneNode(); q.setAttribute('class', 'gh-d'); c.before(q); }
    gerak(d, v, 'tren', k + '|' + rg); const lama = box.parentElement.querySelector('.gh-tren'); if (lama) lama.remove();
    let t = baca(w, 'S.ring&&S.ring.tren'); if (!t || !k) return; if (rg) t = t.slice(-rg); t = t.filter((r) => typeof r[k] === 'number' && /^\d{4}-\d\d-\d\d/.test(r.tanggal)); if (t.length < 3) return;
    const u = t.slice().sort((x, y) => y[k] - x[k]), hi = u[0], lo = u[u.length - 1], aw = t[0], ak = t[t.length - 1]; if (lo[k] <= 0) return; const tg = (r) => nama(r.tanggal.slice(0, 10), 1) + ' ' + r.tanggal.slice(0, 4), s = el('p', 'gh-ins gh-tren');
    s.append(el('b', '', naik(ak[k] / aw[k] - 1)), ' sejak ' + tg(aw) + '. Tertinggi ', el('b', '', mil(hi[k])), ' (' + tg(hi) + '), terendah ', el('b', '', mil(lo[k])), ' (' + tg(lo) + ').'); box.before(s);
  };

  /* ---------- 6. SO ditutup per tahun ---------- */
  const tahunan = (d, v) => {
    const per = {}; v.querySelectorAll('rect.b[data-i]').forEach((r) => (per[r.dataset.i] || (per[r.dataset.i] = [])).push(r));
    Object.values(per).forEach((z) => { if (z.length !== 2) return; z.forEach((r, i) => r.classList.add('gh-' + (i + 1), 'gh-t')); const h = z.map((r) => +r.getAttribute('height')); if (!(h[0] > 0)) return; const t = buatSvg(d, 'text', { class: 'gh-v', x: +z[1].getAttribute('x') - 1, y: Math.max(11, Math.min(...z.map((r) => +r.getAttribute('y'))) - 7) }); t.style.pointerEvents = 'none'; t.textContent = persen(h[1] / h[0]); z[1].after(t); });
    const lg = v.closest('.card'); if (lg) lg.querySelectorAll('.legend *').forEach((x) => { if (x.children.length || x.textContent.trim()) return; const p = x.parentElement.textContent; if (/^\s*Nominal SO/.test(p)) x.style.background = '#a9b6d3'; else if (/^\s*Uang masuk/.test(p)) x.style.background = '#0b9e76'; });
    gerak(d, v, 'tahun', String(Object.keys(per).length), 'rect.gh-t');
  };

  /* ---------- 7. Pencapaian Task Force ---------- */
  const taskForce = (d, v, i) => {
    const el = buatEl(d), r = [...v.querySelectorAll('rect[fill="#1E40AF"]')]; if (!r.length) return; r.forEach((x) => x.classList.add('gh-t'));
    gerak(d, v, 'tf' + i, v.textContent.slice(0, 300), 'rect.gh-t'); const box = v.parentElement; if (box.querySelector('.gh-ins')) return;
    const sumbu = {}; [...v.querySelectorAll('text[text-anchor="end"]')].forEach((t) => { const q = /^(0|100)%$/.exec(t.textContent.trim()), l = t.previousElementSibling; if (q && l && l.tagName === 'line') sumbu[q[1]] = +l.getAttribute('y1'); });
    const sasar = [...v.querySelectorAll('line[stroke="#0F172A"]')], nil = [...v.querySelectorAll('text[fill="#0F172A"]')].map((t) => parseFloat(t.textContent.replace(',', '.'))).filter((x) => !isNaN(x)); if (nil.length < 2 || sasar.length < nil.length || !(sumbu[0] > sumbu[100])) return;
    const n = nil.length - 1, tgt = Math.round((sumbu[0] - +sasar[n].getAttribute('y1')) / (sumbu[0] - sumbu[100]) * 1000) / 10, beda = tgt - nil[n], nk = nil[n] - nil[n - 1], p = el('p', 'gh-ins'), a = (x) => fx(x, Number.isInteger(x) ? 0 : 1);
    p.append(el('b', '', 'Pencapaian terakhir ' + a(nil[n]) + '%'), ' dari target ' + a(tgt) + '%, ' + (beda > .05 ? 'kurang ' + fx(beda, 1) + ' poin' : 'target tercapai') + '. ' + (nk >= 0 ? 'Naik ' : 'Turun ') + fx(Math.abs(nk), 1) + ' poin dari rapat sebelumnya.'); box.prepend(p);
  };

  /* ---------- 8. Presentasi retensi ---------- */
  const presentasi = (d) => {
    const P = d.getElementById('presentasi'); if (!P) return; const el = buatEl(d), S = [...P.querySelectorAll('[data-slide]')], ctl = P.querySelector('.rt-ctl'); if (!S.length || !ctl) return;
    const kini = Math.max(0, S.findIndex((x) => !x.hidden)), langkah = (n) => { const b = ctl.querySelector('[data-step="' + (n > 0 ? 1 : -1) + '"]'); for (let i = 0; b && i < Math.abs(n); i++) b.click(); perbarui(); };
    const posisi = () => Math.max(0, S.findIndex((x) => !x.hidden));
    const perbarui = () => { const k = posisi(); ctl.querySelectorAll('.ps-dots button').forEach((b, i) => i === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); const t = ctl.querySelector('[data-draw="hal"]'); if (t && t.textContent.trim() === '\u2014') t.textContent = (k + 1) + ' dari ' + S.length; };
    if (!P.__ps) {
      P.__ps = 1; S.forEach((x, i) => x.classList.add('ps-' + (i + 1)));
      const dots = el('div', 'ps-dots'); S.forEach((x, i) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', 'Halaman ' + (i + 1) + ': ' + x.querySelector('h2').textContent); b.onclick = () => langkah(i - posisi()); dots.append(b); });
      const penuh = el('button', 'rt-btn', 'Layar penuh'), atur = (y) => { P.classList.toggle('ps-penuh', y); penuh.textContent = y ? 'Keluar layar penuh' : 'Layar penuh'; }; penuh.type = 'button';
      penuh.onclick = () => { const y = !P.classList.contains('ps-penuh'); atur(y); try { if (y && d.documentElement.requestFullscreen) { const r = d.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => {}); } else if (!y && d.fullscreenElement) d.exitFullscreen(); } catch (e) { /* tampilan memenuhi jendela tetap dipakai */ } };
      d.addEventListener('fullscreenchange', () => { if (!d.fullscreenElement) atur(false); });
      ctl.lastElementChild.before(dots, penuh);
      d.addEventListener('keydown', (e) => { if (!P.classList.contains('ps-penuh')) return; const dalam = e.target.closest && e.target.closest('#presentasi'); if (e.key === 'Escape') atur(false); else if (e.key === 'PageDown' || (e.key === 'ArrowRight' && !dalam)) { e.preventDefault(); langkah(1); } else if (e.key === 'PageUp' || (e.key === 'ArrowLeft' && !dalam)) { e.preventDefault(); langkah(-1); } });
    }
    if (P.classList.contains('ps-penuh') && P.hidden) { P.classList.remove('ps-penuh'); if (d.fullscreenElement) d.exitFullscreen(); }
    if (!P.getClientRects().length) return; perbarui();
    const x = S[kini], tanda = x.textContent; if (x.__t === tanda) return; x.__t = tanda; // angka berubah: hitung ulang gambarnya
    if (kini === 0) { const n = [...x.querySelectorAll('.rt-big>div>b')].map((b) => angka(b.textContent)), g = x.querySelector('.rt-big'); let b = g.querySelector('.ps-bagi'); if (!b && n.length === 3) { [...g.children].forEach((c, i) => c.classList.add(i ? 'ps-seg' : 'ps-total')); b = el('div', 'ps-bagi'); b.append(el('i'), el('i')); g.firstElementChild.after(b); } if (b) { const ada = n[1] > 0 && n[2] > 0; b.hidden = !ada; b.style.display = ada ? '' : 'none'; if (ada) [0, 1].forEach((i) => { b.children[i].style.flex = n[i + 1] + ' 1 0'; }); } }
    const lengkap = x.querySelector('[data-field="lengkap_pct"]'); if (lengkap) { const n = parseFloat(lengkap.textContent.replace(',', '.')); let b = x.querySelector('.ps-bar'); if (!b) { b = el('div', 'ps-bar'); b.append(el('i')); lengkap.after(b); } b.firstChild.style.width = (isNaN(n) ? 0 : Math.min(100, n)) + '%'; }
    x.querySelectorAll('.rt-dl dt').forEach((t) => { const q = t.nextElementSibling && t.nextElementSibling.querySelector('[data-field]'); if (q) t.dataset.n = q.textContent.trim() + ' SO'; });
  };

  /* ---------- rincian saat kursor diarahkan, disentuh, atau dipilih dengan keyboard ---------- */
  const rincian = (d) => {
    const w = d.defaultView, el = buatEl(d), tip = el('div'); tip.id = 'gh-tip'; tip.setAttribute('aria-hidden', 'true'); d.body.append(tip); let kini = null;
    const baris = (c, a, b) => { const r = el('div', 'r'), i = el('i'); i.style.background = c; r.append(i, el('span', '', a), el('span', '', b)); return r; };
    const besar = (x) => { const t = terbesar(x); if (!t) return []; const r = el('div', 'h', 'Terbesar: ' + t[0] + ', ' + mil(t[1])); r.style.marginTop = '6px'; return [r]; };
    const isi = (t) => {
      let g = t.closest('.gx-b'); const T = g || t.closest('#cash g.kk') ? olah(w) : null;
      if (g) { const x = T && T.m[g.dataset.gk]; return x ? [g, [el('div', 'h', nama(x.k) + ' ' + x.k.slice(0, 4)), el('b', '', mil(x.v)), el('div', 'h', fx(x.n, 0) + ' transaksi'), ...STATUS.filter((s) => x[s[0]]).map((s) => baris(s[3], s[1], mil(x[s[0]]) + ' · ' + persen(x[s[0]] / x.v))), ...besar(x)]] : null; }
      g = t.closest('#cash g.kk'); const kb = g && T && kunciBulan(g), x = kb && /Uang muka/.test((d.getElementById('cash_leg') || {}).textContent || '') && T.m[kb];
      if (x) { const z = [el('div', 'h', nama(x.k) + ' ' + x.k.slice(0, 4) + (x.jalan ? ' (berjalan)' : '')), el('b', '', mil(x.v)), el('div', 'h', fx(x.n, 0) + ' transaksi'), baris('#6d9bff', 'Pembayaran tagihan', mil(x.v - x.dp)), baris(DP, 'Uang muka (DP)', mil(x.dp) + ' · ' + persen(x.dp / x.v)), baris('#1fb589', 'Sudah di GL sistem', persen(x.sistem / x.v))]; if (!x.jalan) { if (x.lalu && x.lalu.v > 0) z.push(el('div', 'h', naik(x.v / x.lalu.v - 1) + ' dari ' + nama(x.lalu.k))); if (T.rata) z.push(el('div', 'h', naik(x.v / T.rata - 1) + ' terhadap rata-rata')); } return [g, z.concat(besar(x))]; }
      const e = g || t.closest('.hb,.donut .seg,.rt-bar>*,.tx-chart rect[fill="#1E40AF"]'); if (!e) return null;
      if (e.hasAttribute('title')) { e.dataset.tip = e.getAttribute('title'); if (!e.getAttribute('aria-label')) e.setAttribute('aria-label', e.dataset.tip); e.removeAttribute('title'); }
      const tt = e.querySelector('title'); if (tt) { e.dataset.tip = tt.textContent; if (!e.getAttribute('aria-label')) e.setAttribute('aria-label', tt.textContent); tt.remove(); }
      const s = e.dataset.tip || e.getAttribute('aria-label'); if (!s) return null; const p = s.indexOf(': '), z = p > 0 ? [el('div', 'h', s.slice(0, p)), el('b', '', s.slice(p + 2))] : [el('div', 'h', s)]; if (e.dataset.bagi) z.push(el('div', 'h', e.dataset.bagi)); return [e, z];
    };
    const tutup = () => { kini = null; tip.classList.remove('on'); };
    const buka = (t, x, y) => {
      let q = null; try { q = t && t.closest && isi(t); } catch (e) { q = null; } if (!q) return tutup(); if (q[0] !== kini) { kini = q[0]; tip.replaceChildren(...q[1]); }
      const r = tip.getBoundingClientRect(), W = d.documentElement.clientWidth, H = w.innerHeight; tip.style.left = Math.max(8, x + 18 + r.width > W - 8 ? Math.min(x - r.width - 18, W - r.width - 8) : x + 18) + 'px'; tip.style.top = Math.max(68, Math.min(y - r.height / 2, H - r.height - 8)) + 'px'; tip.classList.add('on');
    };
    d.addEventListener('pointermove', (e) => buka(e.target, e.clientX, e.clientY), { passive: true }); d.addEventListener('pointerleave', tutup); w.addEventListener('scroll', tutup, { passive: true });
    d.addEventListener('focusin', (e) => { if (!e.target.matches || !e.target.matches(':focus-visible')) return; const r = e.target.getBoundingClientRect(); buka(e.target, r.left + r.width / 2, r.top + r.height / 2); }); d.addEventListener('focusout', tutup);
  };

  /* ---------- memasang ke tiap halaman, termasuk yang digambar ulang ---------- */
  const siap = (d) => {
    if (d.__gh) return; const w = d.defaultView; d.__gh = { k: {} }; const s = d.createElement('style'); s.id = 'gh-css'; s.textContent = CSS; d.head.append(s);
    d.__gh.io = new w.IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; if (e.target.classList.contains('gh-a')) e.target.classList.add('gh-go'); e.target.querySelectorAll('.rt-bar.gh-a').forEach((b) => b.classList.add('gh-go')); d.__gh.io.unobserve(e.target); }), { threshold: .1 });
    rincian(d);
  };
  const coba = (e, f) => { if (e.dataset.gh) return; e.dataset.gh = '1'; try { if (f(e) === false) delete e.dataset.gh; } catch (x) { console.warn('Grafik: ' + x.message); } };
  const hias = (d) => {
    if (!d || !d.body || !d.head) return; siap(d);
    d.querySelectorAll('.umgr').forEach((b) => { const v = b.querySelector(':scope>svg'); if (v) coba(v, () => uangMasuk(d, b, v)); });
    d.querySelectorAll('#cash svg').forEach((v) => coba(v, () => arusKas(d, v)));
    d.querySelectorAll('.hbars').forEach((v, i) => { if (v.querySelector('.hb:not([data-gh])')) try { batang(d, v, i); } catch (x) { console.warn('Grafik: ' + x.message); } });
    d.querySelectorAll('.flow').forEach((v) => { if (v.querySelector('.frow:not([data-gh])')) { v.querySelectorAll('.frow').forEach((x) => { x.dataset.gh = 1; }); try { alur(d, v); } catch (x) { console.warn('Grafik: ' + x.message); } } });
    d.querySelectorAll('#tren svg').forEach((v) => coba(v, () => tren(d, v)));
    d.querySelectorAll('#cl_year svg').forEach((v) => coba(v, () => tahunan(d, v)));
    d.querySelectorAll('.tx-chart svg').forEach((v, i) => coba(v, () => taskForce(d, v, i)));
    d.querySelectorAll('.donut svg').forEach((v) => coba(v, () => gerak(d, v, 'donat' + (v.parentElement.parentElement || {}).id, v.parentElement.textContent.slice(0, 120), '.seg')));
    d.querySelectorAll('.rt-bar:not([data-gh])').forEach((v) => { if (!v.getClientRects().length) return; v.dataset.gh = 1; v.classList.add('gh-a'); d.__gh.io.observe(v.parentElement); });
    presentasi(d);
  };
  setInterval(() => {
    if (document.hidden) return;
    try {
      const f = document.querySelector('iframe[title="Dashboard Keuangan Project"]'), d = f && f.contentDocument; if (!d || !d.body) return; hias(d);
      const b = d.getElementById('bingkai-ar'); if (b) hias(b.contentDocument);
    } catch (e) { /* halaman sedang berganti; dicoba lagi */ }
  }, 300);
})();
