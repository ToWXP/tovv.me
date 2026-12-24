import * as L from '../lib.js'; import * as P from '../parts.js';
const { V, M, rrLoop, loopZ, loopY, loft, plate, rr, rrHole, pathOf, rbox, box, cyl, csg, at, merge, deg, lathe, circ } = L;
export default {
  yaw: -31, el: 14, fov: 25, exposure: .9, light: { rim: .35 }, reflection: .3, width: 1600, bounces: 12, 
  build(k) {
    const frost = L.mat('#d6dedd', { roughness: .4, clearcoat: .5, clearcoatRoughness: .25 }), frost2 = L.mat('#c3cecd', { roughness: .4 }), tealT = L.mat('#35c4c1', { transmission: .8, thickness: 0, roughness: .16, ior: 1.38, specularIntensity: .45, clearcoat: .28, clearcoatRoughness: .1 }), tealS = L.mat('#0a8583', { roughness: .32, clearcoat: .8, clearcoatRoughness: .12 }), core = L.mat('#dfe8e7', { roughness: .5 }), can = L.metal('#c2cccc', { roughness: .45 }), dark = L.mat('#0f2424', { roughness: .6 }), key = L.abs('#dbe2e1', { roughness: .5 }), mod = L.abs('#a3cfcd', { roughness: .45 }), cable = L.mat('#dfe7e6', { roughness: .4 }), chrome = L.metal('#dfe6e6', { roughness: .18 });
    const W = 42.5, HH = 40.5, sw = 32.8, sh = 24.6, oy = 4.1, O = { n: 16, s: 10 }, f = (x, y) => -1.5 * ((x / 21) ** 2 * .8 + (y / 20) ** 2 * .7);
    k.group(M(0, 3.2 + HH / 2, 4, -3 * deg), () => {
      const op = { ...O, cy: oy }, R = (w, h, r, z, o = O, b = 0) => loopZ(rrLoop(w, h, r, { ...o, bulge: b }), (x, y) => z + f(x, y));
      let bez = loft([R(sw - .8, sh - .8, 1.2, -4.2, op), R(sw, sh, 1.5, -2.7, op, .15), R(sw + 1.9, sh + 1.9, 2.3, -.5, op, .2), R(sw + 2.3, sh + 2.3, 2.5, -.12, op, .2), R(sw + 2.8, sh + 2.8, 2.7, 0, op, .2),
        R(W - 4, HH - 4, 5, 0, O, .3), R(W - 2.2, HH - 2.2, 5.8, -.28, O, .4), R(W - .9, HH - .9, 6.4, -1.0, O, .5), R(W - .2, HH - .2, 6.8, -2.2, O, .5), R(W, HH, 6.9, -3.4, O, .5), R(W - .1, HH - .1, 6.9, -5.2, O, .5), R(W - .5, HH - .5, 6.8, -5.5, O, .5), R(W - 3, HH - 3, 6, -5.5, O, .5), R(W - 3, HH - 3, 6, -3.5, O, .5), R(sw + 3, sh + 3, 2, -4.2, op)], { a: 30, close: true });
      // chin openings
      const cy = -HH / 2 + 5.0, zc = x => f(x, cy);
      const pill = at(plate(rr(10.6, 3.5, 1.7, 0, 0, 14), 5, 0), -11.0, cy, 1.2), slot = at(rbox(11.6, .55, 6, .26, 4), 1.5, cy + .85, 0), dial = at(cyl(2.05, 2.05, 6, 64), 10.6, cy, 0, 90 * deg);
      for (const c of [pill, slot, dial]) bez = csg(bez, c); k.add(bez, frost);
      // perforated speaker
      const h = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 19; c++) { const x = (c - 9) * .52 + (r % 2) * .26, y = (r - 2.5) * .48; if ((Math.max(0, Math.abs(x) - 3.4)) ** 2 + y ** 2 < 1.32 ** 2) h.push(pathOf(circ(.165, x, y, 10).reverse())); }
      k.group(M(-11.0, cy, zc(-11.0) - .32, 0, -3.5 * deg), () => { k.add(plate(rr(10.35, 3.25, 1.6, 0, 0, 14), .12, .03, h, 2), tealS); k.add(box(9.5, 3, .1), dark, 0, 0, -.7); });
      k.add(box(14, 1, .1), dark, 1.1, cy + .85, zc(0) - 1.6);
      // volume dial
      k.group(M(10.6, cy, zc(10.6) - .2, 90 * deg - 0, 0, 0), () => { const n = 40, pr = []; k.add(lathe([[0, .45], [.9, .5], [1.45, .75], [1.62, .72], [1.72, .5], [1.75, -.6]], 90), tealS); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; k.add(rbox(.1, .85, .12, .04, 2), tealS, Math.cos(a) * 1.77, .1, Math.sin(a) * 1.77, 0, -a); } k.add(cyl(.14, .14, .06, 16), key, 0, .66, -1.1); });
      k.add(cyl(2.1, 2.1, .1, 48), dark, 10.6, cy, zc(10.6) - 1.6, 90 * deg);
      // power key + light
      k.add(lathe([[0, .22], [.6, .2], [.8, .1], [.85, -.3]], 48), frost2, 14.9, cy - .35, zc(14.9) + .02, 90 * deg, 5 * deg, 0); k.add(rbox(.75, .24, .3, .11), L.led('#4be39a', 2.4), 14.9, cy + 1.25, f(14.9, cy + 1.25) - .06);
      const b = L.textDecal('tovv', 1.35, '#0a6b6a', { font: 'Garamond', weight: '500', stretch: .85 }); k.add(L.drape(b, 1.1, cy - .75, f), b.mat);
      k.screen(L.glassPatch(sw + 1, sh + 1, 1.2, { w: sw + 1, h: (sw + 1) * .75 }, 64, 48), M(0, oy, -2.5), L.glass());

      // rear shell, translucent, with cooling ribs near the back
      const prof = t => { const e = t ** 2.7; return [(W + .3) * (1 - .42 * e), (HH + .3) * (1 - .40 * e), 7 + 2 * t, -2.0 * e]; }, N = 180, z0 = -5.7, z1 = -41, loops = [];
      for (let i = 0; i <= N; i++) { const t = i / N, [w, hh, r, c] = prof(t), rib = t > .3 && t < .9 ? .42 * Math.max(0, Math.sin((t - .3) / .6 * Math.PI * 2 * 9)) ** .7 : 0; loops.push(loopZ(rrLoop(w - 2 * rib, hh - 2 * rib, r, { ...O, cy: c, bulge: .5 * (1 - t) }), z0 + (z1 - z0) * t)); }
      for (const [s, dz] of [[.97, -.7], [.9, -1.3], [.75, -1.8], [.5, -2.15]]) { const [w, hh, r, c] = prof(1); loops.push(loopZ(rrLoop(w * s, hh * s, r * s, { ...O, cy: c }), z1 + dz)); }
      k.add(loft(loops, { cap0: false, a: 50 }), tealT);
      // white band behind the bezel and what shimmers through: tube bell, shield, board
      k.add(loft([R(W - 1.0, HH - 1.0, 6.6, -5.4), R(W - 1.0, HH - 1.0, 6.6, -6.4)], { cap0: false, cap1: false }), frost2);
      k.add(loft([[-6.5, 36, 32, 5], [-14, 34, 30, 6], [-24, 22, 20, 7], [-30, 10, 10, 4.5], [-38, 7, 7, 3]].map(([z, w, hh, r]) => loopZ(rrLoop(w, hh, r, { ...O, cy: 2 }), z)), { a: 40 }), core);
      k.add(rbox(31, 8.5, 27, .6), can, 0, -13.2, -20.5); for (const x of [-1, 1]) { k.add(rbox(.6, 25, 1.4, .2), dark, x * 15.6, 1, -11); k.add(rbox(.8, 1.2, 22, .2), dark, x * 15.8, -7.6, -19); for (let i = 0; i < 7; i++) k.add(rbox(.3, 4.6, 1.3, .15), dark, x * 15.6, -13, -10.5 - i * 2.9); }
      k.add(lathe([[13.6, -1.2], [14.4, -1.2], [14.4, 1.2], [13.6, 1.2]], 72), L.metal('#b06a3a', { roughness: .4 }), 0, 2, -21, 90 * deg);
    });
    // foot
    k.add(loft([loopY(rrLoop(20, 20, 7, { n: 14, cy: 8 }), 5.5), loopY(rrLoop(22, 22, 8, { n: 14, cy: 8 }), 3), loopY(rrLoop(27, 26, 10, { n: 14, cy: 7 }), 1.7), loopY(rrLoop(28.4, 27.4, 10.6, { n: 14, cy: 7 }), 1.1), loopY(rrLoop(28.6, 27.6, 10.7, { n: 14, cy: 7 }), .6), loopY(rrLoop(28, 27, 10.4, { n: 14, cy: 7 }), .1)], { a: 40 }), tealS);

    /* ---- keyboard and mouse ---- */
    k.group(M(-1, 0, 23), () => P.keyboard(k, { shell: tealS, pan: frost2, key, mod, well: L.mat('#0a4f4e', { roughness: .6 }), ink: '#1d5655', inkMod: '#1d5655', corner: 2.6, lip: 1.6, ledCol: '#5cf0a8' }));
    k.group(M(29.5, 0, 23.5, 0, -8 * deg), () => P.mouse(k, { body: frost, btn: tealS, base: frost2, w: 6.6, l: 10.6, r: 2.7 }));
    k.add(L.tube([[28.8, 1.2, 18.4], [28.5, .9, 16.4], [27.2, .26, 13.6], [25.2, .22, 12.4], [23.9, .4, 14.2], [22.8, .9, 16.8], [20, 1.2, 18.6]], .2), cable);
    k.add(L.tube([[-9, 1.9, 15.5], [-9, 1.3, 14], [-9.6, .3, 11.4], [-10, .28, 5], [-8, .28, -6]], .24), cable);
  }
};
