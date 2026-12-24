import fs from 'node:fs'; import sharp from 'sharp';
const enc = x => x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
const curve = x => x < 0.72 ? x : 0.72 + 0.27 * (1 - Math.exp(-(x - 0.72) / 0.27)); // soft shoulder, never clips
// separable Lanczos-3 on premultiplied floats (crop x0,y0,cw,ch -> W,H)
function kernel(src, dst) { const r = src / dst, f = Math.max(1, r), K = []; const L = x => x === 0 ? 1 : Math.abs(x) >= 3 ? 0 : 3 * Math.sin(Math.PI * x) * Math.sin(Math.PI * x / 3) / (Math.PI * Math.PI * x * x); for (let i = 0; i < dst; i++) { const c = (i + 0.5) * r - 0.5, a = Math.ceil(c - 3 * f), b = Math.floor(c + 3 * f), t = []; let s = 0; for (let j = a; j <= b; j++) { const v = L((j - c) / f); s += v; t.push([Math.min(src - 1, Math.max(0, j)), v]); } K.push(t.map(([j, v]) => [j, v / s])); } return K; }
function resize(o, w, x0, y0, cw, ch, W, H) {
  const kx = kernel(cw, W), ky = kernel(ch, H), t = new Float32Array(W * ch * 4), d = new Float32Array(W * H * 4);
  for (let y = 0; y < ch; y++) for (let x = 0; x < W; x++) for (const [j, v] of kx[x]) for (let c = 0; c < 4; c++) t[(y * W + x) * 4 + c] += v * o[((y + y0) * w + j + x0) * 4 + c];
  for (let y = 0; y < H; y++) for (const [j, v] of ky[y]) for (let i = 0; i < W * 4; i++) d[y * W * 4 + i] += v * t[j * W * 4 + i];
  return d;
}
export async function comp(R, n, suffix = '') {
  const m = JSON.parse(fs.readFileSync(`${R}/cache/${n}.json`)), rd = k => { const b = fs.readFileSync(`${R}/cache/${n}.${k}`); return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4); };
  const B = rd('beauty'), C = rd('cover'), S = rd('screen'), { w, h, L0 } = m, k = 1 / L0, o = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = Math.min(1, C[i * 4]), sa = Math.min(1, S[i * 4 + 3]); const W = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      const p = B[i * 4 + c] * k, g = Math.min(1, p), scr = S[i * 4 + c];
      let obj = curve(p * m.ex); obj = obj * (1 - sa) + (scr + sa * Math.min(0.25, p * m.refl)); // screen unlit, glass reflection added
      W[c] = enc(Math.min(1, Math.max(0, a * obj + (1 - a) * g)));
    }
    let al = a; if (a < 1) { let s = 1 - (W[0] + W[1] + W[2]) / 3; s = Math.max(0, s - 0.035); s = s < 0.12 ? s * s / 0.24 + s * 0.5 : s - 0;  al = Math.max(a, a > 0 ? Math.min(1, a + (1 - a) * s) : s); }
    // colour that reproduces W over white
    for (let c = 0; c < 3; c++) o[i * 4 + c] = al > 0.002 ? Math.min(1, Math.max(0, (W[c] - (1 - al)) / al)) * al : 0; o[i * 4 + 3] = al;
  }
  if (!C.some(v => v > 0.9) || !S.some(v => v > 0.9)) throw new Error(n + ': empty coverage or screen mask (GPU memory?)');
  // fade shadow at frame border, then trim, downsample premultiplied
  const f = Math.round(w * 0.03), fr = Math.round(w * 0.085); let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (C[i] < 0.01) { const e0 = Math.min(1, Math.min(x, y, h - 1 - y) / f, (w - 1 - x) / fr), e = e0 * e0 * (3 - 2 * e0); for (let c = 0; c < 4; c++) o[i + c] *= e; } if (o[i + 3] > 0.012) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, W = Math.min(m.out, Math.round(m.out * Math.max(m.scale, 0.75))), H = Math.round(ch * W / cw);
  const r1 = resize(o, w, x0, y0, cw, ch, W, H), out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { const al = Math.min(1, Math.max(0, r1[i * 4 + 3])); for (let c = 0; c < 3; c++) out[i * 4 + c] = al > 0.003 ? Math.min(255, Math.max(0, Math.round(r1[i * 4 + c] / al * 255))) : 0; out[i * 4 + 3] = Math.round(al * 255); }
  const file = suffix ? `${R}/prev/${n}.png` : `${R}/out/${n}.png`; await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 9 }).toFile(file);
  for (const [bg, t] of n === 'hero' ? [['#ffffff', ''], ['#004848', '-teal']] : [['#ffffff', '']]) { const fl = await sharp(file).flatten({ background: bg }).png().toBuffer(); await sharp(fl).toFile(`${R}/prev/${n}-flat${t}.png`); await sharp(fl).resize(n === 'hero' ? 640 : 320).toFile(`${R}/prev/${n}-small${t}.png`); }
  return `${file} ${W}x${H}`;
}
