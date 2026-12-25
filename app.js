import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import * as CANNON from './vendor/cannon-es.js';
import * as MD from './models.js?v=20261225';

const $ = (id) => document.getElementById(id);
const S = window.SITE || {};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - (1 - t) ** 3;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/* DOM content from content.js                                          */
/* ------------------------------------------------------------------ */
$('parts').innerHTML = (S.parts || []).map((p) => `<figure><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy"><figcaption>${esc(p.name)}</figcaption></figure>`).join('');

$('cards').innerHTML = (S.more || []).map((c) => c.browser ? `<article class="card feature">
  <a class="browser" href="${esc(c.link)}" target="_blank" rel="noopener"><i><b></b><b></b><b></b><span>${esc(String(c.link).replace(/^https?:\/\/|\/$/g, ''))}</span></i><img src="${esc(c.browser)}" alt="Home page of ${esc(c.title)}" loading="lazy"></a>
  <div class="about"><h3>${esc(c.title)}</h3><div class="k">${esc(c.kind)}</div><p>${esc(c.text)}</p>
    <ul>${(c.list || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <a class="visit" href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.linkText || 'Visit the site')}</a></div>
  <div class="views">${(c.shots || []).map((s) => `<figure><img src="${esc(s.img)}" alt="${esc(c.title)}: ${esc(s.name)}" loading="lazy"><figcaption>${esc(s.name)}</figcaption></figure>`).join('')}</div></article>`
  : `<article class="card">
  ${c.img ? `<img src="${esc(c.img)}" alt="${esc(c.title)}" loading="lazy">` : ''}
  ${c.stat ? `<div class="big">${esc(c.stat)}</div>` : ''}
  <h3>${esc(c.title)}</h3><div class="k">${esc(c.kind)}</div><p>${esc(c.text)}</p>
  ${c.link ? `<a class="visit" href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.linkText || 'Open')}</a>` : ''}</article>`).join('');

$('xp').innerHTML = (S.experience || []).map((x) => `<div class="xp"><div class="d">${esc(x.dates)}</div>
  <div><h3>${esc(x.role)}</h3><div class="o">${esc(x.org)}</div><p>${esc(x.text)}</p></div></div>`).join('');

$('strip').innerHTML = (S.process || []).map((p) => `<figure><div class="frame${p.dark ? ' dk' : ''}"><img src="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy"></div>
  <figcaption class="cap"><b>${esc(p.title)}</b>${esc(p.text)}</figcaption></figure>`).join('');
{
  const strip = $('strip');
  const step = (d) => { const f = strip.querySelector('figure'); strip.scrollBy({ left: d * ((f?.offsetWidth || 300) + 16), behavior: 'smooth' }); };
  $('s-prev').onclick = () => step(-1);
  $('s-next').onclick = () => step(1);
  strip.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
}

/* Nerf Jolt hotspots + list */
{
  const ch = S.joltChanges || [];
  const bl = $('blaster');
  bl.insertAdjacentHTML('beforeend', ch.map((c, i) => `<button class="hot" type="button" data-i="${i}" style="left:${+c.x}%;top:${+c.y}%" aria-label="${esc(c.text)}">${i + 1}</button>`).join(''));
  $('changes').innerHTML = ch.map((c, i) => `<li data-i="${i}"><span>${i + 1}</span>${esc(c.text)}</li>`).join('');
  const pick = (i) => document.querySelectorAll('.hot,.changes li').forEach((el) => el.classList.toggle('on', el.dataset.i === String(i)));
  bl.querySelectorAll('.hot').forEach((b) => { b.onclick = () => pick(b.dataset.i); b.onmouseenter = () => pick(b.dataset.i); });
  $('changes').querySelectorAll('li').forEach((li) => { li.onmouseenter = () => pick(li.dataset.i); });
}

/* Menu button on small screens, solid bar once you scroll */
{
  const nav = document.querySelector('.nav'), menu = $('menu');
  const open = (v) => { nav.classList.toggle('open', v); menu.setAttribute('aria-expanded', v); menu.textContent = v ? 'Close' : 'Menu'; };
  menu.onclick = () => open(!nav.classList.contains('open'));
  nav.querySelector('.links').addEventListener('click', (e) => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); menu.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (!nav.contains(e.target)) open(false); });
  const solid = () => nav.classList.toggle('solid', scrollY > innerHeight * 0.6);
  addEventListener('scroll', solid, { passive: true }); solid();
}

/* Nav highlight */
{
  const links = [...document.querySelectorAll('.nav .links a')];
  const navObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  ['nes', 'temple', 'jolt', 'drone', 'plane', 'more', 'experience', 'contact'].forEach((id) => $(id) && navObs.observe($(id)));
}

/* RC plane flies in along its nose as you scroll */
if (!reduced) {
  const sky = $('sky'), jet = $('jet');
  const fly = () => {
    const r = sky.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) return;
    const e = Math.pow(1 - clamp((innerHeight - r.top) / (innerHeight * 0.5 + r.height * 0.5)), 2);
    jet.style.transform = `translate(calc(-50% + ${e * 62}%), calc(-50% - ${innerWidth > 760 ? e * 50 : 0}%)) rotate(${38 + e * 14}deg)`;
  };
  addEventListener('scroll', fly, { passive: true }); addEventListener('resize', fly); fly();
}

/* Drone parallax */
{
  const fly = $('fly'), d1 = $('d1'), d2 = $('d2');
  const onScroll = () => {
    const r = fly.getBoundingClientRect();
    const p = clamp(1 - (r.top + r.height) / (innerHeight + r.height));
    if (reduced) return;
    d1.style.transform = `translate(${(0.5 - p) * 30}%, ${(p - 0.5) * -10}%) rotate(${(0.5 - p) * 6}deg)`;
    d2.style.transform = `translate(${(p - 0.5) * 40}%, ${(0.5 - p) * 30}%)`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

/* ------------------------------------------------------------------ */
/* WebGL scenes                                                         */
/* ------------------------------------------------------------------ */
function hasGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
if (!hasGL()) {
  document.documentElement.classList.add('nogl');
} else {
  startScenes();
}

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.0;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}
function envFor(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const t = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pm.dispose();
  return t;
}
function keyLight(scene, size = 30) {
  scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x0b0e12, 0.45));
  const d = new THREE.DirectionalLight(0xffffff, 2.0);
  d.position.set(10, 26, 14);
  d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048);
  const c = d.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 80;
  d.shadow.bias = -0.0004; d.shadow.normalBias = 0.02;
  scene.add(d);
  const rim = new THREE.DirectionalLight(0x7fadf0, 1.2); rim.position.set(-14, 8, -16); scene.add(rim);
  return d;
}
function gridTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#0f1318'; x.fillRect(0, 0, 512, 512);
  x.strokeStyle = '#161b22'; x.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) { x.beginPath(); x.moveTo(i + 0.5, 0); x.lineTo(i + 0.5, 512); x.moveTo(0, i + 0.5); x.lineTo(512, i + 0.5); x.stroke(); }
  x.strokeStyle = '#1f2630'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(1, 0); x.lineTo(1, 512); x.moveTo(0, 1); x.lineTo(512, 1); x.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function floor(scene, repeat = 12, size = 160) {
  const t = gridTexture(); t.repeat.set(repeat, repeat);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, metalness: 0 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m);
  return m;
}
function fitCanvas(canvas, renderer, camera) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return false;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  return true;
}
const remScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
/* On tall screens the text sits on top, so move the 3D scene into the space below it. */
function sitBelow(camera, canvas, copy, padBottom, shiftX = 0) {
  const w = canvas.clientWidth, h = canvas.clientHeight, top = copy.offsetTop + copy.offsetHeight;
  camera.setViewOffset(w, h, w * shiftX, -(top - padBottom) / 2, w, h);
  return (h - top - padBottom) / h; // share of the height that is free
}
function watchVisible(el, cb) {
  const visObs = new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { rootMargin: '100px' });
  visObs.observe(el);
}
// run a loader once, when its section is within a couple of screens
function lazy(el, fn) {
  const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); fn().catch((e) => console.error('Model did not load', e)); } }, { rootMargin: '200% 0px' });
  o.observe(el);
}
function sectionProgress(section) {
  const r = section.getBoundingClientRect();
  const total = r.height - innerHeight;
  return clamp(-r.top / (total || 1));
}

function startScenes() {
  const scenes = [];
  const loop = () => {
    for (const s of scenes) if (s.visible) s.frame();
    requestAnimationFrame(loop);
  };
  scenes.push(playground());
  scenes.push(nesExplode());
  scenes.push(templeBuild());
  scenes.push(joltViewer());
  requestAnimationFrame(loop);
}

/* ================= 1. Physics playground ================= */
function playground() {
  const canvas = $('play-canvas');
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  scene.fog = new THREE.Fog(0x0d1015, 60, 120);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 300);
  camera.position.set(0, 50, 42);
  camera.lookAt(0, 0, 3);
  keyLight(scene, 34);
  floor(scene, 24, 200);

  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -42, 0) });
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = true;
  const pm = new CANNON.Material('p');
  world.defaultContactMaterial = new CANNON.ContactMaterial(pm, pm, { friction: 0.45, restitution: 0.22 });
  const ground = new CANNON.Body({ mass: 0, material: pm, shape: new CANNON.Plane() });
  ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(ground);

  // walls follow the visible floor
  const walls = [];
  const bounds = { x: 14, zMin: -12, zMax: 12 };
  const ray = new THREE.Raycaster();
  const plane0 = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitFloor = (nx, ny, y = 0) => { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); const p = new THREE.Vector3(); plane0.constant = -y; return ray.ray.intersectPlane(plane0, p) ? p : null; };
  const titleWidth = (copy) => Math.max(...[...copy.querySelectorAll('h1 span, h1 b')].map((s) => { const g = document.createRange(); g.selectNodeContents(s); return g.getBoundingClientRect().width; }));
  function buildWalls() {
    walls.forEach((w) => world.removeBody(w)); walls.length = 0;
    const copy = canvas.parentElement.querySelector('.copy'), H0 = canvas.clientHeight;
    const back = camera.aspect > 1.1 ? 0.75 : 1 - 2 * Math.min(0.6, (copy.offsetTop + copy.offsetHeight + 64) / H0); // keep parts off the text
    const bl = hitFloor(-1, -1), tl = hitFloor(-1, back);
    if (!bl || !tl) return;
    bounds.x = Math.abs(bl.x) * 0.96; bounds.zMax = bl.z - 0.5; bounds.zMin = tl.z;
    const H = 40, T = 2;
    const add = (hx, hz, x, z) => { const b = new CANNON.Body({ mass: 0, material: pm, shape: new CANNON.Box(new CANNON.Vec3(hx, H, hz)) }); b.position.set(x, H, z); world.addBody(b); walls.push(b); };
    const cz = (bounds.zMin + bounds.zMax) / 2, hz = (bounds.zMax - bounds.zMin) / 2;
    add(T, hz + T, -bounds.x - T, cz); add(T, hz + T, bounds.x + T, cz);
    add(bounds.x + T, T, 0, bounds.zMin - T); add(bounds.x + T, T, 0, bounds.zMax + T);
    if (camera.aspect > 1.1) { // side-by-side layout: a hidden block keeps parts off the title
      const W0 = canvas.clientWidth, c = hitFloor(((copy.querySelector('h1').offsetLeft + copy.offsetLeft + titleWidth(copy) + 16) / W0) * 2 - 1, 1 - 2 * ((copy.offsetTop - 10) / H0));
      if (c && c.x > -bounds.x) add((c.x + bounds.x) / 2, Math.max(1, (bounds.zMax - c.z) / 2), (c.x - bounds.x) / 2, (bounds.zMax + c.z) / 2);
    }
  }

  const items = []; // {mesh, body}
  // scale turns metres into scene units; small parts are shown larger than life so they can be grabbed
  const KIND = {
    nes: { file: 'nes-lite', scale: 97, label: 'NES controller' },
    jolt: { file: 'jolt-lite', scale: 62, label: 'Nerf Jolt redesign', // boxes in mm: centre, half size, tilt
      boxes: [[[45, 54, 0], [69, 14, 14]], [[-20, -8, 0], [22, 50, 24], -0.26], [[48, 14, 0], [30, 26, 4]], [[-46, -100, 0], [16, 28, 6], -0.26]] },
    square: { file: 'square', scale: 88, label: 'Combination square', boxes: [[[6.3, -8.8, 7.6], [12.7, 81, 1.6]], [[33, 13, 7.6], [33, 13, 7.6]], [[17, 44, 7.6], [17, 24, 7.6], -0.75]] },
    surf: { file: 'surf', scale: 7.4, label: 'Surfboard' },
    dart: { file: 'dart', scale: 48, label: 'Foam dart' },
    screw: { file: 'screw', scale: 270, label: 'M2 screw from the NES controller' },
    ab: { file: 'ab', scale: 150, label: 'NES A/B button' },
    dpad: { file: 'dpad', scale: 140, label: 'NES D-pad' },
  };
  const BRICKS = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'b10', 'b11'];
  BRICKS.forEach((b) => (KIND[b] = { file: 'brick-' + b, scale: 135, label: 'Brick from the LEGO temple' }));
  const templates = {};
  const ready = Promise.all(Object.entries(KIND).map(async ([k, d]) => {
    const src = await MD.load(d.file);
    if (k === 'nes') src.traverse((o) => { if (o.isMesh && o.material.name === 'dark') MD.decal(o); });
    if (k === 'square') src.traverse((o) => { if (o.isMesh && o.material.name === 'rule') MD.rule(o); });
    const b = new THREE.Box3().setFromObject(src), c = b.getCenter(new THREE.Vector3()), h = b.getSize(new THREE.Vector3()).multiplyScalar(d.scale / 2);
    const inner = new THREE.Group(); inner.add(src); inner.scale.setScalar(d.scale); inner.position.copy(c).multiplyScalar(-d.scale);
    const m = (v) => v / 1000 * d.scale;
    const shapes = d.boxes ? d.boxes.map(([p, s, tilt]) => ({ half: s.map(m), offset: [m(p[0]) - c.x * d.scale, m(p[1]) - c.y * d.scale, m(p[2]) - c.z * d.scale], tilt }))
      : [{ half: [h.x, h.y, h.z].map((v) => Math.max(v, 0.22)) }];
    templates[k] = { inner, shapes };
  }));
  function spawn(kind, x, z, y = 18) {
    if (kind === 'brick') kind = BRICKS[Math.floor(Math.random() * BRICKS.length)];
    const T = templates[kind]; if (!T) return;
    const mesh = new THREE.Group(); mesh.add(T.inner.clone(true)); mesh.userData.label = KIND[kind].label;
    scene.add(mesh);
    const shapes = T.shapes;
    let vol = 0; shapes.forEach((s) => (vol += s.half[0] * s.half[1] * s.half[2] * 8));
    const body = new CANNON.Body({ mass: Math.max(0.3, Math.cbrt(vol) * 0.8), material: pm, linearDamping: 0.05, angularDamping: 0.08, sleepSpeedLimit: 0.25, sleepTimeLimit: 0.6 });
    shapes.forEach((s) => body.addShape(new CANNON.Box(new CANNON.Vec3(...s.half)), s.offset ? new CANNON.Vec3(...s.offset) : undefined, s.tilt ? new CANNON.Quaternion().setFromAxisAngle(new CANNON.Vec3(0, 0, 1), s.tilt) : undefined));
    const wideView = camera.aspect > 1.2;
    body.position.set(x ?? (wideView ? THREE.MathUtils.lerp(-0.1, 0.85, Math.random()) : Math.random() * 1.4 - 0.7) * bounds.x, y, z ?? THREE.MathUtils.lerp(bounds.zMin, bounds.zMax, 0.15 + Math.random() * 0.6));
    if (['nes', 'jolt', 'square', 'surf'].includes(kind)) body.quaternion.setFromEuler(-Math.PI / 2 + (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 1.4); // land mostly face up
    else { body.quaternion.setFromEuler(Math.random() * 6, Math.random() * 6, Math.random() * 6); body.angularVelocity.set((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4); }
    world.addBody(body);
    mesh.traverse((o) => (o.userData.item = items.length));
    items.push({ mesh, body, kind });
  }
  function removeItem(i) {
    const it = items[i]; scene.remove(it.mesh); world.removeBody(it.body); items.splice(i, 1);
    items.forEach((t, j) => t.mesh.traverse((o) => (o.userData.item = j)));
  }

  // opening sequence: the big pieces land first, then the small parts
  const intro = ['nes', 'jolt', 'surf', 'square', 'b1', 'b5', 'dpad', 'b7', 'ab', 'screw', 'b4', 'dart', 'ab', 'screw', 'b11', 'dart', 'b2', 'b10', 'screw', 'dart', 'b6', 'b1', 'screw', 'b8'];
  let loaded = false; ready.then(() => { loaded = true; last = performance.now(); }).catch((e) => console.error('Models did not load', e));
  let introAt = 0, introT = 0, started = false;

  // dragging
  const jointBody = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC });
  jointBody.collisionFilterGroup = 0; jointBody.collisionFilterMask = 0;
  world.addBody(jointBody);
  let joint = null, dragItem = null, dragY = 4, dragPointer = null;
  const ndc = new THREE.Vector2();
  const tip = $('play-tip');
  const setNdc = (e) => { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); return r; };
  const pickAt = (e) => {
    setNdc(e); ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(items.map((i) => i.mesh), true);
    return hits[0] && hits[0].object.userData.item !== undefined ? hits[0] : null;
  };
  function grab(e) {
    const h = pickAt(e); if (!h) return false;
    const it = items[h.object.userData.item]; if (!it) return false;
    dragItem = it; dragPointer = e.pointerId;
    dragY = Math.max(h.point.y + 2.5, 3);
    const local = it.body.pointToLocalFrame(new CANNON.Vec3(h.point.x, h.point.y, h.point.z));
    jointBody.position.set(h.point.x, dragY, h.point.z);
    joint = new CANNON.PointToPointConstraint(it.body, local, jointBody, new CANNON.Vec3(0, 0, 0), 60);
    world.addConstraint(joint);
    it.body.wakeUp(); it.body.angularDamping = 0.7;
    canvas.classList.add('grab'); tip.style.opacity = 0;
    return true;
  }
  function release() {
    if (!joint) return;
    world.removeConstraint(joint); joint = null;
    if (dragItem) dragItem.body.angularDamping = 0.08;
    dragItem = null; dragPointer = null; canvas.classList.remove('grab');
  }
  canvas.addEventListener('touchstart', (e) => { if (e.touches.length === 1 && pickAt(e.touches[0])) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointerdown', (e) => { if (grab(e)) { canvas.setPointerCapture(e.pointerId); e.preventDefault(); } });
  canvas.addEventListener('pointermove', (e) => {
    if (joint && e.pointerId === dragPointer) {
      setNdc(e); const p = hitFloor(ndc.x, ndc.y, dragY);
      if (p) jointBody.position.set(clamp(p.x, -bounds.x, bounds.x), dragY, clamp(p.z, bounds.zMin, bounds.zMax));
      return;
    }
    if (e.pointerType !== 'mouse') return;
    const h = pickAt(e);
    if (h) {
      const it = items[h.object.userData.item]; const r = canvas.getBoundingClientRect();
      tip.textContent = it.mesh.userData.label; tip.style.left = e.clientX - r.left + 14 + 'px'; tip.style.top = e.clientY - r.top + 14 + 'px'; tip.style.opacity = 1;
    } else tip.style.opacity = 0;
  });
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => (tip.style.opacity = 0));

  // controls
  $('b-drop').onclick = () => {
    for (let i = 0; i < 6; i++) setTimeout(() => spawn(['brick', 'brick', 'screw', 'dart', 'ab', 'brick'][i]), i * 110);
    while (items.length > 64) { const j = items.findIndex((t) => !['nes', 'jolt', 'square', 'surf', 'dpad'].includes(t.kind)); if (j < 0) break; removeItem(j); }
  };
  const zb = $('b-zero');
  zb.onclick = () => {
    const on = zb.getAttribute('aria-pressed') !== 'true';
    zb.setAttribute('aria-pressed', on);
    world.gravity.set(0, on ? 0 : -42, 0);
    items.forEach((t) => { t.body.wakeUp(); t.body.linearDamping = on ? 0.02 : 0.05; if (on) t.body.applyImpulse(new CANNON.Vec3((Math.random() - 0.5) * 3, 4 + Math.random() * 6, (Math.random() - 0.5) * 3).scale(t.body.mass), t.body.position); });
    world.allowSleep = !on;
  };
  $('b-shake').onclick = () => items.forEach((t) => { t.body.wakeUp(); t.body.applyImpulse(new CANNON.Vec3((Math.random() - 0.5) * 14, 10 + Math.random() * 12, (Math.random() - 0.5) * 14).scale(t.body.mass), t.body.position); t.body.angularVelocity.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10); });

  const resize = () => {
    if (!fitCanvas(canvas, renderer, camera)) return;
    const k = clamp(1.15 / camera.aspect, 1, 1.8);
    camera.position.set(0, 50 * k, 42 * k); camera.lookAt(0, 0, 3);
    scene.fog.near = 60 * k; scene.fog.far = 130 * k;
    buildWalls();
  };
  const playRO = new ResizeObserver(resize); playRO.observe(canvas); resize();

  let last = performance.now();
  const api = {
    visible: true,
    frame() {
      const now = performance.now(); const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!loaded) { renderer.render(scene, camera); return; }
      if (!started) { started = true; if (reduced) { intro.forEach((k, i) => spawn(k, undefined, undefined, 3 + i * 2.5)); introAt = intro.length; } }
      if (introAt < intro.length) { introT -= dt; if (introT <= 0) { spawn(intro[introAt++]); introT = introAt < 4 ? 0.28 : 0.11; } }
      world.step(1 / 60, dt, 5);
      for (let i = items.length - 1; i >= 0; i--) {
        const { mesh, body } = items[i];
        if (body.position.y < -20 || Math.abs(body.position.x) > 80) { body.position.set(0, 18, (bounds.zMin + bounds.zMax) / 2); body.velocity.setZero(); }
        // zero gravity: soft ceiling keeps things in view
        if (world.gravity.y === 0 && body.position.y > 16) body.velocity.y -= 0.6;
        mesh.position.copy(body.position); mesh.quaternion.copy(body.quaternion);
      }
      renderer.render(scene, camera);
    },
  };
  watchVisible(canvas, (v) => { api.visible = v; last = performance.now(); });
  return api;
}

/* ================= 2. NES exploded view on scroll ================= */
function nesExplode() {
  const section = $('nes'), canvas = $('nes-canvas'), labelsEl = $('nes-labels');
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 200);
  keyLight(scene, 22);
  const fl = floor(scene, 10, 120); fl.position.y = -6;
  scene.fog = new THREE.Fog(0x0d1015, 40, 90);

  const root = new THREE.Group(); scene.add(root); root.visible = false;
  root.rotation.x = -Math.PI / 2; root.scale.setScalar(97); root.updateMatrixWorld(true);
  let parts = [], anchors = [], labelEls = [], lines = [];
  const v2 = new THREE.Vector3();
  lazy(section, async () => {
    const g = await MD.load('nes'); g.position.set(-0.06193, -0.02695, 0); root.add(g); root.position.y = -1; root.updateMatrixWorld(true);
    g.traverse((o) => {
      if (o.userData.ex) parts.push({ obj: o, base: o.position.clone(), ex: new THREE.Vector3(...o.userData.ex).multiplyScalar(1 / 1000), name: o.userData.label });
      if (o.userData.label === 'Printed decal') o.traverse((m) => m.isMesh && MD.decal(m));
      if (o.isMesh && o.material.name === 'skin') { o.material.transparent = true; o.material.opacity = 0.2; o.material.depthWrite = false; o.material.color.set(0xdfe8f5); o.castShadow = false; }
    });
    anchors = parts.filter((p) => p.name).map((p) => { // centre-top and right edge of each part, before anything moves
      const b = new THREE.Box3().setFromObject(p.obj), c = b.getCenter(new THREE.Vector3()); c.y = b.max.y;
      return { p, c: root.worldToLocal(c), r: root.worldToLocal(new THREE.Vector3(b.max.x, b.max.y, b.max.z)) };
    }).filter((a) => a.p.name !== 'Cable');
    labelsEl.innerHTML = '<svg width="100%" height="100%" style="position:absolute;inset:0;overflow:visible"></svg>' + anchors.map((a) => `<div>${esc(a.p.name)}</div>`).join('');
    const svg = labelsEl.querySelector('svg');
    labelEls = [...labelsEl.querySelectorAll('div')];
    svg.innerHTML = anchors.map(() => '<g><line stroke="#7fadf0" stroke-width="1"/><circle r="3.5" fill="#7fadf0"/></g>').join('');
    lines = [...svg.querySelectorAll('g')];
    root.visible = true;
  });

  let yaw = 0, yawV = 0, dragX = null;
  canvas.addEventListener('pointerdown', (e) => (dragX = e.clientX));
  addEventListener('pointermove', (e) => { if (dragX !== null) { yawV = (e.clientX - dragX) * 0.008; yaw += yawV; dragX = e.clientX; } });
  addEventListener('pointerup', () => (dragX = null));

  const resize = () => fitCanvas(canvas, renderer, camera);
  const nesRO = new ResizeObserver(resize); nesRO.observe(canvas); resize();
  const copyEl = section.querySelector('.copy');
  const bar = $('nes-bar'), step = $('nes-step');
  const steps = ['Scroll to take it apart. Drag sideways to spin it.', 'The housing lifts off its screws.', 'Every part, layer by layer.'];
  const v = new THREE.Vector3();

  const api = {
    visible: false,
    frame() {
      const p = sectionProgress(section);
      const e = ease(clamp((p - 0.08) / 0.72));
      bar.style.width = p * 100 + '%';
      const si = p < 0.12 ? 0 : p < 0.5 ? 1 : 2; if (step.textContent !== steps[si]) step.textContent = steps[si];
      parts.forEach((pt) => pt.obj.position.copy(pt.base).addScaledVector(pt.ex, e));
      if (dragX === null) { yawV *= 0.94; yaw += yawV; }
      const az = -0.35 + e * 0.75 + yaw + (reduced ? 0 : Math.sin(performance.now() / 4000) * 0.04);
      const pol = THREE.MathUtils.lerp(0.66, 1.15, e), rad = THREE.MathUtils.lerp(33, 52, e) * (camera.aspect < 0.8 ? THREE.MathUtils.lerp(2.1, 1.5, e) : 1);
      const wide = camera.aspect > 1.1;
      if (wide) camera.clearViewOffset(); else sitBelow(camera, canvas, copyEl, 70, canvas.clientWidth < 600 ? 0.13 * e : 0);
      const tx = wide ? -5 : 0, ty = THREE.MathUtils.lerp(0, 3.9, e) + (wide ? 0 : -2 * (1 - e));
      camera.position.set(tx + rad * Math.sin(pol) * Math.sin(az), ty + rad * Math.cos(pol), rad * Math.sin(pol) * Math.cos(az));
      camera.lookAt(tx, ty, 0);
      scene.fog.near = rad * 1.1; scene.fog.far = rad * 2.6;
      renderer.render(scene, camera);
      if (!anchors.length) return;
      // callout labels in a column to the right, with leader lines
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const show = clamp((e - 0.5) / 0.3);
      const pts = anchors.map((a, i) => { root.localToWorld(v.copy(a.c).addScaledVector(a.p.ex, e)).project(camera); root.localToWorld(v2.copy(a.r).addScaledVector(a.p.ex, e)).project(camera); return { i, x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, rx: (v2.x * 0.5 + 0.5) * w }; });
      const R = remScale();
      const colX = Math.min(w - (w < 600 ? 140 : 200) * R, Math.max(...pts.map((q) => Math.max(q.x, q.rx))) + (w < 600 ? 14 : 36) * R);
      const sorted = [...pts].sort((a, b) => a.y - b.y);
      const gapMin = (w < 600 ? 20 : 26) * R;
      sorted.forEach((q, k) => { q.ly = k ? Math.max(q.y, sorted[k - 1].ly + gapMin) : q.y; });
      pts.forEach((q) => {
        const el = labelEls[q.i], g = lines[q.i];
        el.style.transform = `translate(${colX + 8}px, ${q.ly - 11 * R}px)`;
        el.style.opacity = show;
        g.style.opacity = show;
        const ln = g.firstChild, dot = g.lastChild;
        ln.setAttribute('x1', q.x); ln.setAttribute('y1', q.y); ln.setAttribute('x2', colX); ln.setAttribute('y2', q.ly);
        dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y);
      });
    },
  };
  watchVisible(section, (vis) => (api.visible = vis));
  return api;
}

/* ================= 3. Temple, brick by brick ================= */
function templeBuild() {
  const section = $('temple'), canvas = $('temple-canvas');
  const copyEl = section.querySelector('.copy');
  const renderer = makeRenderer(canvas); renderer.toneMappingExposure = 0.62;
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 200);
  keyLight(scene, 20);
  floor(scene, 8, 100).position.y = -0.01;
  scene.fog = new THREE.Fog(0x0d1015, 45, 90);

  // ---- the real 201-brick assembly: one InstancedMesh per brick shape, placed bottom-up ----
  const N = 201, SCALE = 100, inst = [], list = [];
  lazy(section, async () => {
    const src = await MD.load('temple');
    const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; root.scale.setScalar(SCALE);
    root.add(src); src.position.set(-0.0794, -0.0634, 0); root.updateMatrixWorld(true);
    const groups = new Map(), b3 = new THREE.Box3();
    src.traverse((o) => {
      if (!o.isMesh) return;
      const b = { m: o.matrixWorld.clone(), box: b3.setFromObject(o).clone() }; list.push(b);
      const key = o.geometry.uuid + o.material.uuid;
      if (!groups.has(key)) groups.set(key, { o, bricks: [] });
      groups.get(key).bricks.push(b);
    });
    // lowest brick first; within a layer, sweep around the building
    const mid = (b) => Math.atan2(b.box.min.z + b.box.max.z, b.box.min.x + b.box.max.x);
    list.sort((a, b) => Math.round((a.box.min.y - b.box.min.y) * 8) || mid(a) - mid(b));
    list.forEach((b, k) => (b.t0 = 0.04 + (k / list.length) * 0.84));
    for (const { o, bricks } of groups.values()) {
      const mesh = new THREE.InstancedMesh(o.geometry, o.material, bricks.length);
      mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
      scene.add(mesh); inst.push({ mesh, bricks });
    }
  });

  const m4 = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(1e-6, 1e-6, 1e-6);
  const counter = $('brick-n');
  let yaw = 0, yawV = 0, dragX = null;
  canvas.addEventListener('pointerdown', (e) => (dragX = e.clientX));
  addEventListener('pointermove', (e) => { if (dragX !== null) { yawV = (e.clientX - dragX) * 0.008; yaw += yawV; dragX = e.clientX; } });
  addEventListener('pointerup', () => (dragX = null));
  const resize = () => fitCanvas(canvas, renderer, camera);
  const tRO = new ResizeObserver(resize); tRO.observe(canvas); resize();

  const api = {
    visible: false,
    frame() {
      const p = sectionProgress(section);
      let placed = 0;
      for (const { mesh, bricks } of inst) {
        bricks.forEach((b, k) => {
          const t = reduced ? (p > b.t0 ? 1 : 0) : clamp((p - b.t0) / 0.06);
          if (t >= 1) placed++;
          if (b.t === t) return; // nothing moved
          b.t = t; mesh.instanceMatrix.needsUpdate = true;
          if (t <= 0) { mesh.setMatrixAt(k, hidden); return; }
          m4.copy(b.m); m4.elements[13] += (1 - ease(t)) * 9; mesh.setMatrixAt(k, m4);
        });
      }
      counter.textContent = Math.round((placed / (list.length || 1)) * N);
      if (dragX === null) { yawV *= 0.94; yaw += yawV; }
      const az = 0.7 - p * 1.1 + yaw + (reduced ? 0 : performance.now() / 30000);
      const wide = camera.aspect > 1.1;
      const free = wide ? 1 : sitBelow(camera, canvas, copyEl, 20);
      const rad = wide ? 50 : Math.max(44 / Math.max(0.42, camera.aspect), 50 / Math.max(0.4, free)), lookY = wide ? 8.6 : 10.5;
      camera.position.set(rad * Math.sin(az) * 0.85, lookY + 16, rad * Math.cos(az) * 0.85);
      camera.lookAt(0, lookY - 0.5, 0);
      if (wide) camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, -canvas.clientWidth * 0.18, 0, canvas.clientWidth, canvas.clientHeight); // sit to the right of the text
      scene.fog.near = rad * 0.9; scene.fog.far = rad * 2.2;
      renderer.render(scene, camera);
    },
  };
  watchVisible(section, (vis) => (api.visible = vis));
  return api;
}

/* ================= 4. Nerf Jolt: spin it, take it apart, fire it ================= */
function joltViewer() {
  const box = $('blaster'), canvas = $('jolt-canvas'), slider = $('jolt-apart');
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 200);
  keyLight(scene, 16);
  const root = new THREE.Group(); root.scale.setScalar(62); scene.add(root);
  let parts = [], dart = [], live = false, yaw = -0.3, pitch = 0.08, vy = 0, drag = null, e = 0, shot = -1, kick = 0;
  const byLabel = {};
  lazy(box, async () => {
    const g = await MD.load('jolt'); g.position.set(-0.03, 0.028, 0); root.add(g);
    g.traverse((o) => { if (o.userData.ex) { const p = { obj: o, base: o.position.clone(), ex: new THREE.Vector3(...o.userData.ex).multiplyScalar(1 / 1000) }; parts.push(p); if (o.userData.label) byLabel[o.userData.label] = p; if (/^dart/.test(o.name)) dart.push(p); } });
    live = true; box.classList.add('live');
  });
  const spots = (S.joltChanges || []).map((c, i) => ({ el: box.querySelector(`.hot[data-i="${i}"]`), at: new THREE.Vector3(...c.at).multiplyScalar(1 / 1000), part: c.part }));
  canvas.addEventListener('pointerdown', (ev) => { drag = [ev.clientX, ev.clientY]; canvas.setPointerCapture(ev.pointerId); });
  canvas.addEventListener('pointermove', (ev) => { if (!drag) return; vy = (ev.clientX - drag[0]) * 0.008; yaw += vy; pitch = clamp(pitch + (ev.clientY - drag[1]) * 0.005, -0.7, 0.9); drag = [ev.clientX, ev.clientY]; });
  const end = () => (drag = null); canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  $('fire').onclick = () => { if (live && shot < 0) { slider.value = 0; shot = 0; } };
  const joltRO = new ResizeObserver(() => fitCanvas(canvas, renderer, camera)); joltRO.observe(canvas); fitCanvas(canvas, renderer, camera);
  const v = new THREE.Vector3(); let last = performance.now();
  const api = {
    visible: false,
    frame() {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!live) return;
      const goal = +slider.value / 100; e = reduced ? goal : e + (goal - e) * Math.min(1, dt * 7);
      if (!drag) { vy *= 0.93; yaw += vy; }
      if (shot >= 0 && e < 0.03) { if (shot === 0) kick = 1; shot += dt; if (shot > 1.4) shot = -1; }
      kick *= Math.exp(-dt * 9);
      parts.forEach((p) => p.obj.position.copy(p.base).addScaledVector(p.ex, e));
      if (shot > 0) dart.forEach((p) => { p.obj.position.x += shot * 0.42; p.obj.position.y -= 0.12 * shot * shot; });
      dart.forEach((p) => (p.obj.visible = shot < 0.9));
      root.rotation.set(pitch, yaw + (reduced || drag ? 0 : Math.sin(now / 2600) * 0.06), 0.16 + kick * 0.09); root.position.x = -kick * 0.7;
      const r = THREE.MathUtils.lerp(29, 50, e) * Math.max(1, 1.05 / camera.aspect);
      camera.position.set(e * 1.2, e * -3, r); camera.lookAt(e * 1.2, e * -3, 0);
      renderer.render(scene, camera);
      const w = canvas.clientWidth, h = canvas.clientHeight, g = root.children[0];
      spots.forEach((s) => {
        v.copy(s.at); const p = byLabel[s.part]; if (p) v.addScaledVector(p.ex, e);
        g.localToWorld(v).project(camera); s.el.style.left = (v.x * 0.5 + 0.5) * w + 'px'; s.el.style.top = (-v.y * 0.5 + 0.5) * h + 'px';
      });
    },
  };
  watchVisible(box, (vis) => { api.visible = vis; last = performance.now(); });
  return api;
}
