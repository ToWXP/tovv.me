import * as L from './lib.js';
const { V, M, rrLoop, loopY, loopZ, loft, plate, rr, rrHole, rbox, box, cyl, csg, at, merge, deg, THREE } = L;
const U = 1.905;

/* ---------- keyboard ---------- */
export const row = (y, x, spec) => spec.map(s => { const [label, w = 1, mod = 0, h = 1] = Array.isArray(s) ? s : [s]; const k = { x, y, w, h, label, mod }; x += w; return k; });
export const FULL = [
  ...row(0, 0, [['Esc', 1, 1]]), ...row(0, 2, ['F1', 'F2', 'F3', 'F4']), ...row(0, 6.5, [['F5', 1, 1], ['F6', 1, 1], ['F7', 1, 1], ['F8', 1, 1]]), ...row(0, 11, ['F9', 'F10', 'F11', 'F12']),
  ...row(1.4, 0, ['~\n`', '!\n1', '@\n2', '#\n3', '$\n4', '%\n5', '^\n6', '&\n7', '*\n8', '(\n9', ')\n0', '_\n-', '+\n=', ['Backspace', 2, 1]]),
  ...row(2.4, 0, [['Tab', 1.5, 1], ...'QWERTYUIOP', '{\n[', '}\n]', ['|\n\\', 1.5]]),
  ...row(3.4, 0, [['Caps Lock', 1.75, 1], ...'ASDFGHJKL', ':\n;', '"\n\'', ['Enter', 2.25, 1]]),
  ...row(4.4, 0, [['Shift', 2.25, 1], ...'ZXCVBNM', '<\n,', '>\n.', '?\n/', ['Shift', 2.75, 1]]),
  ...row(5.4, 0, [['Ctrl', 1.5, 1], ['Alt', 1.5, 1], ['', 9], ['Alt', 1.5, 1], ['Ctrl', 1.5, 1]]),
  ...row(0, 15.45, [['Print', 1, 1], ['Scroll', 1, 1], ['Pause', 1, 1]]), ...row(1.4, 15.45, [['Insert', 1, 1], ['Home', 1, 1], ['PgUp', 1, 1]]), ...row(2.4, 15.45, [['Delete', 1, 1], ['End', 1, 1], ['PgDn', 1, 1]]),
  ...row(4.4, 16.45, [['↑', 1, 1]]), ...row(5.4, 15.45, [['←', 1, 1], ['↓', 1, 1], ['→', 1, 1]]),
  ...row(1.4, 18.9, [['Num', 1, 1], ['/', 1, 1], ['*', 1, 1], ['-', 1, 1]]), ...row(2.4, 18.9, ['7', '8', '9', ['+', 1, 1, 2]]), ...row(3.4, 18.9, ['4', '5', '6']), ...row(4.4, 18.9, ['1', '2', '3', ['Enter', 1, 1, 2]]), ...row(5.4, 18.9, [['0', 2], '.'])];
export function keycap(w, d, h, inset = 0.3, r = 0.16, dish = 0.05) {
  const tw = w - inset * 2, td = d - inset * 1.7, cy = inset * 0.15, o = { n: 4, cx: 0, cy };
  return loft([loopY(rrLoop(tw * .5, td * .5, r, o), h - dish), loopY(rrLoop(tw - .22, td - .22, r, o), h - dish * .4), loopY(rrLoop(tw - .08, td - .08, r + .04, o), h), loopY(rrLoop(tw - .02, td - .02, r + .06, o), h - .03), loopY(rrLoop(tw + .05, td + .05, r + .08, o), h - .11),
  loopY(rrLoop(w, d, .1, { n: 4 }), 0)], { cap1: false, a: 40 });
}
// flat key bed: keys on plane y=0, +x right, -z back. pitch p, origin at centre of the field
export function keyfield(k, keys, { p = U, gap = 0.09, h = 0.85, inset = 0.3, mat, mod, ink = '#333', inkMod, stepped = true, font = 'Arial', size = 0.42, r = .16, dish = .05 }) {
  const X1 = Math.max(...keys.map(q => q.x + q.w)), Y1 = Math.max(...keys.map(q => q.y + q.h)), FW = X1 * p, FH = Y1 * p, ppu = Math.min(95, 4000 / FW);
  const d = L.decal(FW, FH, ppu, c => {
    c.textBaseline = 'alphabetic';
    for (const q of keys) { c.fillStyle = q.mod ? inkMod ?? ink : ink; const x = q.x * p + inset + .13, y = q.y * p + inset * .75 + .1, ls = q.label.split('\n');
      if (ls.length === 2) { const s = size * .82; c.font = `${s}px ${font}`; c.fillText(ls[0], x, y + s * .85); c.fillText(ls[1], x, y + s * 1.95); }
      else { const s = ls[0].length > 2 ? size * .62 : ls[0].length === 2 ? size * .75 : size; c.font = `${s}px ${font}`; c.fillText(ls[0], x, y + s * .9); } }
  });
  const cache = {}, quads = [], ox = -FW / 2, oz = -FH / 2, lift = q => { if (!stepped) return 0; const t = (q.y + q.h / 2) / Y1; return 0.55 * (2 * t - 1) ** 2 * (t < .5 ? 1.25 : .55); };
  for (const q of keys) {
    const w = q.w * p - gap, dd = q.h * p - gap, id = w.toFixed(3) + '|' + dd.toFixed(3); cache[id] ??= keycap(w, dd, h, inset, r, dish); const x = ox + (q.x + q.w / 2) * p, z = oz + (q.y + q.h / 2) * p, y = lift(q);
    k.add(cache[id], q.mod ? mod : mat, x, y, z); if (!q.label) continue;
    const a = q.w * p - inset * 2, b = q.h * p - inset * 1.7, g = new THREE.PlaneGeometry(a, b).toNonIndexed(), uv = g.attributes.uv, cx = (q.x + q.w / 2) * p, cy = (q.y + q.h / 2) * p - inset * .15;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (cx + (uv.getX(i) - .5) * a) / FW, 1 - (cy + (.5 - uv.getY(i)) * b) / FH); quads.push(at(g, x, y + h + .004, z - inset * .15, -90 * deg));
  }
  k.add(merge(quads), d.mat); return { FW, FH };
}
// full-size keyboard; origin: bottom centre, on the desk
export function keyboard(k, { shell, pan, key, mod, well, ink, inkMod, ledCol = '#38c948', corner = 1.2, lip = 2.0 }) {
  const FW = 22.9 * U, FH = 6.4 * U, W = FW + 2.0, H = FH + 1.7 + lip, tilt = 5.5 * deg, cy = (lip - .9) / 2 * -1; // field shifted back
  k.group(M(0, 1.15, 0, tilt), () => {
    const holes = [], fld = (x, y, w, h) => { const cx = (x + w / 2) * U - FW / 2, yy = -((y + h / 2) * U - FH / 2) - cy * .8; holes.push(rrHole(w * U + .16, h * U + .16, .18, cx, yy)); };
    const row0 = [[0, 1], [2, 4], [6.5, 4], [11, 4], [15.45, 3]]; for (const [x, w] of row0) fld(x, 0, w, 1);
    fld(0, 1.4, 15, 5); fld(15.45, 1.4, 3, 2); fld(18.9, 1.4, 4, 5);
    // inverted T for the arrows
    const T = (px, py) => [(px) * U - FW / 2, -(py * U - FH / 2) - cy * .8], q = .08, a = [T(16.45, 4.4), T(17.45, 4.4), T(17.45, 5.4), T(18.45, 5.4), T(18.45, 6.4), T(15.45, 6.4), T(15.45, 5.4), T(16.45, 5.4)];
    const s = [[-q, q], [q, q], [q, q], [q, q], [q, -q], [-q, -q], [-q, q], [-q, q]]; holes.push(L.pathOf(a.map((v, i) => [v[0] + s[i][0], v[1] + s[i][1]]).reverse()));
    k.add(plate(rr(W, H, corner), 1.5, .26, holes, 5, 40), shell, 0, 1.5, 0, -90 * deg);
    k.add(plate(rr(W - 1.2, H - 1.2, Math.max(.3, corner - .5)), .1, .02), well, 0, .6, 0, -90 * deg);
    k.group(M(0, .75, cy * .8 * 1), () => keyfield(k, FULL, { mat: key, mod, ink, inkMod }));
    // status leds
    const lx = i => (19.4 + i * 1.3) * U - FW / 2, lz = -FH / 2 + .95 + cy * .8; k.add(rbox(4 * U, .06, 1.25, .03), pan, (20.7) * U - FW / 2, 1.5, lz + .1);
    for (let i = 0; i < 3; i++) k.add(rbox(.42, .1, .17, .04), i ? k.offLed ??= L.mat('#24331f', { roughness: .3 }) : L.led(ledCol, 2.2), lx(i), 1.55, lz + .25);
  });
  // wedge pan below
  const zf = H / 2, yt = (x, z) => 1.15 - z * Math.sin(tilt) + .12, po = { n: 10 };
  k.add(loft([loopY(rrLoop(W - .5, H - .5, corner, po), yt), loopY(rrLoop(W - .5, H - .5, corner, po), (x, z) => .55 + (yt(x, z) - .55) * .35), loopY(rrLoop(W - 1.3, H - 1.3, corner, po), .25)]), pan);
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(cyl(.6, .6, .3, 20), well, x * (W / 2 - 3), .13, z * (zf - 2));
  return { W, H };
}

/* ---------- mouse: origin bottom centre, nose towards -z ---------- */
export function mouse(k, { body, btn, base, w = 6.2, l = 11, h = 3.6, r = 2.4 }) {
  const lv = [0, .2, .4, .58, .73, .85, .93, .98, 1], hz = z => h * (0.86 + .17 * Math.cos((z / l - .12) * 2.6)); // hump a little behind the middle
  const top = loft([...lv.slice(1).map(q => rrLoop(w * q, l * q, r * q, { n: 10, s: 5 }).map(p => V(p[0], .7 + (hz(-p[1]) - .7) * Math.max(0, 1 - q ** 2.7) ** .55, -p[1]))), rrLoop(w, l, r, { n: 10, s: 5 }).map(p => V(p[0], .5, -p[1]))], { a: 60 });
  let g = csg(top, at(box(.07, 6, 6), 0, 3.3, -l / 2 + 1.4)); g = csg(g, at(box(w + 2, 6, .08), 0, 3.5, -l / 2 + 4.45));
  // split the shell: front part = buttons
  const cut = at(box(20, 20, 20), 0, 5, -l / 2 + 4.45 - 10); k.add(csg(g, cut, L.INTERSECTION), btn); k.add(csg(g, cut), body);
  k.add(loft([loopY(rrLoop(w - .1, l - .1, r, { n: 10 }), .62), loopY(rrLoop(w - .15, l - .15, r, { n: 10 }), .3), loopY(rrLoop(w - .7, l - .7, r - .3, { n: 10 }), .05)]), base);
}
/* ---------- drive fronts, centred, face at z=0 ---------- */
export function cdrom(k, { face, dark, w = 14.7, h = 4.1, ledCol = '#ffb020', text = '#6d6a60' }) {
  k.add(plate(rr(w, h, .12), 1, .06, [rrHole(w - 1.1, 1.65, .1, 0, .75), rrHole(.42, .42, .2, -w / 2 + 1.3, -1.05), rrHole(1.5, .42, .06, -w / 2 + 3.3, -1.05), rrHole(1.75, .75, .1, w / 2 - 1.75, -1.05)]), face);
  k.add(plate(rr(w - 1.24, 1.51, .1), .8, .05), face, 0, .75, -.05); k.add(box(w - .4, h - .4, .1), dark, 0, 0, -.7);
  k.add(rbox(w - 2.4, .07, .05, .02), dark, 0, .28, -.05); // finger edge of the tray
  k.add(cyl(.17, .17, .3, 20), L.metal('#777'), -w / 2 + 1.3, -1.05, -.35, 90 * deg);
  k.add(rbox(1.4, .34, .3, .06), dark, -w / 2 + 3.3, -1.05, -.2); for (let i = 0; i < 11; i++) k.add(box(.045, .3, .06), face, -w / 2 + 2.72 + i * .116, -1.05, -.04);
  k.add(rbox(1.6, .6, .5, .08), face, w / 2 - 1.75, -1.05, -.2); k.add(rbox(.5, .22, .08, .04), L.led(ledCol, .9), w / 2 - 3.5, -1.05, .0);
  const t = L.textDecal('52X MAX', .36, text, { spacing: .08 }); k.add(t.geo, t.mat, .6, -1.05, .012);
}
export function floppy(k, { face, dark, w = 10.1, h = 2.5, ledCol = '#35c24a' }) {
  const s = L.pathOf([[-4.55, .28], [-4.55, .62], [-1.3, .62], [-1.1, .82], [1.1, .82], [1.3, .62], [4.55, .62], [4.55, .28], [1.3, .28], [1.1, .02], [-1.1, .02], [-1.3, .28]].reverse());
  k.add(plate(rr(w, h, .12), .8, .06, [s, rrHole(1.6, .62, .08, w / 2 - 1.5, -.72)]), face); k.add(box(w - .3, h - .3, .1), dark, 0, 0, -.75);
  k.add(rbox(9, .3, .05, .02), L.metal('#4a4a48', { roughness: .5 }), 0, .45, -.45);
  k.add(rbox(1.46, .48, .6, .08), face, w / 2 - 1.5, -.72, -.1); k.add(rbox(.42, .2, .08, .04), L.led(ledCol, .8), w / 2 - 3.0, -.72, 0);
}
export function blank(k, { face, w, h }) { k.add(plate(rr(w, h, .12), .8, .07), face); for (const y of [-1, 1]) k.add(plate(rr(w - 2.4, .16, .07), .1, .04), face, 0, y * h * .22, .05); }
