# TulipTech — Website

Scroll-driven landing page for TulipTech, built with Vite, GSAP (ScrollTrigger) and Lenis.

```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
```

## Sections and effects
1. **Intro**: masked text rise, image box expands to full screen (clip-path)
2. **Hero**: pinned; the white intro section slides over it like a curtain
3. **Services**: pinned, 3D prism flip (rotateX) between 4 services, title slides horizontally on scroll
4. **Cases**: flex accordion; hover/focus/click expands a card
5. **Advantages**: dark section stacks over cases, looping shape animations
6. **Footer**: gradient marquee that speeds up with scroll velocity

Desktop effects run only at 1025px+ and without `prefers-reduced-motion`; otherwise sections stack normally.

## Images
`public/img/*.webp` are real 3D renders generated from Three.js scenes (`scripts/render3d`). To replace them with your own renders, keep the same file names and sizes (hero 2000x1333, band 2000x760, svc 1400x1000, case 1000x700).
