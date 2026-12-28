import './menu.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Small drawings run only while they're on screen.
const watch = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('play', e.isIntersecting)), { threshold: 0.2 });
document.querySelectorAll('[data-scene]').forEach((s) => watch.observe(s));

// Opening scene: a sketch snaps together, then wipes to a real project.
const stage = document.querySelector('#stage'), img = document.querySelector('#stageImg'), url = document.querySelector('#stageUrl');
const shots = [['techfest', 'thetechfestival.com'], ['atlaslink', 'atlaslink.vercel.app'], ['abs-sample', 'abs-supermarket-sample.vercel.app']];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const saveData = navigator.connection?.saveData;
let onScreen = true;
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stage);

async function run() {
  for (let n = 0; ; n++) {
    const [id, host] = shots[saveData ? 0 : n % shots.length];
    if (n) {
      while (!onScreen || document.hidden) await wait(600);
      stage.classList.remove('live'); await wait(950);
      stage.classList.remove('drawn');
      img.srcset = `/projects/${id}-640.webp 640w, /projects/${id}-1200.webp 1200w`;
      url.textContent = 'your-new-site.com';
      await Promise.all([img.decode().catch(() => {}), wait(650)]);
    } else { url.textContent = 'your-new-site.com'; await wait(120); }
    stage.classList.add('drawn'); await wait(1500);
    url.textContent = host; stage.classList.add('live');
    if (saveData) return;
    await wait(5200);
  }
}
if (!calm) { stage.classList.add('play'); run(); }
