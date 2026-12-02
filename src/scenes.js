// Live 3D "video" backgrounds, rendered in the browser with three.js.
// Each scene only renders while its canvas is on screen.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const ORANGE = 0xff5a1f, ORANGE2 = 0xff8a4c, PEACH = 0xffc29e, CREAM = 0xf1e6dc, WHITE = 0xf4f2ef;

function base(canvas, bg) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize);
  return { renderer, scene, camera };
}

function loop(canvas, frame) {
  let on = false, raf = 0, t0 = performance.now();
  const tick = (now) => { frame((now - t0) / 1000); raf = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(tick); }
    else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
  }, { threshold: 0 }).observe(canvas);
}

const mat = (c, r = 0.45, m = 0) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, metalness: m, clearcoat: 0.3 });

/* hero: endless flight through nested orange frames */
export function heroScene(canvas) {
  const { renderer, scene, camera } = base(canvas, 0x120a06);
  scene.fog = new THREE.Fog(0x120a06, 8, 46);
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xfff0e0, 2.2); key.position.set(4, 6, 8); scene.add(key);
  const glow = new THREE.PointLight(ORANGE, 40, 30); scene.add(glow);
  const mats = [mat(ORANGE, 0.4), mat(ORANGE2, 0.45), mat(PEACH, 0.5), mat(WHITE, 0.6), mat(ORANGE, 0.35), mat(CREAM, 0.55)];
  const frames = [], N = 34, GAP = 1.35;
  const frameGeo = (s, t) => { // a square ring made of 4 bars
    const g = new THREE.Group();
    const bar = new THREE.BoxGeometry(s, t, t * 1.6);
    const side = new THREE.BoxGeometry(t, s, t * 1.6);
    return [[bar, 0, s / 2], [bar, 0, -s / 2], [side, s / 2, 0], [side, -s / 2, 0]];
  };
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group();
    const s = 7.5, t = 0.55;
    frameGeo(s, t).forEach(([geo, x, y]) => { const m = new THREE.Mesh(geo, mats[i % mats.length]); m.position.set(x, y, 0); g.add(m); });
    g.position.z = -i * GAP;
    g.rotation.z = i * 0.045;
    scene.add(g); frames.push(g);
  }
  // white outer walls hint
  const walls = new THREE.Mesh(new THREE.BoxGeometry(14, 14, 60), new THREE.MeshStandardMaterial({ color: 0x2a1a12, side: THREE.BackSide, roughness: 1 }));
  walls.position.z = -20; scene.add(walls);
  camera.position.set(0.6, -0.4, 6);
  loop(canvas, (t) => {
    const speed = 1.1;
    frames.forEach((f, i) => {
      f.position.z += speed / 60;
      if (f.position.z > 7) { f.position.z -= N * GAP; }
      f.rotation.z += 0.0009;
    });
    camera.position.x = Math.sin(t * 0.25) * 0.9;
    camera.position.y = Math.cos(t * 0.2) * 0.6;
    camera.rotation.z = Math.sin(t * 0.15) * 0.12;
    camera.lookAt(0, 0, -20);
    glow.position.set(Math.sin(t * 0.4) * 2, Math.cos(t * 0.3) * 2, -6);
    renderer.render(scene, camera);
  });
}

/* showcase: rounded blocks and spheres drifting in the dark */
export function showcaseScene(canvas) {
  const { renderer, scene, camera } = base(canvas, 0x0b0b0b);
  scene.fog = new THREE.Fog(0x0b0b0b, 10, 34);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xfff0e0, 2.4); key.position.set(-6, 8, 6); scene.add(key);
  const rim = new THREE.PointLight(ORANGE, 60, 40); rim.position.set(6, -2, 2); scene.add(rim);
  const mats = [mat(ORANGE, 0.35), mat(ORANGE2, 0.4), mat(PEACH, 0.5), mat(CREAM, 0.5), mat(0x2b2b2b, 0.4, 0.3)];
  const items = [];
  const R = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 46; i++) {
    const s = R(0.5, 1.7);
    const geo = i % 3 === 0 ? new THREE.SphereGeometry(s * 0.6, 48, 32) : new RoundedBoxGeometry(s, s, s, 4, s * 0.12);
    const m = new THREE.Mesh(geo, mats[i % mats.length]);
    m.position.set(R(-14, 14), R(-8, 8), R(-22, 2));
    m.userData = { rx: R(-0.3, 0.3), ry: R(-0.3, 0.3), fy: R(0.2, 0.6), ph: R(0, 6) };
    scene.add(m); items.push(m);
  }
  camera.position.set(0, 0, 10);
  loop(canvas, (t) => {
    items.forEach((m) => {
      const u = m.userData;
      m.rotation.x += u.rx * 0.01; m.rotation.y += u.ry * 0.01;
      m.position.y += Math.sin(t * u.fy + u.ph) * 0.004;
    });
    camera.position.x = Math.sin(t * 0.12) * 2.5;
    camera.position.y = Math.cos(t * 0.1) * 1.2;
    camera.lookAt(0, 0, -8);
    rim.position.x = Math.sin(t * 0.5) * 8;
    renderer.render(scene, camera);
  });
}

export function startScenes() {
  try {
    const h = document.querySelector('.hero-canvas'); if (h) heroScene(h);
    const s = document.querySelector('.sc-canvas'); if (s) showcaseScene(s);
    document.documentElement.classList.add('webgl');
  } catch (e) { /* no WebGL: the poster images stay visible */ }
}
