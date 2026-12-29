const frames=[...document.querySelectorAll('.frame')];
function resize(){for(const f of frames){if(getComputedStyle(f).display==='none')continue;const width=+f.dataset.w,height=+f.dataset.h,scale=Math.min(f.clientWidth/width, f.classList.contains('desktop')?1:1.6); f.style.height=height*scale+'px';const canvas=f.querySelector('.canvas');canvas.style.transform='scale('+scale+')';}}
window.addEventListener('resize',resize,{passive:true});resize();
const wedding=Date.parse('2027-08-21T00:00:00+02:00');
function tick(){let s=Math.max(0,Math.floor((wedding-Date.now())/1000));const a=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];document.querySelectorAll('[data-unit]').forEach(x=>x.textContent=String(a[+x.dataset.unit]).padStart(2,'0'));}
tick();setInterval(tick,1000);

// Do not reveal overlapping image layers while they are still downloading.
// Decode every visible image and explicitly wait for the fonts before painting.
async function waitForImage(image) {
  // decode() also waits for the selected srcset candidate to finish loading.
  if (typeof image.decode === 'function') {
    try { await image.decode(); return; }
    catch (_) { /* A failed resource must not leave the loader permanently visible. */ }
  }
  if (image.complete) return;
  await new Promise(resolve => {
    const done = () => {
      image.removeEventListener('load', done);
      image.removeEventListener('error', done);
      resolve();
    };
    image.addEventListener('load', done, {once:true});
    image.addEventListener('error', done, {once:true});
    if (image.complete) done();
  });
}
async function revealWhenReady() {
  const page = document.querySelector('main');
  page.setAttribute('aria-busy','true');
  const currentImages = [...page.querySelectorAll('img')].filter(image => {
    const frame = image.closest('.frame');
    return !frame || getComputedStyle(frame).display !== 'none';
  });
  const requiredFonts = document.fonts ? Promise.allSettled([
    document.fonts.load('700 20px YAFdJnPX3ZE','ZAREZERWUJCIE TĘ DATĘ'),
    document.fonts.load('400 80px YAGLy38gVoc','Oktawia & Tomek Będzie ślub!'),
    document.fonts.load('400 79px YAGNIKItaEY','OT'),
    ...(page.querySelector('.back') ? [document.fonts.load('600 14px YAFdtQi73Xs','POWRÓT')] : [])
  ]).then(() => document.fonts.ready) : Promise.resolve();
  const ready = Promise.allSettled([requiredFonts, ...currentImages.map(waitForImage)]);
  // Network errors should never leave the guest staring at an endless spinner.
  let timer;
  await Promise.race([ready, new Promise(resolve => { timer = setTimeout(resolve, 12000); })]);
  clearTimeout(timer);
  clearTimeout(window.__revealFallback);
  page.removeAttribute('aria-busy');
  resize();
  tick();
  requestAnimationFrame(() => {
    document.documentElement.classList.remove('is-loading');
    document.documentElement.classList.add('is-ready');
  });
}
revealWhenReady();
