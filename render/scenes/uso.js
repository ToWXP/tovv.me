import * as L from '../lib.js'; import * as P from '../parts.js';
const { V, M, rrLoop, loopZ, loft, plate, rr, rrHole, rbox, box, cyl, csg, at, merge, deg, lathe, circ } = L;
export default {
  yaw: -24, el: 13.5, fov: 25, exposure: .94, reflection: .2, width: 1200,
  build(k) {
    const putty = L.abs('#d8cfb8'), putty2 = L.abs('#cec4ab'), metalP = L.mat('#d2c9b2', { roughness: .42 }), dark = L.mat('#1b1a18', { roughness: .7 }), grey = L.abs('#a9a18c'), key = L.abs('#e3dcc9', { roughness: .55 }), mod = L.abs('#b9b09a', { roughness: .55 }), cable = L.abs('#cbbf9f'), teal = L.abs('#0b7d7d', { roughness: .35 }), foot = L.mat('#3a3833', { roughness: .8 });

    /* ----- 19 inch CRT ----- */
    k.group(M(12.5, 0, 0), () => {
      const W = 45, H = 40.5, sw = 36.4, sh = 27.3, oy = 2.6, cy = 5 + H / 2, O = { n: 12, s: 8 }, f = (x, y) => -.75 * ((x / 22.5) ** 2 + (y / 20) ** 2);
      k.group(M(0, cy, 0, -2.5 * deg), () => {
        const op = { ...O, cy: oy }, ring = (w, h, r, z, o = O, b = 0) => loopZ(rrLoop(w, h, r, { ...o, bulge: b }), (x, y) => z + f(x, y));
        let bez = loft([ring(sw - .6, sh - .6, 1.0, -3.4, op), ring(sw, sh, 1.2, -2.2, op, .12), ring(sw + 3.0, sh + 3.0, 1.9, -.35, op, .15), ring(sw + 3.3, sh + 3.3, 2, -.12, op, .15), ring(sw + 3.7, sh + 3.7, 2.1, 0, op, .15),
          ring(W - 2.2, H - 2.2, 2.3, 0), ring(W - 1.1, H - 1.1, 2.6, -.12, O, .1), ring(W - .35, H - .35, 2.8, -.55, O, .1), ring(W, H, 2.9, -1.3, O, .1), ring(W, H, 2.9, -5.4, O, .1), ring(W - .25, H - .25, 2.8, -5.6, O, .1), ring(W - 2, H - 2, 2.2, -5.6)], { cap0: false, cap1: false, a: 28 });
        k.add(bez, putty);
        k.screen(L.glassPatch(sw + .8, sh + .8, 1.0, { w: sw - .9, h: (sw - .9) * .75 }, 64, 48), M(0, oy, -1.95), L.glass());
        // rear housing, hollow, with real slots
        const secs = [[-5.9, 44.2, 39.7, 0], [-13, 44, 39.5, 0], [-15.2, 43, 38.6, 0], [-17, 41, 37, -.2], [-33, 31.5, 28.5, -1.6], [-40, 29.5, 26.5, -2.2], [-41.2, 28.6, 25.6, -2.2], [-41.7, 26.5, 23.6, -2.2]];
        const ho = (i) => loft(secs.map(([z, w, h, c], n) => loopZ(rrLoop(w - i * 2, h - i * 2, Math.max(1, 2.8 - i), { n: 8, cy: c }), z + (n === 0 ? -i : n > 5 ? i : 0))), { a: 28 });
        let shell = csg(ho(0), ho(.35)); const cut = [];
        const ang = Math.atan2((41 - 31.5) / 2, 16), slots = 13; for (let i = 0; i < slots; i++) { const t = .09 + i / (slots - 1) * .8, z = -17 - 16 * t, x = 20.5 - 4.75 * t; for (const s of [1, -1]) cut.push(at(rbox(3, 7.2 - t * 1.4, .5, .2, 2), s * x, 7.6 - t * 1.8, z, 0, s * ang), at(rbox(3, 7.2 - t * 1.4, .5, .2, 2), s * x, -2 - t * .6, z, 0, s * ang)); }
        for (let i = 0; i < 12; i++) { const t = .1 + i / 11 * .78, z = -17 - 16 * t, y = 18.3 - t * 5.65; for (const s of [-1, 1]) cut.push(at(rbox(10.5 - t * 2, 3, .5, .2, 2), s * (7 - t * .8), y, z)); }
        for (const c of cut) shell = csg(shell, c);
        k.add(shell, putty2); k.add(rbox(24, 20, 26, 2), dark, 0, -1, -22);
        // chin: power, osd buttons, badge
        const cyy = -H / 2 + 2.75, z = (x) => f(x, cyy);
        k.add(plate(rr(11.2, 1.5, .7), .2, .07), putty2, 10.8, cyy, z(11) + .1);
        for (let i = 0; i < 4; i++) k.add(rbox(1.35, .62, .4, .2, 4), putty, 7.0 + i * 1.75, cyy, z(8) + .12);
        k.add(lathe([[0, .32], [.5, .3], [.62, .22], [.66, 0]], 40), putty, 15.1, cyy, z(15) + .06, 90 * deg); k.add(rbox(.5, .2, .1, .08), L.led('#4bdc4f', 2.6), 13.9, cyy, z(14) + .2);
        const b = L.textDecal('tovv', 1.25, '#0a5f5f', { font: 'Garamond', weight: '500', stretch: .85 }); k.add(L.drape(b, -17.4, cyy + .05, f), b.mat);
        const b2 = L.textDecal('SyncView 19', .62, '#7c745f', { font: 'Arial', weight: 'normal', spacing: .02 }); k.add(L.drape(b2, -12.4, cyy - .02, f), b2.mat);
      });
      // swivel foot
      k.add(lathe([[0, 6.6], [8, 6.6], [9.5, 5.4], [9.7, 4.0], [10, 3.4], [15.2, 2.6], [15.9, 2.1], [16.1, 1.2], [15.8, .35], [15, .1], [0, .1]], 96), putty2, 0, 0, -16);
    });

    /* ----- mid tower ----- */
    k.group(M(-23.5, 0, 3.5), () => {
      const W = 19, H = 41, y0 = .9;
      k.add(rbox(W - .7, H - .5, 38, .25), metalP, 0, y0 + H / 2, -3.7 - 19);
      for (const s of [-1, 1]) k.add(rbox(.3, H - 2.2, 36.4, .1), metalP, s * (W / 2 - .3), y0 + H / 2, -3.9 - 18.4);
      k.add(rbox(W - 2, .25, 36, .1), metalP, 0, y0 + H - .22, -3.9 - 18.4);
      k.group(M(0, y0 + H / 2, 0), () => {
        const bow = at(new L.THREE.CylinderGeometry(46, 46, H + 4, 220).toNonIndexed(), 0, 0, -46);
        let g = csg(plate(rr(W, H, 1.5, 0, 0, 10), 3.6, .75, [], 6), bow, L.INTERSECTION);
        const cuts = [], top = H / 2 - 1.5; const bays = [0, 1, 2].map(i => top - 2.2 - i * 4.55), b35 = [top - 15.4, top - 18.25];
        for (const y of bays) cuts.push(at(rbox(15, 4.36, 3, .16), 0, y, 0)); for (const y of b35) cuts.push(at(rbox(10.4, 2.7, 3, .16), -2.3, y, 0));
        cuts.push(at(cyl(1.55, 1.55, 3), 6.0, b35[0] - 1.3, 0, 90 * deg));
        for (let i = 0; i < 9; i++) { const y = -H / 2 + 3.1 + i * 1.12, w = 13.4 - Math.abs(i - 4) ** 2 * .16; cuts.push(at(rbox(w, .52, 9, .22, 3), 0, y, 0)); }
        for (const c of cuts) g = csg(g, c); k.add(g, putty); k.add(box(W - 3, H - 3, .1), dark, 0, 0, -3.65);
        const m = { face: putty2, dark };
        k.group(M(0, bays[0], -.42), () => P.cdrom(k, m)); k.group(M(0, bays[1], -.42), () => P.blank(k, { face: putty2, w: 14.75, h: 4.12 })); k.group(M(0, bays[2], -.42), () => P.blank(k, { face: putty2, w: 14.75, h: 4.12 }));
        k.group(M(-2.3, b35[0], -.35), () => P.floppy(k, m)); k.group(M(-2.3, b35[1], -.35), () => P.blank(k, { face: putty2, w: 10.15, h: 2.48 }));
        k.group(M(6, b35[0] - 1.3, -.36, 0, 7.5 * deg), () => { k.add(lathe([[0, .14], [1.0, .22], [1.25, .18], [1.36, 0], [1.36, -1]], 60), putty2, 0, 0, 0, 90 * deg); k.add(lathe([[1.42, -.6], [1.46, .1], [1.56, .16], [1.72, .14], [1.82, 0], [1.82, -.4]], 60), teal, 0, 0, 0, 90 * deg); });
        for (const [i, c, e] of [[0, '#4bdc4f', 2.6], [1, '#ffa51e', 1.4]]) k.add(rbox(.8, .26, .3, .1), L.led(c, e), 5.45 + i * 1.15, b35[1] - 1.6, -.2);
        k.add(plate(rr(4.6, 1.5, .3), .16, .06), L.metal('#c9c6bd', { roughness: .38 }), 0, -H / 2 + 14.1, .1); const b = L.textDecal('tovv', 1.05, '#0a5f5f', { font: 'Garamond', weight: '500', stretch: .85 }); k.add(b.geo, b.mat, 0, -H / 2 + 14.16, .115);
      });
      for (const x of [-1, 1]) for (const z of [-5, -36]) k.add(cyl(1.3, 1.15, 1, 32), foot, x * 6.5, .5, z);
    });

    /* ----- keyboard, mouse, cables ----- */
    k.group(M(5, 0, 22.5), () => P.keyboard(k, { shell: putty, pan: putty2, key, mod, well: L.mat('#6e6756', { roughness: .8 }), ink: '#2c2a26', inkMod: '#2c2a26' }));
    k.group(M(34, 0, 23, 0, -6 * deg), () => { P.mouse(k, { body: putty, btn: key, base: grey }); });
    k.add(L.tube([[33.4, 1.2, 17.6], [33.0, .9, 15.6], [32, .25, 12], [32.6, .22, 7], [32, .22, 1], [28, .22, -5], [18, .22, -12]], .2), cable);
    k.add(L.tube([[-8, 1.9, 14.1], [-8, 1.2, 12.3], [-8.6, .3, 9.5], [-11, .28, 4], [-12, .28, -4], [-12, .28, -20]], .24), cable);
  }
};
