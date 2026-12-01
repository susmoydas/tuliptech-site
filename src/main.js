import './styles.css';
import '@fontsource-variable/manrope';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const desktop = '(min-width: 1025px) and (prefers-reduced-motion: no-preference)';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
window.__lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

/* anchor links */
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const target = id === '#top' ? 0 : $(id);
  if (target === null) return;
  e.preventDefault();
  lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
}));

/* ---------- 1. intro / preloader ---------- */
function intro() {
  const media = $('.hero-media');
  const done = () => {
    media.style.clipPath = 'none';
    document.documentElement.classList.remove('is-loading');
    lenis.start();
    ScrollTrigger.refresh();
    revealIntro();
  };
  if (reduce) { done(); return; }
  lenis.stop();
  const vw = innerWidth, vh = innerHeight;
  const s = { w: 150, h: 150, r: 6 };
  const clip = () => { media.style.clipPath = `inset(${Math.max(0, (vh - s.h) / 2)}px ${Math.max(0, (vw - s.w) / 2)}px round ${s.r}px)`; };
  clip();
  gsap.set('.hero-media > img', { scale: 1.7 });
  gsap.set('.pre-line > span', { yPercent: 115 });
  gsap.set('.hero-mark', { autoAlpha: 0, scale: 0.7 });
  gsap.set('.explore', { autoAlpha: 0, y: 30 });
  gsap.timeline({ onComplete: done })
    .to('.pre-line > span', { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07 }, 0.1)
    .to(s, { w: Math.min(vw * 0.34, 420), h: Math.min(vh * 0.4, 300), r: 8, duration: 0.9, ease: 'power3.inOut', onUpdate: clip }, 0.35)
    .to('.hero-media > img', { scale: 1.35, duration: 0.9, ease: 'power3.inOut' }, 0.35)
    .to(s, { w: vw - 16, h: vh - 16, r: 4, duration: 0.75, ease: 'power3.inOut', onUpdate: clip }, 1.25)
    .to('.pre-l', { x: -80, duration: 0.75, ease: 'power3.inOut' }, 1.25)
    .to('.pre-r', { x: 80, duration: 0.75, ease: 'power3.inOut' }, 1.25)
    .to(s, { w: vw, h: vh, r: 0, duration: 0.45, ease: 'power2.out', onUpdate: clip }, 2.0)
    .to('.hero-media > img', { scale: 1, duration: 1.2, ease: 'power3.out' }, 1.25)
    .to('.hero-mark', { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(1.6)' }, 1.95)
    .to('.explore', { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 2.15);
}
function revealIntro() {
  gsap.from('.intro .ln > span', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.1, scrollTrigger: { trigger: '.intro', start: 'top 70%' } });
}

/* ---------- 2. hero: curtain reveal ---------- */
function hero() {
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: '+=100%', pin: true, pinSpacing: false, anticipatePin: 1,
    // hide the pinned hero once the page has covered it, so its image can never flash behind later sections
    onLeave: () => gsap.set('.hero', { autoAlpha: 0 }), onEnterBack: () => gsap.set('.hero', { autoAlpha: 1 }) });
  const t = { trigger: '.hero', start: 'top top', end: '+=100%', scrub: true };
  gsap.to('.hero-media > img', { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: t });
  gsap.to('.hero-mark', { scale: 0.6, autoAlpha: 0, ease: 'none', scrollTrigger: { ...t, end: '+=55%' } });
  gsap.to('.explore', { autoAlpha: 0, y: -40, ease: 'none', scrollTrigger: { ...t, end: '+=35%' } });
  gsap.to('.hero-text', { autoAlpha: 0, scrollTrigger: { ...t, end: '+=10%' } });
  $('.explore').addEventListener('click', (e) => { e.preventDefault(); lenis.scrollTo('#about', { duration: 1.6 }); });
}

/* ---------- 3. nav ---------- */
function nav() {
  const el = $('.nav');
  ScrollTrigger.create({ trigger: '.intro', start: 'top 55%', onEnter: () => el.classList.add('in'), onLeaveBack: () => el.classList.remove('in') });
  $$('[data-theme="dark"]').forEach((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 60px', end: 'bottom 60px', onToggle: (self) => el.classList.toggle('on-dark', self.isActive) }));
  const links = $$('.nav-links a');
  $$('section[id]').forEach((sec) => {
    const link = links.find((l) => l.dataset.s === sec.id);
    if (!link) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 45%', end: 'bottom 45%', onToggle: (self) => self.isActive && links.forEach((l) => l.classList.toggle('is-active', l === link)) });
  });
}

/* ---------- 4. intro stats ---------- */
function stats() {
  const count = (el) => {
    const o = { v: 0 }, n = Number(el.dataset.count);
    gsap.to(o, { v: n, duration: 1.8, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v)) });
  };
  $$('[data-count]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => count(el) }));
  if (!reduce) {
    gsap.to('.stat-card', { y: -8, duration: 3.4, ease: 'sine.inOut', repeat: -1, yoyo: true });
    gsap.to('.talk-card', { y: 8, duration: 3.9, ease: 'sine.inOut', repeat: -1, yoyo: true });
    gsap.fromTo('.band > img', { yPercent: -8, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
}

/* ---------- 5. manifesto -> services -> numbers (video-style scenes) ---------- */
function scenes() {
  const mm = gsap.matchMedia();
  mm.add(desktop, () => {
    // 5a. manifesto: words light up, then a navy panel zooms open into "Our Services"
    const words = $$('.mf-h .w');
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.manifesto', start: 'top top', end: '+=220%', pin: '.mf-pin', scrub: 0.6, anticipatePin: 1 } });
    tl.fromTo(words, { opacity: 0.12, yPercent: 30 }, { opacity: 1, yPercent: 0, stagger: 0.12, duration: 0.6, ease: 'power2.out' })
      .fromTo('.mf-side, .manifesto .mf-kicker', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4 }, '<0.3')
      .to('.mf-panel-in', { opacity: 1, duration: 0.25 }, '+=0.3')
      .to('.mf-h, .mf-side, .manifesto .mf-kicker', { scale: 0.92, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, '<0.1')
      .to('.mf-panel-in', { clipPath: 'inset(0% 0% round 0px)', duration: 1, ease: 'power3.inOut' }, '<');

    // 5b. services: cards fly in from depth around the title, then drift past the camera
    const sec = $('.svc');
    sec.classList.add('is-anim');
    const cards = $$('.svc-card');
    const spots = [[-0.33, -0.18], [0.33, -0.14], [-0.32, 0.2], [0.33, 0.18]];
    const len = () => '+=' + innerHeight * 4;
    const stl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: len, pin: '.svc-pin', scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true } });
    stl.to({}, { duration: 0.35 }, 0);
    cards.forEach((card, i) => {
      const [sx, sy] = spots[i];
      const X = () => sx * innerWidth, Y = () => sy * innerHeight;
      const at = 0.35 + i * 0.75;
      stl.fromTo(card, { x: () => X() * 0.15, y: () => Y() * 0.15, scale: 0.25, autoAlpha: 0, rotation: sx > 0 ? 6 : -6 },
        { x: X, y: Y, scale: 1, autoAlpha: 1, rotation: 0, duration: 0.7, ease: 'power2.out' }, at)
        .to(card, { x: () => X() * 2.1, y: () => Y() * 2.1, scale: 1.5, autoAlpha: 0, duration: 0.8, ease: 'power2.in' }, at + 1.2);
    });
    stl.to('.svc-head', { scale: 0.85, autoAlpha: 0, duration: 0.5 }, '>-0.4');
    stl.fromTo('.svc-progress b', { scaleX: 0 }, { scaleX: 1, duration: stl.duration() }, 0);
    gsap.to('.svc-dots', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: len, scrub: true } });

    return () => { sec.classList.remove('is-anim'); gsap.set(['.svc-card', '.svc-head', '.mf-panel-in', '.mf-panel-in span', '.mf-h', '.mf-h .w', '.mf-side', '.mf-kicker'], { clearProps: 'all' }); };
  });

  // 5c. numbers: striped bars grow from the floor (all sizes)
  if (!reduce) {
    gsap.fromTo('.bar-col', { scaleY: 0 }, { scaleY: 1, ease: 'power3.out', duration: 1.4, stagger: 0.12, scrollTrigger: { trigger: '.bars', start: 'top 80%' } });
    gsap.from('.bar-label', { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.bars', start: 'top 80%' } });
    gsap.from('.num-head h2', { yPercent: 30, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.numbers', start: 'top 75%' } });
  }
}

/* ---------- 6. cases accordion ---------- */
function cases() {
  const cards = $$('.case');
  const open = (c) => cards.forEach((k) => { const on = k === c; k.classList.toggle('is-active', on); k.setAttribute('aria-expanded', on); });
  cards.forEach((c) => {
    c.addEventListener('mouseenter', () => matchMedia('(hover: hover) and (min-width: 1025px)').matches && open(c));
    c.addEventListener('focus', () => open(c));
    c.addEventListener('click', () => open(c));
    c.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); open(c); } });
  });
  if (!reduce) gsap.from('.case', { y: 90, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: '.case-row', start: 'top 85%' } });
  if (!reduce) gsap.from('.cases-head h2 span', { yPercent: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '.cases-head', start: 'top 85%' } });
}

/* ---------- 7. advantages + footer ---------- */
function advantages() {
  const row = $('.adv-row');
  $$('.adv-ctl button').forEach((b, i) => b.addEventListener('click', () => row.scrollBy({ left: i ? 320 : -320, behavior: 'smooth' })));
  if (reduce) return;
  gsap.from('.adv-row article', { y: 80, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.adv-row', start: 'top 88%' } });
  gsap.from('.adv-head > *', { y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.adv-head', start: 'top 88%' } });
  const loop = (sel, vars) => gsap.to(sel, { ease: 'sine.inOut', repeat: -1, yoyo: true, ...vars });
  loop('.s1 i:nth-child(1)', { x: 32, duration: 2.4 }); loop('.s1 i:nth-child(2)', { x: -26, y: 14, duration: 2.8 });
  loop('.s2 b', { y: -8, x: -12, duration: 1.8 }); loop('.s2 i', { rotation: 10, transformOrigin: '50% 0%', duration: 2.4 });
  loop('.s3 b', { scaleX: 0.55, duration: 1.6 }); loop('.s3 i:nth-child(1)', { x: 10, duration: 1.6 }); loop('.s3 i:nth-child(3)', { x: -10, duration: 1.6 });
  gsap.to('.adv-row article', { opacity: 0.55, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top 85%', end: 'top 25%', scrub: true } });

  const track = $('.marquee-track');
  const unit = track.firstElementChild;
  while (track.scrollWidth < innerWidth * 3) track.appendChild(unit.cloneNode(true));
  const half = () => unit.getBoundingClientRect().width;
  let x = 0, boost = 1;
  lenis.on('scroll', ({ velocity }) => { boost = 1 + Math.min(Math.abs(velocity) * 0.5, 5); });
  gsap.ticker.add(() => { boost += (1 - boost) * 0.06; x -= 0.7 * boost; const w = half(); if (x <= -w) x += w; track.style.transform = `translate3d(${x}px,0,0)`; });
}

intro(); hero(); nav(); stats(); scenes(); cases(); advantages();
// recalc once images + fonts have their final size, so pins never land in the wrong place
const refresh = () => ScrollTrigger.refresh();
window.addEventListener('load', refresh);
document.fonts?.ready.then(refresh);
$$('img').forEach((img) => !img.complete && img.addEventListener('load', refresh, { once: true }));
