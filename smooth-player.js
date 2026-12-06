// BWHS Smooth Playback - prefer 720p for reliability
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
      .replace(/quality=\d+/g, 'quality=' + q)
      .replace(/maxQuality=\d+/g, 'maxQuality=' + q)
      .replace(/res=\d+/g, 'res=' + q)
      .replace(/q=\d+/g, 'q=' + q)
      .replace(/canPlayFHD=1/g, 'canPlayFHD=0');
  }
  function apply() {
    const f = document.getElementById('playerFrame');
    if (f && f.src) {
      const n = fixUrl(f.src);
      if (n !== f.src) f.src = n;
    }
  }
  setTimeout(apply, 800);
  setTimeout(apply, 2000);
  window.addEventListener('load', apply);
  console.log('BWHS Smooth: default', getQ() + 'p');
})();
