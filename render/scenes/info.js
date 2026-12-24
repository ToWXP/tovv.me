import * as L from '../lib.js'; import * as P from '../parts.js';
const { V, M, rrLoop, loopZ, loopY, loft, plate, rr, rrHole, pathOf, rbox, box, cyl, csg, at, merge, deg, lathe, circ } = L;
const K = [
  ...P.row(0, 0, ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Ins', 'Del'].map(s => [s, 1, 1])).map(q => ({ ...q, h: .7 })),
  ...P.row(.75, 0, ['~\n`', '!\n1', '@\n2', '#\n3', '$\n4', '%\n5', '^\n6', '&\n7', '*\n8', '(\n9', ')\n0', '_\n-', '+\n=', ['Backspace', 2, 1]]),
  ...P.row(1.75, 0, [['Tab', 1.5, 1], ...'QWERTYUIOP', '{\n[', '}\n]', ['|\n\\', 1.5]]), ...P.row(2.75, 0, [['Caps', 1.75, 1], ...'ASDFGHJKL', ':\n;', '"\n\'', ['Enter', 2.25, 1]]),
  ...P.row(3.75, 0, [['Shift', 2.25, 1], ...'ZXCVBNM', '<\n,', '>\n.', '?\n/', ['Shift', 1.75, 1], ['↑', 1, 1]]), ...P.row(4.75, 0, [['Fn', 1, 1], ['Ctrl', 1.25, 1], ['Alt', 1.25, 1], ['', 5.75], ['Alt', 1.25, 1], ['Ctrl', 1.5, 1], ['←', 1, 1], ['↓', 1, 1], ['→', 1, 1]])];
export default {
  yaw: -24, el: 19, fov: 25, reflection: .25, width: 1200, 
  build(k) {
    const gra = L.abs('#4d5457', { roughness: .5 }), gra2 = L.abs('#3d4346', { roughness: .55 }), keyM = L.abs('#2d3235', { roughness: .5 }), modM = L.abs('#363d40', { roughness: .5 }), dark = L.mat('#0e1011', { roughness: .8 }), teal = L.abs('#008a88', { roughness: .32, clearcoat: .4, clearcoatRoughness: .2 }), rubber = L.mat('#1e2123', { roughness: .85 }), zinc = L.metal('#a9b1b3', { roughness: .4 }), pad = L.abs('#5a6265', { roughness: .4 });
    const label = (s, size, x, y, z, c, o = {}, rx = 0, ry = 0) => { const t = L.textDecal(s, size, c, { weight: 'normal', ...o }); k.add(t.geo, t.mat, x, y, z, rx, ry); };
    const W = 33, D = 27, H = 3.5, O = { n: 12 };
    /* ---- base: tub + deck with a teal line between them ---- */
    let tub = loft([loopY(rrLoop(W - .3, D - .3, 2.2, O), 2.1), loopY(rrLoop(W, D, 2.3, O), 2.0), loopY(rrLoop(W, D, 2.3, O), 1.3), loopY(rrLoop(W - .8, D - .8, 2.2, O), .7), loopY(rrLoop(W - 2.4, D - 2.4, 1.8, O), .35)]);
    // right hand side: optical drive, PC card slot, jacks
    const cut = [at(rbox(1.2, 1.25, 13.4, .1), W / 2 - .1, 1.42, -3.4), at(rbox(1.2, .5, 5.4, .1), W / 2 - .1, 1.55, 7.6)]; for (const c of cut) tub = csg(tub, c); k.add(tub, gra2);
    k.group(M(W / 2 - .12, 1.42, -3.4, 0, 90 * deg), () => { k.add(plate(rr(13.2, 1.1, .1), .5, .06), gra); k.add(rbox(1.7, .34, .2, .08), gra2, 4.6, -.2, .02); k.add(rbox(.3, .14, .08, .04), L.led('#4be060', 1.6), 3.2, -.2, .0); k.add(cyl(.08, .08, .05, 12), dark, 2.6, -.2, 0, 90 * deg); k.add(box(12.4, .04, .02), dark, 0, .2, .0); label('CD-ROM', .4, -4.8, -.18, .012, '#aeb8ba'); });
    k.group(M(W / 2 - .18, 1.55, 7.6, 0, 90 * deg), () => { k.add(plate(rr(5.2, .36, .08), .3, .04), gra); k.add(rbox(.5, .34, .3, .05), gra, 2.25, 0, .02); });
    k.add(loft([loopY(rrLoop(W - .15, D - .15, 2.25, O), 2.36), loopY(rrLoop(W - .1, D - .1, 2.25, O), 2.05)]), teal);
    // deck with openings
    const kp = 1.93, KW = 15 * kp, KH = 5.75 * kp, kz = -3.1, zU = z => -z; const holes = [rrHole(KW + .3, KH + .3, .3, 0, zU(kz)), rrHole(7.2, 4.9, .5, -.6, zU(5.95)), rrHole(3.52, 1.35, .3, -.6 - 1.84, zU(9.5)), rrHole(3.52, 1.35, .3, -.6 + 1.84, zU(9.5))];
    for (const s of [-1, 1]) { holes.push(rrHole(8.2, 1.8, .5, s * 8.6 - .6, zU(-10.35))); const hs = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 17; c++) hs.push(pathOf(circ(.145, (c - 8) * .44 + (r % 2 ? .11 : -.11), (r - 1.5) * .39, 10).reverse())); k.add(plate(rr(8.1, 1.7, .45), .09, .015, hs, 1), gra2, s * 8.6 - .6, H - .08, -10.35, -90 * deg); }
    k.add(plate(rr(W, D, 2.3, 0, 0, 12), 1.15, .35, holes, 5, 40), gra, 0, H, 0, -90 * deg); k.add(box(W - 3, .1, D - 3), dark, 0, 2.42, 0);
    k.group(M(0, H - .5, kz), () => P.keyfield(k, K, { p: kp, gap: .1, h: .62, inset: .16, mat: keyM, mod: modM, ink: '#dfe7e8', inkMod: '#c2cdcf', stepped: false, size: .5, r: .2, dish: .04 }));
    // track pad
    k.add(rbox(6.9, .3, 4.6, .14, 4), pad, -.6, H - .3, 5.95); for (const s of [-1, 1]) k.add(rbox(3.4, .5, 1.22, .22, 5), teal, -.6 + s * 1.84, H - .16, 9.5);
    // status strip + power
    k.add(lathe([[0, .12], [.6, .1], [.75, 0], [.75, -.2]], 40), teal, 13.9, H, -10.35); k.add(rbox(5.4, .05, .9, .02), dark, 0, H + .005, -10.4); for (const [i, c] of [['#4be060', 1], ['#4be060', 1], ['#ffae20', 1]].entries()) k.add(rbox(.55, .06, .2, .03), L.led(c[0], 2), -1.5 + i * 1.5, H + .04, -10.4);
    label('AirNote 600', .55, -12.4, H + .012, 10.7, '#aab6b8', {}, -90 * deg);
    // front latch notch, feet
    k.add(rbox(3.2, .5, .3, .12), gra, -.6, 2.75, D / 2 + .0); for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(cyl(.9, .8, .45, 28), rubber, x * (W / 2 - 3), .2, z * (D / 2 - 3));
    /* ---- lid ---- */
    const LW = 33, LH = 25.8, sw = 29.0, sh = 21.75, tilt = 20 * deg, hy = H + .25, hz = -D / 2 + 1.0;
    for (const x of [-11.2, 11.2]) { k.add(cyl(.72, .72, 4.6, 36), gra2, x, hy, hz, 0, 0, 90 * deg); for (const s of [-1, 1]) k.add(lathe([[0, .3], [.5, .28], [.7, .12], [.74, 0], [.74, -.25]], 32), teal, x + s * 2.35, hy, hz, 0, 0, -s * 90 * deg); }
    k.group(M(0, hy, hz, -tilt), () => k.group(M(0, .45 + LH / 2, .45), () => {
      const oy = .55, R = (w, h, r, z, cy = 0) => loopZ(rrLoop(w, h, r, { ...O, cy }), z);
      k.add(loft([R(sw - .5, sh - .5, .1, -.7, oy), R(sw, sh, .15, -.42, oy), R(sw + .5, sh + .5, .4, -.06, oy), R(sw + .7, sh + .7, .5, 0, oy), R(LW - 1, LH - 1, 1.6, 0), R(LW - .4, LH - .4, 1.9, -.12), R(LW - .1, LH - .1, 2.05, -.5), R(LW - .3, LH - .3, 2, -.62), R(LW - 1, LH - 1, 1.8, -.62)], { cap0: false, cap1: false, a: 28 }), gra);
      k.add(loft([R(LW - .25, LH - .25, 2, -.6), R(LW - .25, LH - .25, 2, -.82)]), teal);
      k.add(loft([R(LW - .1, LH - .1, 2.1, -.84), R(LW, LH, 2.2, -1.0), R(LW - .2, LH - .2, 2.2, -1.5), R(LW - 2, LH - 2, 2.2, -2.0), R(LW - 6, LH - 6, 2.2, -2.2)]), gra2);
      k.screen(L.glassPatch(sw + .1, sh + .1, 0, { w: sw - .35, h: (sw - .35) * .75 }, 2, 2), M(0, oy, -.5), L.mat('#060809', { roughness: .3 }));
      for (const x of [-1, 1]) for (const y of [-1, 1]) k.add(cyl(.32, .28, .12, 20), rubber, x * (LW / 2 - .95), y * (LH / 2 - .95), .04, 90 * deg);
      label('tovv', .95, 0, -LH / 2 + 1.05, .012, '#cfdcdc', { font: 'Garamond', weight: '500', stretch: .85 });
      k.add(rbox(1.6, .4, .3, .1), gra2, -.6, LH / 2 - .35, .0);
    }));
    k.add(rbox(17.4, .9, 1.0, .35), gra2, 0, hy - .2, hz - .1);
  }
};
