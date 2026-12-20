// SUDSWORTH wash-program scene (three.js r187, bundled to assets/js/scene.min.js).
// One grooming room: a raised steel tub against an aqua-tiled wall. Each cycle of the
// program rises out of the water as a soap bubble holding that cycle's photograph; the
// camera pushes into the bubble, the bubble pops, and you are inside the photo.
// Driven entirely from a plain progress value s (0..7) set by script.js.

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const band = (t, a, b) => clamp((t - a) / (b - a));
const bump = (s, a, b, c, d) => Math.min(band(s, a, b), 1 - band(s, c, d));

const AQUA = '#A9E4E0';
const TUB = { w: 3.6, d: 1.6, h: 0.82, wall: 0.08, base: 0.55 };
const WATER_Y = TUB.base + 0.55;

function rand(seed) {
  let x = seed >>> 0;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return ((x >>> 0) % 100000) / 100000;
  };
}

function tileTexture(base, grout, jitter) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = grout;
  g.fillRect(0, 0, 512, 512);
  const r = rand(7);
  const n = 8, s = 512 / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const k = (r() - 0.5) * jitter;
      const col = new THREE.Color(base).offsetHSL(0, 0, k);
      g.fillStyle = '#' + col.getHexString();
      g.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
      const grad = g.createLinearGradient(x * s, y * s, x * s + s, y * s + s);
      grad.addColorStop(0, 'rgba(255,255,255,0.16)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function rippleNormal() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const a = (x / 256) * Math.PI * 2, b = (y / 256) * Math.PI * 2;
      const nx = Math.sin(a * 3 + Math.cos(b * 2) * 1.5) * 0.5 + Math.sin(a * 7 + b * 5) * 0.2;
      const ny = Math.cos(b * 4 + Math.sin(a * 2) * 1.2) * 0.5 + Math.cos(b * 9 - a * 3) * 0.2;
      const i = (y * 256 + x) * 4;
      img.data[i] = 128 + nx * 90;
      img.data[i + 1] = 128 + ny * 90;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function roundedAlpha() {
  const c = document.createElement('canvas');
  c.width = 272; c.height = 200;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, 272, 200);
  g.fillStyle = '#fff';
  g.beginPath();
  g.roundRect(2, 2, 268, 196, 16);
  g.fill();
  return new THREE.CanvasTexture(c);
}

export function createScene({ canvas, photos, onFrame }) {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(AQUA);
  scene.fog = new THREE.Fog(AQUA, 10, 22);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 50);

  // light: soft key from upper left, warm fill
  const key = new THREE.DirectionalLight('#ffffff', 1.4);
  key.position.set(-3, 6, 5);
  scene.add(key);
  scene.add(new THREE.HemisphereLight('#e9fffd', '#6a4c3e', 0.55));

  // room: tiled back wall and floor
  const wallTex = tileTexture('#BEEDEA', '#F4FFFE', 0.05);
  wallTex.repeat.set(7, 4.5);
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.35, metalness: 0 })
  );
  wall.position.set(0, 4.2, -1.25);
  scene.add(wall);
  const floorTex = tileTexture('#7FCFC9', '#D8F5F2', 0.06);
  floorTex.repeat.set(7, 5);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 3.6);
  scene.add(floor);

  // steel grooming tub on legs
  const steel = new THREE.MeshStandardMaterial({ color: '#dfe7e8', metalness: 1, roughness: 0.27 });
  const tub = new THREE.Group();
  const { w, d, h, wall: tw, base: tb } = TUB;
  const part = (gw, gh, gd, x, y, z) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(gw, gh, gd, 3, 0.03), steel);
    m.position.set(x, y, z);
    tub.add(m);
  };
  part(w, tw, d, 0, tb, 0);
  part(w, h, tw, 0, tb + h / 2, d / 2);
  part(w, h + 0.42, tw, 0, tb + (h + 0.42) / 2, -d / 2);
  part(tw, h, d, -w / 2, tb + h / 2, 0);
  part(tw, h, d, w / 2, tb + h / 2, 0);
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, w + 0.06, 24), steel);
  lip.rotation.z = Math.PI / 2;
  lip.position.set(0, tb + h, d / 2 + 0.01);
  tub.add(lip);
  for (const [x, z] of [[-1.6, 0.65], [1.6, 0.65], [-1.6, -0.65], [1.6, -0.65]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, tb, 16), steel);
    leg.position.set(x, tb / 2, z);
    tub.add(leg);
  }
  // hand shower on the backsplash
  const hose = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.25, tb + 0.6, -d / 2 + 0.06),
      new THREE.Vector3(1.5, tb + 0.2, -d / 2 + 0.25),
      new THREE.Vector3(1.55, tb + 1.2, -d / 2 + 0.2),
      new THREE.Vector3(1.35, tb + 1.95, -d / 2 + 0.12),
    ]), 48, 0.022, 8, false),
    new THREE.MeshStandardMaterial({ color: '#b9c4c6', metalness: 0.9, roughness: 0.35 })
  );
  tub.add(hose);
  const head = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.02, 0), new THREE.Vector2(0.04, 0.12),
      new THREE.Vector2(0.11, 0.26), new THREE.Vector2(0.11, 0.3), new THREE.Vector2(0, 0.31),
    ], 32),
    steel
  );
  head.position.set(1.32, tb + 1.95, -d / 2 + 0.14);
  head.rotation.z = Math.PI * 0.85;
  tub.add(head);
  scene.add(tub);
  const showerMouth = new THREE.Vector3(1.12, tb + 1.7, -d / 2 + 0.16);

  // water
  const waterGeo = new THREE.PlaneGeometry(w - 0.16, d - 0.16, 48, 20);
  waterGeo.rotateX(-Math.PI / 2);
  const waterBase = waterGeo.attributes.position.array.slice();
  const ripple = rippleNormal();
  ripple.repeat.set(3, 1.4);
  const water = new THREE.Mesh(
    waterGeo,
    new THREE.MeshStandardMaterial({
      color: '#4FBFB8', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.92,
      normalMap: ripple, normalScale: new THREE.Vector2(0.35, 0.35),
    })
  );
  water.position.y = WATER_Y;
  scene.add(water);

  // foam heaped on the water (lather)
  const FOAM = small ? 150 : 260;
  const foamGeo = new THREE.SphereGeometry(1, 14, 10);
  const foam = new THREE.InstancedMesh(
    foamGeo,
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.45, iridescence: 0.5, iridescenceIOR: 1.3, sheen: 0.6, sheenColor: new THREE.Color('#e8dcff') }),
    FOAM
  );
  const foamSeed = [];
  {
    const r = rand(21);
    for (let i = 0; i < FOAM; i++) {
      const cx = (r() - 0.5) * (w - 0.4), cz = (r() - 0.5) * (d - 0.35);
      const near = Math.exp(-((cx * cx) / 1.4 + (cz * cz) / 0.5));
      foamSeed.push({ x: cx, z: cz, s: 0.05 + r() * 0.11 + near * 0.06, th: r(), y: r() * 0.18 * near });
    }
  }
  foam.frustumCulled = false;
  scene.add(foam);

  // small rising bubbles (tap to pop)
  const BUB = small ? 70 : 150;
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', transparent: true, opacity: 0.3, roughness: 0.02, metalness: 0,
    iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 720,
    envMapIntensity: 2.4, depthWrite: false,
  });
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), bubbleMat, BUB);
  bubbles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const bSeed = [];
  {
    const r = rand(5);
    for (let i = 0; i < BUB; i++) {
      bSeed.push({
        x: (r() - 0.5) * 6.4, z: -0.9 + r() * 2.2, sp: 0.05 + r() * 0.08, ph: r(),
        rad: 0.025 + r() * r() * 0.12, wob: r() * 6.28, th: r(), popped: -1,
      });
    }
  }
  bubbles.frustumCulled = false;
  bubbles.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 3, 0), 9);
  scene.add(bubbles);

  // the big program bubble with its photograph
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', roughness: 0, metalness: 0, transmission: 1, thickness: 0.02, ior: 1.1,
    iridescence: 1, iridescenceIOR: 1.33, iridescenceThicknessMinimum: 240, iridescenceThicknessMaximum: 820,
    specularIntensity: 1, envMapIntensity: 1.8, transparent: true,
  });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), shellMat);
  scene.add(shell);
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const loaded = photos.map(() => false);
  const textures = photos.map((url, i) => {
    const t = loader.load(url, () => { loaded[i] = true; dirty = true; });
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  });
  const photoMat = new THREE.MeshBasicMaterial({
    map: textures[0], alphaMap: roundedAlpha(), transparent: true, toneMapped: false, color: '#ffffff',
  });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.0), photoMat);
  scene.add(photo);

  // particles: droplets from pops, shower spray, dryer air, trimmed hair
  const DROPS = 420;
  const dropPos = new Float32Array(DROPS * 3).fill(-99);
  const dropVel = new Float32Array(DROPS * 3);
  const dropAge = new Float32Array(DROPS).fill(9);
  const dropGeo = new THREE.BufferGeometry();
  dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPos, 3));
  const drops = new THREE.Points(dropGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.035, transparent: true, opacity: 0.85, depthWrite: false }));
  drops.frustumCulled = false;
  scene.add(drops);
  let dropNext = 0;
  function burst(center, radius, count) {
    for (let k = 0; k < count; k++) {
      const i = dropNext; dropNext = (dropNext + 1) % DROPS;
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, q = Math.sqrt(1 - u * u);
      const nx = q * Math.cos(a), ny = u, nz = q * Math.sin(a);
      dropPos[i * 3] = center.x + nx * radius;
      dropPos[i * 3 + 1] = center.y + ny * radius;
      dropPos[i * 3 + 2] = center.z + nz * radius;
      const sp = 0.6 + Math.random() * 1.2;
      dropVel[i * 3] = nx * sp; dropVel[i * 3 + 1] = ny * sp + 0.4; dropVel[i * 3 + 2] = nz * sp;
      dropAge[i] = 0;
    }
  }

  function flow(count, color, size) {
    const pos = new Float32Array(count * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0, depthWrite: false });
    const p = new THREE.Points(g, m);
    p.frustumCulled = false;
    scene.add(p);
    const r = rand(count * 13 + 1);
    const seed = Array.from({ length: count }, () => [r(), r(), r(), r()]);
    return { p, pos, m, seed };
  }
  const spray = flow(small ? 160 : 320, '#f3ffff', 0.03);
  const air = flow(small ? 90 : 180, '#ffffff', 0.025);
  const hair = flow(small ? 70 : 140, '#6B4430', 0.04);

  // state
  const state = { s: 0, px: 0, py: 0, cpx: 0, cpy: 0 };
  let dirty = true;
  let paused = false;
  let running = false;
  let raf = 0;
  let lastPopSeg = -1;
  let time = 0;
  let last = performance.now();
  let portrait = false;
  const base = new THREE.Vector3(), baseLook = new THREE.Vector3();
  const anchor = new THREE.Vector3(), heroAnchor = new THREE.Vector3();
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();

  function layout() {
    portrait = camera.aspect < 0.85;
    if (portrait) {
      base.set(0, 2.45, 10.2); baseLook.set(0, 2.05, 0);
      anchor.set(0, 2.85, 0.2); heroAnchor.set(0, 3.05, 0.3);
    } else {
      base.set(0, 2.05, 6.7); baseLook.set(0, 1.62, 0);
      anchor.set(1.2, 2.2, 0.25); heroAnchor.set(1.45, 2.05, 0.6);
    }
  }

  function resize() {
    const wv = canvas.clientWidth || innerWidth, hv = canvas.clientHeight || innerHeight;
    renderer.setSize(wv, hv, false);
    camera.aspect = wv / hv;
    camera.updateProjectionMatrix();
    layout();
    dirty = true;
  }

  function update(dt) {
    time += dt;
    const s = clamp(state.s, 0, 6.999);
    const seg = Math.floor(s), t = s - seg;
    state.cpx += (state.px - state.cpx) * Math.min(1, dt * 4);
    state.cpy += (state.py - state.cpy) * Math.min(1, dt * 4);

    // big bubble + photo
    if (photoMat.map !== textures[seg]) photoMat.map = textures[seg];
    let inside = 0;
    camPos.copy(base); camLook.copy(baseLook);
    if (seg === 0) {
      const bob = Math.sin(time * 0.9) * 0.05;
      const pop = band(t, 0.5, 0.68);
      shell.position.set(heroAnchor.x, heroAnchor.y + bob + pop * 0.3, heroAnchor.z);
      shell.scale.setScalar(1.05 * (1 + pop * 0.3));
      shellMat.opacity = 1 - pop;
      shell.visible = pop < 1;
      photo.position.copy(shell.position);
      photo.scale.setScalar(1.05 * (1 + pop * 0.15));
      photoMat.opacity = 1 - band(t, 0.55, 0.8);
      if (t > 0.52 && lastPopSeg !== 0) { burst(shell.position, 1.05, 90); lastPopSeg = 0; }
      if (t < 0.45 && lastPopSeg === 0) lastPopSeg = -1;
    } else {
      const rise = ease(band(t, 0, 0.3));
      const push = ease(band(t, 0.3, 0.58));
      const pop = band(t, 0.46, 0.56);
      const exit = ease(band(t, 0.76, 1));
      const sway = Math.sin(time * 0.8 + seg) * 0.04 * (1 - push);
      const cy = lerp(WATER_Y + 0.05, anchor.y, rise) + sway;
      shell.position.set(anchor.x + sway, cy, anchor.z);
      shell.scale.setScalar(lerp(0.12, 1, rise) * (1 + pop * 0.28));
      shellMat.opacity = 1 - pop;
      shell.visible = pop < 1 && rise > 0.01;
      photo.position.set(anchor.x + sway, lerp(cy, WATER_Y + 0.2, exit), anchor.z);
      photo.scale.setScalar(lerp(0.12, 1, rise) * lerp(1, 0.6, exit));
      photoMat.opacity = Math.min(rise * 3, 1) * (1 - exit);
      const into = tmpP.set(anchor.x, anchor.y, anchor.z + 0.6);
      camPos.lerpVectors(base, into, push * (1 - exit));
      camLook.lerpVectors(baseLook, anchor, Math.min(1, push * 1.4) * (1 - exit));
      inside = push * (1 - exit);
      if (t > 0.5 && t < 0.9 && lastPopSeg !== seg) { burst(shell.position, 1, 110); lastPopSeg = seg; }
      if ((t < 0.42 || t > 0.95) && lastPopSeg === seg) lastPopSeg = -1;
      // gentle drift while you are inside the photo
      camPos.x += Math.sin(time * 0.5) * 0.015 * inside;
    }
    if (!loaded[seg]) photoMat.opacity = 0;
    photo.lookAt(photo.position.x, photo.position.y, photo.position.z + 10);

    // camera with pointer parallax (less once inside a photo)
    const par = 1 - inside;
    camera.position.set(camPos.x + state.cpx * 0.35 * par, camPos.y - state.cpy * 0.2 * par, camPos.z);
    camera.lookAt(camLook);

    // water ripples
    const wa = waterGeo.attributes.position.array;
    const agit = 0.012 + 0.02 * bump(s, 2.7, 3.1, 3.8, 4.2);
    for (let i = 0; i < wa.length; i += 3) {
      const x = waterBase[i], z = waterBase[i + 2];
      wa[i + 1] = Math.sin(x * 3.1 + time * 1.6) * agit + Math.cos(z * 4.3 - time * 1.2) * agit * 0.7;
    }
    waterGeo.attributes.position.needsUpdate = true;
    ripple.offset.set(time * 0.02, time * 0.013);

    // foam: lather in the bath cycle, a little everywhere else
    const lather = 0.18 + 0.82 * bump(s, 2.55, 3.05, 3.9, 4.35);
    for (let i = 0; i < FOAM; i++) {
      const f = foamSeed[i];
      const on = clamp((lather - f.th * 0.9) * 6);
      const sc = f.s * on;
      tmpP.set(f.x, WATER_Y + f.y * lather + sc * 0.25, f.z);
      tmpS.set(sc, sc * 0.7, sc);
      tmpM.compose(tmpP, tmpQ.identity(), tmpS);
      foam.setMatrixAt(i, tmpM);
    }
    foam.instanceMatrix.needsUpdate = true;

    // small bubbles rise, more in lather and at the end
    const amount = 0.45 + 0.35 * bump(s, 2.6, 3.0, 4.0, 4.4) + 0.3 * band(s, 5.9, 6.3) + 0.2 * (seg === 0 ? 1 : 0);
    for (let i = 0; i < BUB; i++) {
      const b = bSeed[i];
      const k = (time * b.sp + b.ph) % 1;
      let sc = b.rad * (b.th < amount ? 1 : 0) * Math.min(1, k * 8) * (k > 0.94 ? (1 - k) / 0.06 : 1);
      if (b.popped >= 0) {
        const age = time - b.popped;
        if (age < 0.12) sc *= 1 + age * 4; else if (age < 3.5) sc = 0; else b.popped = -1;
      }
      tmpP.set(b.x + Math.sin(time * 1.3 + b.wob) * 0.12, WATER_Y + k * 4.2, b.z);
      tmpS.setScalar(sc);
      tmpM.compose(tmpP, tmpQ.identity(), tmpS);
      bubbles.setMatrixAt(i, tmpM);
    }
    bubbles.instanceMatrix.needsUpdate = true;

    // droplets
    for (let i = 0; i < DROPS; i++) {
      if (dropAge[i] > 1) continue;
      dropAge[i] += dt;
      dropVel[i * 3 + 1] -= 3.2 * dt;
      dropPos[i * 3] += dropVel[i * 3] * dt;
      dropPos[i * 3 + 1] += dropVel[i * 3 + 1] * dt;
      dropPos[i * 3 + 2] += dropVel[i * 3 + 2] * dt;
      if (dropAge[i] > 1) dropPos[i * 3 + 1] = -99;
    }
    dropGeo.attributes.position.needsUpdate = true;

    // shower spray in the bath cycle (rinse)
    const sprayOn = bump(s, 3.55, 3.75, 4.05, 4.25);
    spray.m.opacity = 0.8 * sprayOn;
    spray.p.visible = sprayOn > 0.01;
    if (spray.p.visible) {
      for (let i = 0; i < spray.seed.length; i++) {
        const [a, b, c, e] = spray.seed[i];
        const k = (time * (0.9 + a * 0.6) + b) % 1;
        const ang = c * Math.PI * 2, rr = 0.03 + e * 0.07 + k * 0.18;
        spray.pos[i * 3] = showerMouth.x - k * 0.35 + Math.cos(ang) * rr;
        spray.pos[i * 3 + 1] = showerMouth.y - k * (showerMouth.y - WATER_Y);
        spray.pos[i * 3 + 2] = showerMouth.z + k * 0.45 + Math.sin(ang) * rr;
      }
      spray.p.geometry.attributes.position.needsUpdate = true;
    }

    // dryer air streaks in the dry cycle
    const airOn = bump(s, 4.0, 4.2, 4.85, 5.05);
    air.m.opacity = 0.6 * airOn;
    air.p.visible = airOn > 0.01;
    if (air.p.visible) {
      for (let i = 0; i < air.seed.length; i++) {
        const [a, b, c] = air.seed[i];
        const k = (time * (0.5 + a * 0.5) + b) % 1;
        air.pos[i * 3] = -3.2 + k * 6.4;
        air.pos[i * 3 + 1] = 1.3 + c * 1.9 + Math.sin(k * 9 + i) * 0.06;
        air.pos[i * 3 + 2] = -0.6 + ((i * 37) % 100) / 100 * 1.8;
      }
      air.p.geometry.attributes.position.needsUpdate = true;
    }

    // trimmed hair drifting down in the trim cycle
    const hairOn = bump(s, 5.0, 5.2, 5.85, 6.05);
    hair.m.opacity = 0.9 * hairOn;
    hair.p.visible = hairOn > 0.01;
    if (hair.p.visible) {
      for (let i = 0; i < hair.seed.length; i++) {
        const [a, b, c, e] = hair.seed[i];
        const k = (time * (0.08 + a * 0.08) + b) % 1;
        hair.pos[i * 3] = (c - 0.5) * 5 + Math.sin(time + i) * 0.15;
        hair.pos[i * 3 + 1] = 3.6 - k * 2.6;
        hair.pos[i * 3 + 2] = -0.5 + e * 1.6;
      }
      hair.p.geometry.attributes.position.needsUpdate = true;
    }
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (running && (!paused || dirty)) {
      update(paused ? 0 : dt);
      renderer.render(scene, camera);
      dirty = false;
      if (onFrame) onFrame();
    }
    if (running && !paused) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (!raf && running) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  // tap a small bubble to pop it
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function tap(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(bubbles, false)[0];
    if (hit && hit.instanceId != null) {
      const b = bSeed[hit.instanceId];
      b.popped = time;
      bubbles.getMatrixAt(hit.instanceId, tmpM);
      tmpM.decompose(tmpP, tmpQ, tmpS);
      burst(tmpP, tmpS.x, 16);
      dirty = true; kick();
      return true;
    }
    return false;
  }

  resize();

  return {
    setProgress(s) { state.s = s; dirty = true; kick(); },
    setPointer(x, y) { state.px = x; state.py = y; dirty = true; kick(); },
    setRunning(v) { running = v; if (v) { dirty = true; kick(); } },
    setPaused(v) { paused = v; dirty = true; kick(); },
    tap,
    resize,
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      renderer.dispose();
      pmrem.dispose();
    },
  };
}
