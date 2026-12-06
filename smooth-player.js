// BWHS Smooth Playback - prefer 720p for reliability across all servers & fullscreen
(function() {
  function getQ() {
    try {
      const s = localStorage.getItem('bwhs_quality');
      if (s === '1080' || s === '720' || s === '480') return s;
    } catch (e) {}
    return '720';
  }
  function fixUrl(u) {
    if (!u || !u.includes('http')) return u;
    const q = getQ();
    return u
      .replace(/quality=\d+/gi, 'quality=' + q)
      .replace(/maxQuality=\d+/gi, 'maxQuality=' + q)
      .replace(/res=\d+/gi, 'res=' + q)
      .replace(/q=\d+/gi, 'q=' + q)
      .replace(/canPlayFHD=1/gi, 'canPlayFHD=0')
      .replace(/startAt=\d+/gi, 'startAt=0'); // never carry a leftover end time
  }
  function apply() {
    const f = document.getElementById('playerFrame');
    if (f && f.src && f.src !== 'about:blank') {
      const n = fixUrl(f.src);
      if (n !== f.src) {
        f.src = n;
      }
    }
  }
  // Apply after the frame is set, but not aggressively
  setTimeout(apply, 1200);
  window.addEventListener('load', apply);
  // No noisy console.log — keep the console clean
})();
