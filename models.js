// Loads Brian's real Onshape parts (models/*.glb, simplified for the web).
// Exported as glTF from Onshape, then positioned back into their assemblies.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/meshopt_decoder.module.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = {};
export function load(name) {
  return (cache[name] ||= loader.loadAsync(`models/${name}.glb`).then((g) => {
    g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    return g.scene;
  }));
}

/* Printed artwork is an image in Onshape and is not part of the glTF export, so it is redrawn here. */
function art(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function planar(mesh, map, uv) { // flat projection of a texture through the mesh's own bounding box
  const g = mesh.geometry, p = g.attributes.position; g.computeBoundingBox();
  const b = g.boundingBox, s = b.getSize(new THREE.Vector3()), a = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const q = uv((p.getX(i) - b.min.x) / s.x, (p.getY(i) - b.min.y) / s.y); a[i * 2] = q[0]; a[i * 2 + 1] = q[1]; }
  g.setAttribute('uv', new THREE.BufferAttribute(a, 2));
  mesh.material = mesh.material.clone(); mesh.material.color.set(0xffffff); mesh.material.map = map;
}
export function decal(mesh) {
  planar(mesh, art(1152, 404, (x, w, h) => {
    x.fillStyle = '#1d1e21'; x.fillRect(0, 0, w, h); x.fillStyle = '#85888c';
    const X = w * 0.31, W = w * 0.3;
    for (const [a, b] of [[0, 0.12], [0.16, 0.28], [0.32, 0.41], [0.45, 0.55], [0.9, 1]]) x.fillRect(X, h * a, W, h * (b - a));
    x.fillStyle = '#c3211a'; x.font = '700 30px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('SELECT', X + W * 0.27, h * 0.505); x.fillText('START', X + W * 0.74, h * 0.505);
  }), (u, v) => [u, v]);
}
export function rule(mesh) {
  planar(mesh, art(2048, 320, (x, w, h) => {
    x.fillStyle = '#b4b8bc'; x.fillRect(0, 0, w, h); x.fillStyle = '#15171a'; x.font = '700 44px Arial, sans-serif'; x.textAlign = 'center';
    const inch = w / 6.38;
    for (let i = 0; i <= 102; i++) { const L = i % 16 === 0 ? 0 : i % 8 === 0 ? 58 : i % 4 === 0 ? 44 : i % 2 === 0 ? 32 : 20; if (L) { x.fillRect(i * inch / 16 - 1, 0, 3, L); x.fillRect(i * inch / 16 - 1, h - L, 3, L); } }
    for (let i = 1; i <= 6; i++) { x.fillRect(i * inch - 2, 0, 4, 66); x.fillRect(i * inch - 2, h - 66, 4, 66); x.fillText(i, i * inch - 24, 70); x.fillText(i, i * inch - 24, h - 34); }
  }), (u, v) => [v, 1 - u]);
}
