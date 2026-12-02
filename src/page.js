// Entry for the inner pages (About, Services, Contact, Privacy, Terms):
// same look and smooth scroll as the home page, without the slide transitions.
import './styles.css';
import '@fontsource-variable/inter';
import '@fontsource/geist-mono/400.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

// nav is always the solid floating bar on inner pages
$('#nav').classList.add('solid');

// mark the current page in the nav
$$('.nav-links a').forEach((a) => { if (a.getAttribute('href') === location.pathname) a.classList.add('is-current'); });

if (!reduce) {
  gsap.from('.p-hero .label, .p-hero h1, .p-hero p', { y: 30, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.1 });
  const groups = ['.p-two > *', '.p-nums > *', '.bio-grid > *', '.sfull-grid > *', '.core-grid > *', '.chip-row', '.c-side > *', '.c-form', '.legal', '.foot-cols > *'];
  groups.forEach((sel) => {
    const items = $$(sel);
    if (items.length) gsap.from(items, { y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: items[0].parentElement, start: 'top 88%' } });
  });
  $$('.big').forEach((h) => gsap.from(h, { y: 30, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 90%' } }));
}

// contact form: compose an email in the visitor's mail app
const form = $('#contact-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const d = Object.fromEntries(new FormData(form));
    const body = `${d.message}\n\n${d.name}${d.company ? ' — ' + d.company : ''}\n${d.email}${d.phone ? '\n' + d.phone : ''}`;
    location.href = `mailto:tuliptech.nl.services@gmail.com?subject=${encodeURIComponent(d.subject || 'Project enquiry')}&body=${encodeURIComponent(body)}`;
  });
}

addEventListener('load', () => ScrollTrigger.refresh());
