import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Brush, Evaluator, SUBTRACTION, ADDITION, INTERSECTION } from 'three-bvh-csg';
export { THREE, RoundedBoxGeometry, SUBTRACTION, ADDITION, INTERSECTION };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const D = Math.PI / 180; export const deg = D;

/* ---------- 2D loops and shapes ---------- */
// closed loop, constant topology: every corner has n+1 points and every side s subdivisions
export function rrLoop(w, h, r, { n = 8, s = 1, cx = 0, cy = 0, bulge = 0 } = {}) {
  const R = Array.isArray(r) ? r : [r, r, r, r]; // tr, tl, bl, br
  const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]], pts = [];
  for (let c = 0; c < 4; c++) {
    const rr = Math.min(R[c], w / 2 - 1e-4, h / 2 - 1e-4), ox = C[c][0] * (w / 2 - rr), oy = C[c][1] * (h / 2 - rr);
    for (let i = 0; i <= n; i++) { const a = (c * 90 + 90 * i / n) * D; pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]); }
    if (s > 1) {
      const nx = (c + 1) % 4, r2 = Math.min(R[nx], w / 2 - 1e-4, h / 2 - 1e-4), a2 = (nx * 90) * D;
      const e = [C[nx][0] * (w / 2 - r2) + Math.cos(a2) * r2, C[nx][1] * (h / 2 - r2) + Math.sin(a2) * r2], p = pts[pts.length - 1];
      for (let k = 1; k < s; k++) pts.push([p[0] + (e[0] - p[0]) * k / s, p[1] + (e[1] - p[1]) * k / s]);
    }
  }
  if (bulge) for (const p of pts) { const u = p[0] / (w / 2), v = p[1] / (h / 2); p[0] += bulge * Math.sign(p[0]) * Math.max(0, 1 - v * v) * Math.abs(u) ** 6; p[1] += bulge * Math.sign(p[1]) * Math.max(0, 1 - u * u) * Math.abs(v) ** 6; }
  return pts.map(p => [p[0] + cx, p[1] + cy]);
}
export function shapeOf(pts) { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); return s; }
export function pathOf(pts) { const s = new THREE.Path(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); return s; }
export const rr = (w, h, r, cx = 0, cy = 0, n = 6) => shapeOf(rrLoop(w, h, r, { n, cx, cy }));
export const rrHole = (w, h, r, cx = 0, cy = 0, n = 4) => pathOf(rrLoop(w, h, r, { n, cx, cy }));
export function circ(r, cx = 0, cy = 0, n = 20) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i / n * 2 * Math.PI), cy + r * Math.sin(i / n * 2 * Math.PI)]); return p; }

/* ---------- 3D primitives ---------- */
export const crease = (g, a = 32) => toCreasedNormals(g, a * D);
// extruded plate; front face at z=0, extends to -d. holes: array of Path. bevel stays inside the outline
export function plate(shape, d, bevel = 0.06, holes = [], seg = 3, a = 32) {
  shape.holes.push(...holes);
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(1e-3, d - 2 * bevel), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: 12, steps: 1 });
  g.translate(0, 0, -(d - bevel)); return crease(g, a);
}
export const rbox = (w, h, d, r = 0.1, s = 3) => { const g = new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)); return g.index ? g.toNonIndexed() : g; };
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d).toNonIndexed();
export const cyl = (r1, r2, h, n = 48) => crease(new THREE.CylinderGeometry(r1, r2, h, n).toNonIndexed());
// lathe: profile [[r,y],...]
export const lathe = (prof, n = 72, a = 32) => crease(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), n).toNonIndexed(), a);
// loft through loops of Vector3 with equal counts. loops counter-clockwise seen from the first loop's outside (+z)
export function loft(loops, { cap0 = true, cap1 = true, a = 32, close = false } = {}) {
  const P = [], q = (a, b, c) => P.push(...a, ...b, ...c), n = loops[0].length, A = p => [p.x, p.y, p.z];
  const L = close ? loops.length : loops.length - 1;
  for (let i = 0; i < L; i++) { const l = loops[i], m = loops[(i + 1) % loops.length]; for (let j = 0; j < n; j++) { const k = (j + 1) % n; q(A(l[j]), A(m[j]), A(l[k])); q(A(l[k]), A(m[j]), A(m[k])); } }
  const cap = (l, flip) => { const c = l.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / n); for (let j = 0; j < n; j++) { const k = (j + 1) % n; flip ? q(A(c), A(l[k]), A(l[j])) : q(A(c), A(l[j]), A(l[k])); } };
  if (!close) { if (cap0) cap(loops[0], false); if (cap1) cap(loops[loops.length - 1], true); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  // drop degenerate triangles
  const pos = g.attributes.position, keep = [], t = new THREE.Triangle();
  for (let i = 0; i < pos.count; i += 3) { t.setFromAttributeAndIndices(pos, i, i + 1, i + 2); if (t.getArea() > 1e-9) for (let k = 0; k < 3; k++) keep.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k)); }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(keep.length / 3 * 2), 2)); g.computeVertexNormals();
  return crease(g, a);
}
export const loopZ = (pts, z) => pts.map(p => V(p[0], p[1], typeof z === 'function' ? z(p[0], p[1]) : z));
export const loopY = (pts, y) => pts.map(p => V(p[0], typeof y === 'function' ? y(p[0], -p[1]) : y, -p[1])); // looking down
// curved glass patch covering w x h, centre at z=0, edges receding by sag
export const sagZ = (x, y, w, h, sag) => -sag * ((x / (w / 2)) ** 2 * 0.6 + (y / (h / 2)) ** 2 * 0.4);
export function glassPatch(w, h, sag, img /* {w,h} image rect */, nx = 48, ny = 36) {
  const g = new THREE.PlaneGeometry(w, h, nx, ny), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, sagZ(x, y, w, h, sag)); uv.setXY(i, x / img.w + 0.5, y / img.h + 0.5); }
  g.computeVertexNormals(); return g;
}
export function tube(points, r, seg = 160, rad = 14, tension = 0.5) {
  const c = new THREE.CatmullRomCurve3(points.map(p => p.isVector3 ? p : V(...p)), false, 'centripetal', tension);
  return new THREE.TubeGeometry(c, seg, r, rad, false).toNonIndexed();
}
/* ---------- CSG ---------- */
const ev = new Evaluator(); ev.useGroups = false; ev.attributes = ['position', 'normal', 'uv'];
const norm = g => { g = g.index ? g : g.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals(); g.clearGroups(); return g; };
export function csg(a, b, op = SUBTRACTION) { const A = new Brush(norm(a)), B = new Brush(norm(b)); A.updateMatrixWorld(); B.updateMatrixWorld(); const r = ev.evaluate(A, B, op); const g = r.geometry; g.clearGroups(); return g.index ? g.toNonIndexed() : g; }
export const merge = gs => mergeGeometries(gs.map(g => { g = norm(g); return g.index ? g.toNonIndexed() : g; }));
export const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { const c = g.clone(); c.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V(s, s, s) : V(...s))); return c; };
export const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));

/* ---------- scene builder: merges everything by material ---------- */
export class Kit {
  constructor() { this.parts = new Map(); this.screens = []; this.stack = [new THREE.Matrix4()]; }
  get m() { return this.stack[this.stack.length - 1]; }
  group(matrix, fn) { this.stack.push(this.m.clone().multiply(matrix)); fn(this); this.stack.pop(); }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = norm(geo).clone(); g.applyMatrix4(this.m.clone().multiply(M(x, y, z, rx, ry, rz)));
    if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(g.index ? g.toNonIndexed() : g); return this;
  }
  screen(geo, matrix, glassMat) { const w = this.m.clone().multiply(matrix); this.screens.push({ geo, matrix: w }); this.group(matrix, () => this.add(geo, glassMat)); }
  build() { const root = new THREE.Group(); for (const [mat, gs] of this.parts) { const mesh = new THREE.Mesh(merge(gs), mat); root.add(mesh); } return root; }
}

/* ---------- materials ---------- */
const lin = (c) => new THREE.Color(c);
export const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color: lin(color), roughness: 0.5, metalness: 0, side: THREE.DoubleSide, ...o });
export const abs = (color, o = {}) => mat(color, { roughness: 0.48, specularIntensity: 0.9, ...o });
export const metal = (color, o = {}) => mat(color, { metalness: 1, roughness: 0.35, ...o });
export const led = (color, k = 3) => mat('#000', { emissive: lin(color), emissiveIntensity: k, roughness: 0.3 });
export const glass = () => mat('#020404', { roughness: 0.06, ior: 1.5 });

/* ---------- canvas decals ---------- */
export function decal(w, h, ppu, draw, o = {}) { // w,h in cm
  const c = document.createElement('canvas'); c.width = Math.round(w * ppu); c.height = Math.round(h * ppu); const x = c.getContext('2d'); x.scale(ppu, ppu); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true;
  return { w, h, geo: new THREE.PlaneGeometry(w, h).toNonIndexed(), mat: mat('#fff', { map: t, transparent: true, roughness: 0.5, ...o }) };
}
export function textDecal(str, size, color, { font = 'Arial', weight = 'bold', stretch = 1, spacing = 0, align = 'center', ppu = 160, w } = {}) {
  const c = document.createElement('canvas').getContext('2d'); c.font = `${weight} 100px ${font}`; c.letterSpacing = spacing * 100 + 'px'; const tw = c.measureText(str).width / 100 * size * stretch;
  const W = (w || tw) + size * 0.4, H = size * 1.5;
  return decal(W, H, ppu, x => { x.fillStyle = color; x.textBaseline = 'middle'; x.textAlign = 'left'; x.translate(size * 0.2, H / 2); x.scale(stretch * size / 100, size / 100); x.font = `${weight} 100px ${font}`; x.letterSpacing = spacing * 100 + 'px'; x.fillText(str, 0, 0); });
}

// bend a decal over a surface z = f(x, y); returns geometry already placed at (cx, cy)
export function drape(t, cx, cy, f, lift = .02) { const g = new THREE.PlaneGeometry(t.w, t.h, 24, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, y = p.getY(i) + cy; p.setXYZ(i, x, y, f(x, y) + lift); } g.computeVertexNormals(); return g.toNonIndexed(); }
