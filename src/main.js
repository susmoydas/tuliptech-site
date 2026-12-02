import './styles.css';
import '@fontsource-variable/inter';
import '@fontsource/geist-mono/400.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* smooth scroll */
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
  ScrollTrigger.create({ trigger: '.hero', start: 'bottom 84px', onEnter: () => el.classList.add('solid'), onLeaveBack: () => el.classList.remove('solid') });
  $$('.dark, .showcase').forEach((sec) => ScrollTrigger.create({
    trigger: sec, start: 'top 42px', end: 'bottom 42px',
    onToggle: (s) => { if (s.isActive) el.classList.add('on-dark'); else if (!$$('.dark, .showcase').some((x) => { const r = x.getBoundingClientRect(); return r.top <= 42 && r.bottom > 42; })) el.classList.remove('on-dark'); },
  }));
  // hide on scroll down, show on scroll up
  let last = 0;
  lenis.on('scroll', ({ scroll }) => {
    if (scroll > innerHeight && scroll > last + 4) el.classList.add('hide');
    else if (scroll < last - 4 || scroll < innerHeight) el.classList.remove('hide');
    last = scroll;
  });
}

/* hero: load-in + subtle parallax (explicit from-values, so scrolling back always restores it) */
function hero() {
  if (reduce) return;
  gsap.from('.hero h1 span', { yPercent: 60, autoAlpha: 0, duration: 1.1, ease: 'power4.out', stagger: 0.1, delay: 0.15 });
  gsap.from('.hero-copy p, .hero-copy .btn', { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.45 });
  gsap.from('.hero-card', { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', delay: 0.6 });
  gsap.from('.nav > *', { y: -20, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06, delay: 0.1 });
  const t = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.fromTo('.hero-video', { yPercent: 0, scale: 1.04 }, { yPercent: 18, scale: 1.12, ease: 'none', scrollTrigger: t });
  gsap.fromTo('.hero-in', { y: 0, autoAlpha: 1 }, { y: -80, autoAlpha: 0, ease: 'none', immediateRender: false, scrollTrigger: { ...t, end: '60% top' } });
}

/* scroll reveals */
function reveals() {
  if (reduce) return;
  $$('.big').forEach((h) => gsap.from(h, { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
  $$('.label').forEach((l) => gsap.from(l, { x: -14, autoAlpha: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: l, start: 'top 92%' } }));
  const groups = ['.stat-cards > *', '.logos > *', '.prod-list > *', '.prod-mob > *','.svc-grid > *', '.caps-grid > *', '.nums > *', '.steps > *', '.team-grid > *', '.faq-list > *', '.foot-cols > *'];
  groups.forEach((sel) => {
    const items = $$(sel);
    if (!items.length) return;
    gsap.from(items, { y: 50, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: items[0].parentElement, start: 'top 85%' } });
  });
  // each block reveals on its own trigger (sharing one trigger left far-away cards half-animated)
  $$('.quote, .prod-view, .testi-score, .mission-media, .proc-card').forEach((el) =>
    gsap.from(el, { y: 50, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  // showcase: wordmark rises, video slowly zooms
  gsap.fromTo('.sc-word', { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, ease: 'power2.out', scrollTrigger: { trigger: '.showcase', start: 'top 70%', end: 'top 10%', scrub: true } });
  gsap.fromTo('.sc-video', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.showcase', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.mission-media img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.mission-media', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.foot-word', { yPercent: 30 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.foot-word', start: 'top bottom', end: 'bottom bottom', scrub: true } });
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
  $$('.step').forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 65%', onEnter: () => s.classList.add('on'), onLeaveBack: () => s.classList.remove('on') }));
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

/* products: pick a product on the left, preview + visit button on the right */
function products() {
  const items = $$('.pl-item'), panels = $$('.pp');
  const show = (i) => {
    items.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
    panels.forEach((p, k) => p.classList.toggle('on', k === i));
  };
  items.forEach((b, i) => {
    b.addEventListener('click', () => show(i));
    b.addEventListener('mouseenter', () => matchMedia('(hover: hover)').matches && show(i));
  });
}

/* section entry: a soft orange light sweeps from the bottom-right to the top-left of the screen */
function sweep() {
  if (reduce) return;
  const light = $('.sweep i');
  let busy = false;
  const play = () => {
    if (busy) return; busy = true;
    gsap.timeline({ onComplete: () => (busy = false) })
      .set(light, { x: innerWidth * 1.15, y: innerHeight * 1.15, opacity: 0 })
      .to(light, { x: -innerWidth * 0.15, y: -innerHeight * 0.25, duration: 1.5, ease: 'power2.inOut' }, 0)
      .to(light, { opacity: 1, duration: 0.45, ease: 'power1.out' }, 0)
      .to(light, { opacity: 0, duration: 0.6, ease: 'power1.in' }, 0.9);
  };
  $$('main > section:not(.hero), footer').forEach((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 70%', onEnter: play }));
}

products(); sweep(); hero(); reveals(); counters(); process(); videos(); modal(); faq(); nav();
const refresh = () => ScrollTrigger.refresh();
addEventListener('load', refresh);
document.fonts?.ready.then(refresh);
$$('img').forEach((img) => !img.complete && img.addEventListener('load', refresh, { once: true }));
