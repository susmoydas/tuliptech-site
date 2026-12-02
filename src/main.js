import './styles.css';
import '@fontsource-variable/inter';
import '@fontsource/geist-mono/400.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';


gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
ScrollTrigger.clearScrollMemory('manual');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* smooth scroll */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
window.__lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const target = id === '#top' ? 0 : $(id);
  if (target === null) return;
  e.preventDefault();
  lenis.scrollTo(target, { offset: id === '#top' ? 0 : -60, duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
}));

/* nav: transparent over the hero, solid after; dark variant over dark sections */
function nav() {
  const el = $('#nav');
  ScrollTrigger.create({ trigger: '.about', start: 'top 100px', onEnter: () => el.classList.add('solid'), onLeaveBack: () => el.classList.remove('solid') });
  $$('.dark, .showcase').forEach((sec) => ScrollTrigger.create({
    trigger: sec, start: 'top 42px', end: 'bottom 42px',
    onToggle: (s) => { if (s.isActive) el.classList.add('on-dark'); else if (!$$('.dark, .showcase').some((x) => { const r = x.getBoundingClientRect(); return r.top <= 42 && r.bottom > 42; })) el.classList.remove('on-dark'); },
  }));
}

/* hero: load-in + subtle parallax (explicit from-values, so scrolling back always restores it) */
function hero() {
  if (reduce) return;
  gsap.from('.hero h1 span', { yPercent: 60, autoAlpha: 0, duration: 1.1, ease: 'power4.out', stagger: 0.1, delay: 0.15 });
  gsap.from('.hero-copy p, .hero-copy .btn', { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.45 });
  gsap.from('.hero-card', { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', delay: 0.6 });
  gsap.from('.nav > *', { y: -20, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06, delay: 0.1 });
  // hero copy stays readable during the pause and fades only while the orange wipe passes
  gsap.fromTo('.hero-in', { y: 0, autoAlpha: 1 }, { y: -40, autoAlpha: 0, ease: 'none', immediateRender: false,
    scrollTrigger: { trigger: '.hero', start: () => 'top+=' + innerHeight * 0.6 + ' top', end: () => '+=' + innerHeight * 0.8, scrub: 0.6 } });
}

/* scroll reveals */
function reveals() {
  if (reduce) return;
  $$('.big').forEach((h) => gsap.from(h, { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
  $$('.label').forEach((l) => gsap.from(l, { x: -14, autoAlpha: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: l, start: 'top 92%' } }));
  const groups = ['.stat-cards > *', '.logos > *', '.pc-grid > *', '.svc-grid > *', '.caps-grid > *', '.nums > *', '.proc-cards > *', '.team-list > *', '.faq-list > *', '.ft-grid > *'];
  groups.forEach((sel) => {
    const items = $$(sel);
    if (!items.length) return;
    gsap.from(items, { y: 50, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: items[0].parentElement, start: 'top 85%' } });
  });
  // each block reveals on its own trigger (sharing one trigger left far-away cards half-animated)
  $$('.quote, .testi-score, .mission-media').forEach((el) =>
    gsap.from(el, { y: 50, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  // showcase: wordmark rises, video slowly zooms
  gsap.fromTo('.sc-word', { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, ease: 'power2.out', scrollTrigger: { trigger: '.showcase', start: 'top 70%', end: 'top 10%', scrub: true } });
  gsap.fromTo('.sc-video', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.showcase', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.mission-media img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.mission-media', start: 'top bottom', end: 'bottom top', scrub: true } });
}

/* counters */
function counters() {
  $$('[data-count]').forEach((el) => ScrollTrigger.create({
    trigger: el, start: 'top 90%', once: true,
    onEnter: () => { const o = { v: 0 }; gsap.to(o, { v: +el.dataset.count, duration: 1.8, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v)) }); },
  }));
}

/* process steps light up as you pass them */
function process() {
}

/* videos only play while on screen */
function videos() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const p = e.target.play(); p && p.catch(() => {}); } else e.target.pause(); }), { threshold: 0.05 });
  $$('video').forEach((v) => io.observe(v));
}

/* service details modal */
function modal() {
  const data = JSON.parse($('#svc-data').textContent);
  const icons = Object.fromEntries([...$('#ico-tpl').content.querySelectorAll('[data-k]')].map((n) => [n.dataset.k, n.innerHTML]));
  const m = $('.modal');
  let last;
  const open = (i) => {
    const [t, d, list, k] = data[i];
    last = document.activeElement;
    $('.m-ico', m).innerHTML = icons[k] || '';
    $('.m-n', m).textContent = `Service ${String(i + 1).padStart(2, '0')} / ${String(data.length).padStart(2, '0')}`;
    $('#m-t').textContent = t; $('.m-d', m).textContent = d;
    $('.m-list', m).innerHTML = list.map((x) => `<li>${x}</li>`).join('');
    m.hidden = false; lenis.stop();
    gsap.fromTo('.m-back', { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo('.m-box', { y: 40, scale: 0.97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' });
    $('.m-x', m).focus();
  };
  const close = () => {
    gsap.to('.m-box', { y: 24, opacity: 0, duration: 0.22 });
    gsap.to('.m-back', { opacity: 0, duration: 0.22, onComplete: () => { m.hidden = true; lenis.start(); last && last.focus(); } });
  };
  $$('.svc').forEach((b) => b.addEventListener('click', () => open(+b.dataset.d)));
  $$('[data-close]', m).forEach((b) => b.addEventListener('click', close));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) close(); });
}

/* faq: only one open at a time */
function faq() {
  const items = $$('.qa');
  items.forEach((d) => d.addEventListener('toggle', () => { if (d.open) items.forEach((o) => o !== d && (o.open = false)); setTimeout(() => ScrollTrigger.refresh(), 50); }));
}


/* slides: when a section ends, it stays put while orange floods the screen from the bottom-right
   corner to the top-left; then the next section slides up over it like the next slide. */
function slides() {
  const list = $$('.slide');
  // phones/tablets: no pinning (it fights the mobile address bar and shifts tap targets);
  // sections stack with rounded tops and rise in gently instead
  if (!matchMedia('(min-width: 900px)').matches) {
    document.documentElement.classList.add('no-pin');
    if (reduce) return;
    // a short orange wash (bottom-right to top-left) each time a new section arrives while scrolling down
    const wash = document.createElement('div');
    wash.className = 'm-wipe';
    wash.setAttribute('aria-hidden', 'true');
    document.body.appendChild(wash);
    let busy = false;
    const play = () => {
      if (busy) return; busy = true;
      gsap.timeline({ onComplete: () => (busy = false) })
        .set(wash, { '--r': '0%', opacity: 1 })
        .to(wash, { '--r': '260%', duration: 1.5, ease: 'sine.inOut' })
        .to(wash, { opacity: 0, duration: 1.1, ease: 'sine.inOut' }, '-=0.25');
    };
    list.forEach((sec, i) => {
      if (i === 0) return;
      gsap.from(sec, { y: 70, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 95%' } });
      if (!sec.classList.contains('caps')) ScrollTrigger.create({ trigger: sec, start: 'top 75%', onEnter: play });
    });
    // touch screens have no hover: highlight cards as they pass the middle of the screen
    $$('.pcard, .svc, .tcard, .pc, .caps article').forEach((el) => ScrollTrigger.create({
      trigger: el, start: 'top 60%', end: 'bottom 40%', toggleClass: 'in-view',
    }));
    return;
  }
  list.forEach((sec, i) => {
    sec.style.zIndex = String(i + 1);
    const wipe = document.createElement('div');
    wipe.className = 'wipe';
    wipe.setAttribute('aria-hidden', 'true');
    if (!sec.classList.contains('mission')) sec.appendChild(wipe); // Mission hands over to Capabilities without the orange wipe
    const spacer = document.createElement('div');
    spacer.className = 'slide-spacer';
    sec.after(spacer);
    if (reduce) return;
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: sec, start: 'bottom bottom', end: () => '+=' + innerHeight * 3, pin: true, pinSpacing: false, scrub: 0.9, invalidateOnRefresh: true,
        onLeave: () => gsap.set(sec, { autoAlpha: 0 }), onEnterBack: () => gsap.set(sec, { autoAlpha: 1 }),
      },
    })
      .to({}, { duration: 0.8 }) // pause so the end of the section can be read before the wipe
      .fromTo(sec.classList.contains('mission') ? {} : wipe, { '--r': '0%' }, { '--r': '260%', duration: 1.2, ease: 'power1.inOut' })
      .to({}, { duration: 1 });
    // the section rising over the previous one: grows from 90% to full size, corners settle, content lifts in
    if (i > 0) {
      const inner = sec.querySelector(':scope > .wrap, :scope > .sc-in');
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top bottom', end: () => (sec.offsetHeight >= innerHeight ? 'top top' : 'bottom bottom'), scrub: 0.6, invalidateOnRefresh: true } });
      tl.fromTo(sec, { scale: 0.9, borderTopLeftRadius: 64, borderTopRightRadius: 64 }, { scale: 1, borderTopLeftRadius: 0, borderTopRightRadius: 0 }, 0); // square once it fills the screen, so no corner gaps
      if (inner) tl.fromTo(inner, { y: 140, autoAlpha: 0.3 }, { y: 0, autoAlpha: 1 }, 0);
    }
  });
}

/* background videos: lighter file on small screens */
function bgVideos() {
  const small = matchMedia('(max-width: 760px)').matches;
  $$('video.bgv').forEach((v) => {
    v.src = small ? v.dataset.srcM : v.dataset.src;
    v.addEventListener('playing', () => v.classList.add('ready'), { once: true });
    const rate = parseFloat(v.dataset.rate || '1');
    const setRate = () => { v.defaultPlaybackRate = rate; v.playbackRate = rate; };
    setRate(); v.addEventListener('loadedmetadata', setRate); v.addEventListener('play', setRate);
  });
}

function clock() {
  const el = $('.ams-time'); if (!el) return;
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' });
  const tick = () => (el.textContent = f.format(new Date()));
  tick(); setInterval(tick, 30000);
}

clock(); bgVideos(); slides(); hero(); reveals(); counters(); process(); videos(); modal(); faq(); nav();
const refresh = () => ScrollTrigger.refresh();
addEventListener('load', () => { lenis.scrollTo(0, { immediate: true }); window.scrollTo(0, 0); refresh(); });
document.fonts?.ready.then(refresh);
$$('img').forEach((img) => !img.complete && img.addEventListener('load', refresh, { once: true }));
