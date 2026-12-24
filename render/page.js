import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { WebGPUPathTracer } from 'three-gpu-pathtracer/webgpu';
import { Kit, V, deg, mat } from './lib.js';

// Studio light, one for all images: big softbox upper left front, overhead bank, weak right fill, dim dome.
const GROUND = 0.78;
function studio(o = {}) {
  const W = 1024, H = 512, d = new Float32Array(W * H * 4); let E = 0;
  const boxes = [
    // dir, half width/height (tangent plane), radiance, softness
    { d: V(-0.62, 1.0, 0.72), w: 0.46, h: 0.40, L: 15 * (o.key ?? 1) },
    { d: V(0.05, 1, -0.15), w: 0.75, h: 0.5, L: 2.0 * (o.top ?? 1) },
    { d: V(1, 0.42, 0.35), w: 0.2, h: 0.6, L: 1.2 * (o.rim ?? 1) },
  ].map(b => { const n = b.d.normalize(), r = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(r); return { ...b, n, r, u }; });
  const sm = (e0, e1, x) => { x = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return x * x * (3 - 2 * x); };
  for (let y = 0; y < H; y++) { const th = (y + 0.5) / H * Math.PI, st = Math.sin(th), ct = Math.cos(th); // row 0 = top
    for (let x = 0; x < W; x++) { const ph = ((x + 0.5) / W - 0.5) * 2 * Math.PI, dir = V(Math.cos(ph) * st, ct, Math.sin(ph) * st);
      let L = (o.dome ?? 0.5) * (0.75 + 0.35 * ct); let r = L, g = L, b = L * 1.02;
      for (const s of boxes) { const c = dir.dot(s.n); if (c <= 0.05) continue; const a = Math.abs(dir.dot(s.r) / c) / s.w, v = Math.abs(dir.dot(s.u) / c) / s.h; const k = (1 - sm(0.86, 1.0, a)) * (1 - sm(0.86, 1.0, v)) * s.L; r += k * 1.01; g += k; b += k * 0.98; }
      const i = ((H - 1 - y) * W + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 1;
      if (ct > 0) E += g * ct * st * (Math.PI / H) * (2 * Math.PI / W); } }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true;
  return { t, L0: GROUND * E / Math.PI };
}

async function setup(name, draftScale) {
  const def = (await import(`./scenes/${name}.js`)).default; await document.fonts.load('80px Garamond'); await document.fonts.ready;
  const kit = new Kit(); await def.build(kit); const root = kit.build(); root.rotation.y = def.yaw * deg; root.updateMatrixWorld(true);
  const scene = new THREE.Scene(); scene.add(root);
  // framing: fit all vertices
  const cam = new THREE.PerspectiveCamera(def.fov ?? 26, 1, 1, 2000), el = (def.el ?? 15) * deg, dir = V(0, Math.sin(el), Math.cos(el)); const pts = [];
  root.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 40000)); for (let i = 0; i < p.count; i += st) pts.push(V(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(m.matrixWorld)); });
  const tgt = V(0, 15, 0); let b; let dist = 200;
  const m = def.margin ?? [0.04, 0.12, 0.03, 0.08]; // left right top bottom, fraction of object size
  let aspect = 1.3;
  for (let k = 0; k < 12; k++) {
    cam.aspect = aspect; cam.position.copy(tgt).addScaledVector(dir, dist); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    b = [9, -9, 9, -9]; const q = V(0, 0, 0); for (const p of pts) { q.copy(p).project(cam); b[0] = Math.min(b[0], q.x); b[1] = Math.max(b[1], q.x); b[2] = Math.min(b[2], q.y); b[3] = Math.max(b[3], q.y); }
    const w = b[1] - b[0], h = b[3] - b[2], L = b[0] - w * m[0], R = b[1] + w * m[1], B = b[2] - h * m[3], T = b[3] + h * m[2];
    const th = Math.tan(cam.fov / 2 * deg) * dist, right = V(1, 0, 0), up = dir.clone().cross(right);
    tgt.addScaledVector(right, (L + R) / 2 * th * aspect).addScaledVector(up, (T + B) / 2 * th);
    aspect = (R - L) * aspect / (T - B); dist *= (T - B) / 2;
  }
  const out = def.width ?? 1200, objFrac = 1 / (1 + m[0] + m[1]); // frame wider than object; trimming happens later
  const fw = Math.ceil(out * 2 / objFrac * draftScale / 16) * 16, fh = Math.round(fw / aspect / 2) * 2; cam.aspect = fw / fh; cam.updateProjectionMatrix();
  return { def, kit, root, scene, cam, fw, fh, tris: pts.length };
}
const post = async (p, buf) => { // chunked: playwright cannot relay very large request bodies
  const b = typeof buf === 'string' ? new TextEncoder().encode(buf) : new Uint8Array(buf), S = 8 << 20; for (let o = 0; o < b.length; o += S) await fetch('/post/' + p + (o ? '?append' : ''), { method: 'POST', body: b.slice(o, o + S) }); };

window.beauty = async (name, scale, spp) => {
  const { def, scene, cam, fw, fh } = await setup(name, scale); const { t, L0 } = studio(def.light);
  scene.environment = t; scene.background = new THREE.Color(L0, L0, L0);
  const gm = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(GROUND, GROUND, GROUND), roughness: 1, specularIntensity: 0 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(3000, 64), gm); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground); scene.updateMatrixWorld(true);
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }), li = adapter.limits, rl = {};
  for (const k of ['maxBufferSize', 'maxStorageBufferBindingSize', 'maxStorageBuffersPerShaderStage', 'maxTextureDimension2D', 'maxStorageTexturesPerShaderStage', 'maxComputeWorkgroupStorageSize', 'maxComputeInvocationsPerWorkgroup', 'maxSampledTexturesPerShaderStage']) if (li[k]) rl[k] = li[k];
  const r = new WebGPURenderer({ requiredLimits: rl, antialias: false }); r.setSize(64, 64, false); await r.init();
  const pt = new WebGPUPathTracer(r); pt.synchronizeRenderSize = false; pt.setSize(fw, fh); pt.renderToCanvas = false; pt.maxBounces = def.bounces ?? 8; pt.maxSamples = spp; pt.dynamicLowRes = false; pt.renderDelay = 0; pt.targetFrameTime = 45; pt.clampIndirect = 6; pt.filterGlossyFactor = 0.6;
  const t0 = performance.now(); await pt.setScene(scene, cam); let last = 0;
  while (!pt.complete) { pt.renderSample(); await new Promise(q => requestAnimationFrame(q)); const n = performance.now(); if (n - last > 5000) { last = n; const c = await pt.getSampleCountsAsync(); console.log(name, 'avg', c.avg?.toFixed?.(1), ((n - t0) / 1000).toFixed(0) + 's'); } if (performance.now() - t0 > 1500e3) break; }
  const rt = new THREE.RenderTarget(fw, fh, { type: THREE.FloatType, depthBuffer: false }); pt.renderTo(rt, { output: 'accumulated' });
  const px = await r.readRenderTargetPixelsAsync(rt, 0, 0, fw, fh);
  await post(name + '.beauty', px.buffer ?? px); const meta = { w: fw, h: fh, L0, out: def.width ?? 1200, scale, ex: def.exposure ?? 1, refl: def.reflection ?? 1, type: px.constructor.name, len: px.length };
  await post(name + '.json', JSON.stringify(meta)); return meta;
};

// raster pass: object coverage + unlit screen, supersampled, same camera
window.masks = async (name, scale, texUrl) => {
  const { root, kit, scene, cam, fw, fh } = await setup(name, scale);
  const r = new THREE.WebGLRenderer({ antialias: true }); r.setClearColor(0, 0); const SS = fw <= 3000 ? 2 : 1; // the hero is too large for 2x on a 12 GB card
  const read = (which) => { const rt = new THREE.WebGLRenderTarget(fw * SS, fh * SS, { samples: 4, type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace }); r.setRenderTarget(rt); r.clear(); r.render(scene, cam); const a = new Uint16Array(fw * fh * SS * SS * 4); r.readRenderTargetPixels(rt, 0, 0, fw * SS, fh * SS, a); r.setRenderTarget(null); rt.dispose();
    const o = new Float32Array(fw * fh * 4), h = THREE.DataUtils.fromHalfFloat; for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) for (let c = 0; c < 4; c++) { let s = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) s += h(a[((y * SS + j) * fw * SS + x * SS + i) * 4 + c]); o[((fh - 1 - y) * fw + x) * 4 + c] = s / SS / SS; } return o; };
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), black = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  root.traverse(m => { if (m.isMesh) m.material = white; }); const cover = read();
  root.traverse(m => { if (m.isMesh) m.material = black; });
  const tex = await new THREE.TextureLoader().loadAsync(texUrl); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const sm = new THREE.ShaderMaterial({ uniforms: { t: { value: tex } }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D t;varying vec2 u;void main(){vec2 d=min(u,1.-u)/max(fwidth(u),1e-6);float k=clamp(min(d.x,d.y)+.5,0.,1.);gl_FragColor=vec4(texture2D(t,clamp(u,0.,1.)).rgb*k,1.);}' });
  for (const s of kit.screens) { const m = new THREE.Mesh(s.geo, sm); m.matrixAutoUpdate = false; m.matrix.copy(s.matrix); root.add(m); } root.updateMatrixWorld(true);
  const scr = read(); await post(name + '.cover', cover.buffer); await post(name + '.screen', scr.buffer); return { fw, fh };
};
window.ready = true;
