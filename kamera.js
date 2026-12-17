// Mode kamera biasa: grafik 3D tampil di atas gambar kamera, untuk HP tanpa dukungan AR Google.
// Gambar kamera hanya ditampilkan di layar ini, tidak direkam dan tidak dikirim.
(() => {
  const $ = (id) => document.getElementById(id), ar = $('ar'), info = $('info');
  const gaya = document.createElement('style');
  gaya.textContent = '#kam{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;background:#000}body.kamera #layar{background:none}#biasa{pointer-events:auto;min-height:44px;padding:0 20px;border:1px solid #94a3b8;border-radius:12px;background:rgba(11,15,25,.82);color:#fff;font:600 14px system-ui,sans-serif}';
  document.head.append(gaya);
  const biasa = document.createElement('button'); biasa.id = 'biasa'; biasa.type = 'button'; biasa.textContent = 'Pakai kamera biasa'; biasa.hidden = true; ar.after(biasa);
  const CARA = 'Geser satu jari untuk memutar, dua jari untuk memperbesar, ketuk batang untuk penjelasan.';
  const pesan = (t) => { info.textContent = t; info.hidden = !t; };
  let aliran = null, video = null, xr = false, sibuk = false;
  (async () => {
    try { xr = !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-ar')); } catch (e) { xr = false; }
    biasa.hidden = !xr;
    pesan(xr ? 'Ketuk Enter AR, izinkan kamera, lalu gerakkan HP pelan ke arah meja.' : 'Ketuk Enter AR, lalu izinkan kamera.');
  })();
  function tutup() {
    if (aliran) aliran.getTracks().forEach((t) => t.stop());
    if (video) video.remove();
    aliran = video = null; document.body.classList.remove('kamera'); ar.textContent = 'Enter AR'; biasa.hidden = !xr; pesan(CARA);
  }
  async function buka() {
    if (sibuk) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { pesan('Browser ini tidak bisa membuka kamera. Buka halaman ini di Google Chrome atau Safari.'); return; }
    sibuk = true; pesan('Pilih Izinkan bila muncul pertanyaan tentang kamera.');
    try {
      aliran = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      video = document.createElement('video'); video.id = 'kam'; video.muted = true; video.autoplay = true; video.setAttribute('playsinline', ''); video.srcObject = aliran;
      $('layar').before(video); document.body.classList.add('kamera'); ar.textContent = 'Tutup kamera'; biasa.hidden = true; pesan(CARA);
      await video.play().catch(() => {});
    } catch (e) {
      tutup();
      pesan(e.name === 'NotAllowedError' ? 'Izin kamera ditolak. Ketuk ikon di kiri alamat web, pilih Izin, aktifkan Kamera, lalu muat ulang halaman ini.'
        : e.name === 'NotReadableError' ? 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu, lalu coba lagi.' : 'Kamera tidak ditemukan di perangkat ini. Grafik 3D tetap bisa dipakai.');
    } finally { sibuk = false; }
  }
  addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#ar,#biasa'); if (!b) return;
    if (b.id === 'ar' && xr && !aliran) { pesan(''); return; } // AR Google ditangani ar.js
    e.stopImmediatePropagation(); if (aliran) tutup(); else buka();
  }, true);
  addEventListener('pagehide', () => { if (aliran) tutup(); });
})();
