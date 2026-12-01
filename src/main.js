import './styles.css';
import '@fontsource-variable/manrope';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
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
    hero();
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
  gsap.set('.hero-media > video', { scale: 1.7 });
  gsap.set('.pre-line > span', { yPercent: 115 });
  gsap.set('.hero-mark', { autoAlpha: 0, scale: 0.7 });
  gsap.set('.explore', { autoAlpha: 0, y: 30 });
  gsap.timeline({ onComplete: done })
    .to('.pre-line > span', { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07 }, 0.1)
    .to(s, { w: Math.min(vw * 0.34, 420), h: Math.min(vh * 0.4, 300), r: 8, duration: 0.9, ease: 'power3.inOut', onUpdate: clip }, 0.35)
    .to('.hero-media > video', { scale: 1.35, duration: 0.9, ease: 'power3.inOut' }, 0.35)
    .to(s, { w: vw - 16, h: vh - 16, r: 4, duration: 0.75, ease: 'power3.inOut', onUpdate: clip }, 1.25)
    .to('.pre-l', { x: -80, duration: 0.75, ease: 'power3.inOut' }, 1.25)
    .to('.pre-r', { x: 80, duration: 0.75, ease: 'power3.inOut' }, 1.25)
    .to(s, { w: vw, h: vh, r: 0, duration: 0.45, ease: 'power2.out', onUpdate: clip }, 2.0)
    .to('.hero-media > video', { scale: 1, duration: 1.2, ease: 'power3.out' }, 1.25)
    .to('.hero-mark', { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(1.6)' }, 1.95)
    .to('.explore', { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 2.15);
}
function revealIntro() {
  gsap.from('.intro .ln > span', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.1, scrollTrigger: { trigger: '.intro', start: 'top 70%' } });
}

/* ---------- 2. hero: curtain reveal ---------- */
function hero() {
  const video = $('.hero-video');
  const play = () => { const p = video.play(); p && p.catch(() => {}); };
  // the pinned hero sits under the page; hide it (and pause the video) once covered, show + resume when scrolling back
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: '+=100%', pin: true, pinSpacing: false, anticipatePin: 1,
    onLeave: () => { gsap.set('.hero', { autoAlpha: 0 }); video.pause(); },
    onEnterBack: () => { gsap.set('.hero', { autoAlpha: 1 }); play(); } });
  play();
  const t = { trigger: '.hero', start: 'top top', end: '+=100%', scrub: true };
  // explicit start values: scrolling back to the top always restores the finished hero, never the preloader state
  gsap.fromTo('.hero-media > video', { yPercent: 0, scale: 1 }, { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: t });
  gsap.fromTo('.hero-mark', { scale: 1, autoAlpha: 1 }, { scale: 0.6, autoAlpha: 0, ease: 'none', scrollTrigger: { ...t, end: '+=55%' } });
  gsap.fromTo('.explore', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -40, ease: 'none', scrollTrigger: { ...t, end: '+=35%' } });
  gsap.fromTo('.hero-text', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', scrollTrigger: { ...t, end: '+=10%' } });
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
  ScrollTrigger.create({ trigger: '.stats', start: 'top 88%', once: true, onEnter: () => $$('[data-count]').forEach(count) });
  if (!reduce) {
    gsap.to('.stat-card', { y: -8, duration: 3.4, ease: 'sine.inOut', repeat: -1, yoyo: true });
    gsap.to('.talk-card', { y: 8, duration: 3.9, ease: 'sine.inOut', repeat: -1, yoyo: true });
    gsap.fromTo('.band > img', { yPercent: -8, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
}

/* ---------- 5. services: pinned 3D prism ---------- */
function services() {
  const section = $('.services');
  const faces = $$('.svc-face');
  const rail = $$('.svc-rail button');
  const mm = gsap.matchMedia();
  const setRail = (i) => rail.forEach((b, k) => b.classList.toggle('is-active', k === i));

  mm.add('(min-width: 1025px) and (prefers-reduced-motion: no-preference)', () => {
    section.classList.add('svc-anim');
    const prism = $('.svc-prism');
    const wrap = $('.svc-wrap');
    const stageH = () => wrap.getBoundingClientRect().height;
    const leftW = () => $('.svc-left').getBoundingClientRect().width;
    const set = () => gsap.set(prism, { z: -stageH() / 2 });
    set();
    ScrollTrigger.addEventListener('refreshInit', set);

    const STEP = 1.4;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section, start: 'top top', end: () => '+=' + Math.round(innerHeight * 4.6), pin: '.svc-pin', scrub: 0.7, invalidateOnRefresh: true,
        onUpdate: () => setRail(Math.min(3, Math.floor((tl.time() + 0.2) / STEP))),
      },
    });
    faces.forEach((face, i) => {
      const title = $('.svc-title', face);
      tl.fromTo(title, { x: 0 }, { x: () => -Math.max(0, title.scrollWidth - leftW() + 70), ease: 'none', duration: STEP }, i * STEP);
      if (i < faces.length - 1) tl.to(prism, { rotationX: (i + 1) * 90, duration: 0.4, ease: 'power2.inOut' }, i * STEP + 1.0);
    });
    gsap.fromTo('.svc-stage', { scale: 0.86, autoAlpha: 0.2 }, { scale: 1, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top 90%', end: 'top 10%', scrub: true } });

    const go = (i) => {
      i = Math.max(0, Math.min(3, i));
      const st = tl.scrollTrigger;
      lenis.scrollTo(st.start + ((i * STEP + 0.35) / tl.duration()) * (st.end - st.start), { duration: 1.3 });
    };
    const idx = () => Math.min(3, Math.floor((tl.time() + 0.2) / STEP));
    const onRail = rail.map((b, i) => { const f = () => go(i); b.addEventListener('click', f); return [b, f]; });
    const up = () => go(idx() - 1), down = () => go(idx() + 1);
    $('.svc-prev').addEventListener('click', up);
    $('.svc-next').addEventListener('click', down);
    return () => {
      section.classList.remove('svc-anim');
      ScrollTrigger.removeEventListener('refreshInit', set);
      onRail.forEach(([b, f]) => b.removeEventListener('click', f));
      $('.svc-prev').removeEventListener('click', up);
      $('.svc-next').removeEventListener('click', down);
      gsap.set([prism, '.svc-title', '.svc-stage'], { clearProps: 'all' });
    };
  });
}

/* ---------- 6. cases accordion ---------- */
function cases() {
  const cards = $$('.case');
  const open = (c) => cards.forEach((k) => { const on = k === c; k.classList.toggle('is-active', on); k.setAttribute('aria-expanded', on); });
  cards.forEach((c) => {
    let t;
    c.addEventListener('mouseenter', () => { if (!matchMedia('(hover: hover) and (min-width: 1025px)').matches) return; clearTimeout(t); t = setTimeout(() => open(c), 180); });
    c.addEventListener('mouseleave', () => clearTimeout(t));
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

  const track = $('.marquee-track');
  const unit = track.firstElementChild;
  while (track.scrollWidth < innerWidth * 3) track.appendChild(unit.cloneNode(true));
  const half = () => unit.getBoundingClientRect().width;
  let x = 0, boost = 1;
  lenis.on('scroll', ({ velocity }) => { boost = 1 + Math.min(Math.abs(velocity) * 0.5, 5); });
  gsap.ticker.add(() => { boost += (1 - boost) * 0.06; x -= 0.7 * boost; const w = half(); if (x <= -w) x += w; track.style.transform = `translate3d(${x}px,0,0)`; });
}


/* ---------- 8. service details modal ---------- */
function serviceModal() {
  const data = JSON.parse($('#svc-data').textContent);
  const m = $('.svc-modal');
  let last;
  const open = (i) => {
    const [t, d, list] = data[i];
    last = document.activeElement;
    $('.svcm-n', m).textContent = String(i + 1).padStart(2, '0') + ' / ' + String(data.length).padStart(2, '0');
    $('#svcm-t').textContent = t; $('.svcm-d', m).textContent = d;
    $('.svcm-img img', m).src = `/img/svc-${i + 1}.webp`; $('.svcm-img img', m).alt = t;
    $('.svcm-list', m).innerHTML = list.map((x) => `<li>${x}</li>`).join('');
    m.hidden = false; lenis.stop();
    gsap.fromTo('.svcm-backdrop', { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo('.svcm-box', { y: 40, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' });
    $('.svcm-x', m).focus();
  };
  const close = () => {
    gsap.to('.svcm-box', { y: 30, opacity: 0, duration: 0.25 });
    gsap.to('.svcm-backdrop', { opacity: 0, duration: 0.25, onComplete: () => { m.hidden = true; lenis.start(); last && last.focus(); } });
  };
  $$('.svc-more').forEach((b) => b.addEventListener('click', () => open(Number(b.dataset.d))));
  $$('[data-close]', m).forEach((b) => b.addEventListener('click', close));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) close(); });
}

intro(); nav(); stats(); services(); cases(); advantages(); serviceModal();
// recalc once images + fonts have their final size, so pins never land in the wrong place
const refresh = () => ScrollTrigger.refresh();
window.addEventListener('load', refresh);
document.fonts?.ready.then(refresh);
$$('img').forEach((img) => !img.complete && img.addEventListener('load', refresh, { once: true }));
