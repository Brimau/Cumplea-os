/* ============================================================
   FLOWERS3D — Ramo de flores azules en Three.js (estilo turtle)
   ============================================================ */

import * as THREE from 'three';

let renderer = null;
let scene = null;
let camera = null;
let group = null;
let particles = null;
let branches = [];
let blooms = [];
let growStart = null;
let grown = 0;
let lastStamp = null;
const GROWTH_SPEED = 0.55;
let rafId = 0;
let drag = { active: false, x: 0, y: 0 };
let reduced = false;

const mulberry32 = (a) => () => {
  a |= 0;
  a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const FLOWER_COLORS = [0x2f6bff, 0x1d4ed8, 0x38bdf8, 0x6366f1, 0x93c5fd];

const COLORES_CONFETI = ['#1D4ED8', '#2563EB', '#38Bdf8', '#7DD3FC', '#93C5FD', '#C7D2FE', '#E2E8F0', '#F8FAFC'];

function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(190,225,255,0.75)');
  g.addColorStop(0.6, 'rgba(56,189,248,0.22)');
  g.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function easeOut(x) {
  return 1 - Math.pow(1 - x, 3);
}
function easeBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function buildBranch(origin, dir, len, radius, depth, maxDepth, delay, groupRef, rand, disposables) {
  const pts = [origin.clone()];
  const cur = origin.clone();
  const d = dir.clone().normalize();
  const steps = 6;
  const stepLen = len / steps;

  for (let i = 0; i < steps; i++) {
    const bend = 0.09 + rand() * 0.13;
    d.x += (rand() - 0.5) * bend;
    d.z += (rand() - 0.5) * bend;
    d.y += (rand() - 0.5) * bend * 0.5 + 0.035;
    d.normalize();
    cur.addScaledVector(d, stepLen);
    pts.push(cur.clone());
  }

  const curve = new THREE.CatmullRomCurve3(pts);
  const SEG = 14;
  const RAD = 6;
  const geo = new THREE.TubeGeometry(curve, SEG, radius, RAD, false);
  disposables.push(geo);

  const pos = geo.attributes.position;
  const count = pos.count;
  const spine = [];
  for (let i = 0; i <= SEG; i++) spine.push(curve.getPointAt(i / SEG));

  const original = new Float32Array(pos.array);
  const radial = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rowSize = RAD + 1;

  const baseCol = new THREE.Color(0x0b1f52);
  const tipCol = new THREE.Color(0x2f6bff);
  const tmp = new THREE.Color();

  for (let v = 0; v < count; v++) {
    const row = Math.floor(v / rowSize);
    const t = row / SEG;
    const sp = spine[row];
    radial[v * 3] = original[v * 3] - sp.x;
    radial[v * 3 + 1] = original[v * 3 + 1] - sp.y;
    radial[v * 3 + 2] = original[v * 3 + 2] - sp.z;
    tmp.copy(baseCol).lerp(tipCol, Math.min(1, t * 1.15));
    colors[v * 3] = tmp.r;
    colors[v * 3 + 1] = tmp.g;
    colors[v * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.5,
    metalness: 0.2,
    emissive: new THREE.Color(0x081634),
    emissiveIntensity: 0.4,
    flatShading: false,
  });
  disposables.push(mat);

  const mesh = new THREE.Mesh(geo, mat);
  groupRef.add(mesh);

  const duration = 0.5 + len * 0.85;
  const branch = {
    geo, mesh, pos, original, radial, spine, count, rowSize,
    seg: SEG, delay, duration, progress: -1,
  };
  branches.push(branch);

  if (depth >= maxDepth) {
    blooms.push({
      pos: cur.clone(),
      dir: d.clone(),
      delay: delay + duration * 0.9,
      duration: 1.1,
      color: FLOWER_COLORS[Math.floor(rand() * FLOWER_COLORS.length)],
      size: 0.62 + rand() * 0.38,
      angle: rand() * Math.PI * 2,
    });
    return;
  }

  const children = depth === 0 ? 3 : (rand() > 0.62 ? 3 : 2);
  const tilt = depth === 0 ? 0.58 + rand() * 0.16 : 0.38 + rand() * 0.2;
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3().crossVectors(d, up);
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
  side.normalize();
  const across = new THREE.Vector3().crossVectors(side, d).normalize();

  for (let i = 0; i < children; i++) {
    const az = (i / children) * Math.PI * 2 + rand() * 0.7;
    const nd = d.clone()
      .multiplyScalar(Math.cos(tilt))
      .addScaledVector(side, Math.sin(tilt) * Math.cos(az))
      .addScaledVector(across, Math.sin(tilt) * Math.sin(az))
      .normalize();
    buildBranch(
      cur.clone(),
      nd,
      len * (depth === 0 ? 1.55 + rand() * 0.12 : 0.7 + rand() * 0.1),
      radius * 0.66,
      depth + 1,
      maxDepth,
      delay + duration * 0.68,
      groupRef,
      rand,
      disposables
    );
  }
}

function createBlooms(bloomsArr, groupRef, glowTexture, disposables) {
  const petalGeo = new THREE.SphereGeometry(0.5, 14, 10);
  disposables.push(petalGeo);
  const centerGeo = new THREE.SphereGeometry(0.5, 16, 12);
  disposables.push(centerGeo);

  bloomsArr.forEach((b) => {
    const g = new THREE.Group();
    g.position.copy(b.pos);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.dir.clone().normalize());

    const mat = new THREE.MeshStandardMaterial({
      color: b.color,
      roughness: 0.34,
      metalness: 0.3,
      emissive: new THREE.Color(b.color),
      emissiveIntensity: 0.22,
    });
    disposables.push(mat);

    const centerMat = new THREE.MeshStandardMaterial({
      color: 0xeef4ff,
      roughness: 0.18,
      metalness: 0.9,
      emissive: new THREE.Color(0x2f6bff),
      emissiveIntensity: 0.22,
    });
    disposables.push(centerMat);

    const pivots = [];
    const layers = [
      { n: 7, s: 1.0, open: -0.92 },
      { n: 5, s: 0.62, open: -1.18 },
    ];
    layers.forEach((layer) => {
      for (let i = 0; i < layer.n; i++) {
        const a = (i / layer.n) * Math.PI * 2 + (layer === layers[0] ? 0 : 0.45) + b.angle;
        const pivot = new THREE.Group();
        pivot.rotation.y = -a;
        const petal = new THREE.Mesh(petalGeo, mat);
        petal.position.set(0, 0.01 * layer.s, 0.15 * layer.s);
        petal.scale.set(0.20 * layer.s, 0.075 * layer.s, 0.38 * layer.s);
        pivot.add(petal);
        g.add(pivot);
        pivots.push({ pivot, open: layer.open });
      }
    });

    const center = new THREE.Mesh(centerGeo, centerMat);
    center.scale.setScalar(0.13);
    center.position.y = 0.03;
    g.add(center);

    if (glowTexture) {
      const spriteMat = new THREE.SpriteMaterial({
        map: glowTexture,
        color: b.color,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0.22,
      });
      disposables.push(spriteMat);
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.setScalar(1.15 * b.size);
      g.add(sprite);
    }

    g.scale.setScalar(0.0001);
    groupRef.add(g);
    b.object = g;
    b.pivots = pivots;
    b.progress = -1;
  });
}

function createParticles(glowTexture, sceneRef, disposables) {
  const COUNT = 180; // reducido de 520 a 180 para quitar lag
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(COUNT * 3);
  const pPhase = new Float32Array(COUNT);
  const pSpeed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 11;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 8 + 1.6;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 7;
    pPhase[i] = Math.random() * Math.PI * 2;
    pSpeed[i] = 0.05 + Math.random() * 0.13;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  disposables.push(pGeo);

  const pMat = new THREE.PointsMaterial({
    size: 0.12,
    map: glowTexture,
    color: 0x9ed6ff,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  disposables.push(pMat);

  particles = new THREE.Points(pGeo, pMat);
  sceneRef.add(particles);
  particles.userData = { phase: pPhase, speed: pSpeed, base: pPos.slice() };
}

function updateBranch(b, g) {
  const arr = b.pos.array;
  const gIdx = Math.min(b.seg, g * b.seg);
  const i0 = Math.floor(gIdx);
  const i1 = Math.min(b.seg, i0 + 1);
  const f = gIdx - i0;
  const p0 = b.spine[i0];
  const p1 = b.spine[i1];
  const tipX = p0.x + (p1.x - p0.x) * f;
  const tipY = p0.y + (p1.y - p0.y) * f;
  const tipZ = p0.z + (p1.z - p0.z) * f;

  for (let v = 0; v < b.count; v++) {
    const row = Math.floor(v / b.rowSize);
    const t = row / b.seg;
    let x, y, z;
    if (t <= g) {
      const rs = Math.min(1, (g - t) / 0.07);
      const sp = b.spine[row];
      x = sp.x + b.radial[v * 3] * rs;
      y = sp.y + b.radial[v * 3 + 1] * rs;
      z = sp.z + b.radial[v * 3 + 2] * rs;
    } else {
      x = tipX; y = tipY; z = tipZ;
    }
    arr[v * 3] = x;
    arr[v * 3 + 1] = y;
    arr[v * 3 + 2] = z;
  }
  b.pos.needsUpdate = true;
  b.geo.computeVertexNormals();
  b.geo.computeBoundingSphere();
}

function updateBloom(b, t) {
  if (t < 0) return;
  const raw = Math.min(1, t / b.duration);
  const e = easeBack(raw);
  b.object.scale.setScalar(Math.max(0.0001, e * b.size));
  b.pivots.forEach((p) => {
    const closed = -1.5;
    p.pivot.rotation.x = closed + (p.open - closed) * raw;
  });
  b.object.children.forEach((c) => {
    if (c.isSprite) c.material.opacity = 0.22 * Math.min(1, raw * 1.4);
  });
}

export function initFlowers3D() {
  /* Se llama al principio para verificar WebGL, pero la escena real
     se arma cuando se llama startFlowers3D() desde ui.js después de abrir. */
  const mount = document.getElementById('canvas-mount');
  if (!mount) return;

  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl');
  if (!gl) {
    mount.innerHTML = '<div class="absolute inset-0 flex items-center justify-center"><div class="relative h-56 w-56"><div class="absolute inset-0 rounded-full bg-[#2563EB]/25 blur-3xl"></div><div class="absolute inset-4 animate-pulse rounded-full border border-[#38BDF8]/30"></div><div class="absolute inset-10 rounded-full bg-gradient-to-br from-[#38BDF8]/70 via-[#2563EB]/70 to-[#1D4ED8]/70 blur-[2px]"></div></div></div>';
    return;
  }
}

export function startFlowers3D() {
  const mount = document.getElementById('canvas-mount');
  if (!mount) return;

  /* Verificar WebGL */
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl');
  if (!gl) {
    mount.innerHTML = '<div class="absolute inset-0 flex items-center justify-center"><div class="relative h-56 w-56"><div class="absolute inset-0 rounded-full bg-[#2563EB]/25 blur-3xl"></div><div class="absolute inset-4 animate-pulse rounded-full border border-[#38BDF8]/30"></div><div class="absolute inset-10 rounded-full bg-gradient-to-br from-[#38BDF8]/70 via-[#2563EB]/70 to-[#1D4ED8]/70 blur-[2px]"></div></div></div>';
    return;
  }

  reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const glowTexture = makeGlowTexture();
  const disposables = [];

  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('WebGL no disponible');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearAlpha(0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  mount.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, -0.05, 5.2);
  camera.lookAt(0, -0.45, 0);

  const hemi = new THREE.HemisphereLight(0x9ec5ff, 0x05070f, 0.45);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(4, 7, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x38bdf8, 0.85);
  rim.position.set(-5, 2.5, -4);
  scene.add(rim);
  const point = new THREE.PointLight(0x2f6bff, 12, 22, 2);
  point.position.set(-2.2, 1.4, 2.6);
  scene.add(point);

  group = new THREE.Group();
  scene.add(group);

  const rand = mulberry32(20240711);

  buildBranch(
    new THREE.Vector3(0, -1.3, 0),
    new THREE.Vector3(0, 1, 0),
    0.55,
    0.055,
    0,
    3,
    0,
    group,
    rand,
    disposables
  );

  createBlooms(blooms, group, glowTexture, disposables);
  createParticles(glowTexture, scene, disposables);

  /* Interacción */
  const stage = mount;
  const onDown = (e) => {
    drag.active = true;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (stage.setPointerCapture) stage.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.active) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    group.rotation.y += dx * 0.006;
    group.rotation.x = Math.max(-0.55, Math.min(0.55, group.rotation.x + dy * 0.004));
  };
  const onUp = () => { drag.active = false; };

  stage.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  /* Encuadre automático */
  group.updateMatrixWorld(true);
  const plantBox = new THREE.Box3().setFromObject(group);
  const plantCenter = plantBox.getCenter(new THREE.Vector3());
  const plantSize = plantBox.getSize(new THREE.Vector3());

  const resize = () => {
    const w = mount.clientWidth || 1;
    const h = mount.clientHeight || 1;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    const vFov = (camera.fov * Math.PI) / 180;
    const margin = 0.42;
    const distV = (plantSize.y / 2 + margin) / Math.tan(vFov / 2);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const distH = (plantSize.x / 2 + margin) / Math.tan(hFov / 2);
    const dist = Math.max(distV, distH) * 1.08;
    camera.position.set(plantCenter.x, plantCenter.y + plantSize.y * 0.05, plantCenter.z + dist);
    camera.lookAt(plantCenter.x, plantCenter.y, plantCenter.z);
  };
  resize();
  if (window.ResizeObserver) {
    new ResizeObserver(resize).observe(mount);
  } else {
    window.addEventListener('resize', resize);
  }

  /* Bucle */
  const clock = new THREE.Clock();
  let inView = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }, { threshold: 0 }).observe(mount);
  }

  const animate = () => {
    rafId = window.requestAnimationFrame(animate);
    if (document.hidden || !inView) { lastStamp = null; return; }
    const elapsed = clock.getElapsedTime();

    /* Crecimiento acumulado: solo avanza mientras la flor está visible */
    const nowSec = performance.now() / 1000;
    if (lastStamp !== null) grown += (nowSec - lastStamp);
    lastStamp = nowSec;
    const gt = reduced ? 1e9 : grown * GROWTH_SPEED;

    branches.forEach((b) => {
      const raw = Math.min(1, Math.max(0, (gt - b.delay) / b.duration));
      if (Math.abs(raw - b.progress) < 0.002) return;
      b.progress = raw;
      updateBranch(b, easeOut(raw));
    });

    blooms.forEach((b) => {
      const raw = Math.min(1, Math.max(0, (gt - b.delay) / b.duration));
      if (Math.abs(raw - b.progress) < 0.002) return;
      b.progress = raw;
      updateBloom(b, raw);
    });

    if (particles) {
      const arr = particles.geometry.attributes.position.array;
      const base = particles.userData.base;
      const phase = particles.userData.phase;
      const speed = particles.userData.speed;
      for (let i = 0; i < phase.length; i++) {
        const wrapped = (((base[i * 3 + 1] + elapsed * speed[i]) % 8) + 8) % 8;
        const y = wrapped - 3.4;
        arr[i * 3] = base[i * 3] + Math.sin(elapsed * 0.4 + phase[i]) * 0.35;
        arr[i * 3 + 1] = y + 1.4;
        arr[i * 3 + 2] = base[i * 3 + 2] + Math.cos(elapsed * 0.32 + phase[i]) * 0.28;
      }
      particles.geometry.attributes.position.needsUpdate = true;
    }

    if (!drag.active && !reduced) group.rotation.y += 0.0008; // más lento

    renderer.render(scene, camera);
  };
  animate();

  /* Limpieza al salir */
  return () => {
    window.cancelAnimationFrame(rafId);
    stage.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    disposables.forEach((d) => { if (d && d.dispose) d.dispose(); });
    if (renderer) renderer.dispose();
    if (renderer && renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  };
}