// Only the first visit gets the camera opening.
(function(root) {
  root.classList.add('js');
  function skip() {
    if (!root.classList.contains('booting') && !root.classList.contains('intro')) return;
    root.classList.remove('booting','intro','opening');
    root.classList.add('lit');
    dispatchEvent(new Event('desk:skip'));
  }
  try {
    const next = JSON.parse(sessionStorage.getItem('desk:passage'));
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || sessionStorage.getItem('desk:calm');
    if (calm) root.classList.add('calm');
    if (next && !calm) {
      root.style.setProperty('--veil',next.veil);
      root.style.setProperty('--veil-ink',next.ink);
      root.style.setProperty('--veil-name',JSON.stringify(next.name));
      root.style.setProperty('--veil-face',next.face || 'Moonscape');
      root.classList.add('arriving');
    } else if (!calm && !location.hash && !sessionStorage.getItem('desk:visited') && !sessionStorage.getItem('desk:dive')) {
      root.classList.add('booting');
      root.style.setProperty('--loaded',1);
      document.addEventListener('DOMContentLoaded',()=>{
        root.style.setProperty('--loaded',6);
        document.fonts.ready.then(()=>root.style.setProperty('--loaded',root.dataset.ready?12:9));
      });
      addEventListener('desk:ready',()=>root.style.setProperty('--loaded',12),{once:true});
      for(const type of ['wheel','pointerdown','keydown','touchstart']) addEventListener(type,skip,{once:true,passive:true});
      setTimeout(skip,4500);
    }
    sessionStorage.setItem('desk:visited','yes');
  } catch { /* The room still works with blocked storage. */ }
  addEventListener('error',event=>{
    if (event.target?.tagName !== 'SCRIPT' || !event.target.src.includes('/scripts/')) return;
    skip();
    root.classList.remove('arriving');
    root.classList.add('flat3','lit');
  },true);
})(document.documentElement);
