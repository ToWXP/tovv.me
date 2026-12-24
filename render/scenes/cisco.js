import * as L from '../lib.js';
const { V, M, rrLoop, loopZ, loopY, loft, plate, rr, rrHole, pathOf, rbox, box, cyl, csg, at, merge, deg, lathe, circ } = L;
export default {
  yaw: -24, el: 13.5, fov: 25, exposure: .97, reflection: .2, width: 1200, 
  build(k) {
    const steel = L.mat('#3f5f61', { roughness: .4, clearcoat: .15, clearcoatRoughness: .4 }), face = L.mat('#4b6e70', { roughness: .42 }), blackP = L.abs('#23282a', { roughness: .45 }), inside = L.mat('#0c0e0f', { roughness: .8 }), gold = L.metal('#d8b25a', { roughness: .3 }), screw = L.metal('#b8bfc0', { roughness: .3 }), zinc = L.metal('#aeb6b7', { roughness: .4 }),
      silver = L.abs('#c3cbcb', { roughness: .42 }), silver2 = L.abs('#aab4b4', { roughness: .45 }), teal = L.abs('#008583', { roughness: .38 }), yellow = L.abs('#e8b81c', { roughness: .4 }), rubber = L.mat('#222627', { roughness: .8 });
    const G = L.led('#45e060', 2.4), A = L.led('#ffae20', 1.8), off = L.mat('#1f2f25', { roughness: .3 }), ink = '#dfe9e8';
    const label = (s, size, x, y, z = .012, c = ink, o = {}) => { const t = L.textDecal(s, size, c, { weight: 'normal', ...o }); k.add(t.geo, t.mat, x, y, z); };
    const screwAt = (x, y, z = 0, r = .34) => { k.add(lathe([[0, .1], [r * .7, .1], [r, .02], [r, 0]], 28), screw, x, y, z, 90 * deg); for (const a of [0, 90]) k.add(box(r * 1.1, .02, .07), inside, x, y, z + .1, 90 * deg, 0, 0, 0) && k.add(box(a ? .07 : r * 1.1, a ? r * 1.1 : .07, .02), inside, x, y, z + .1); };
    // RJ45 socket: tabUp = latch at the top
    const pw = 1.24, ph = .86, tw = .62, th = .24;
    const portHole = (x, y, up) => { const s = up ? 1 : -1, p = [[-pw / 2, -ph / 2], [pw / 2, -ph / 2], [pw / 2, ph / 2], [tw / 2, ph / 2], [tw / 2, ph / 2 + th], [-tw / 2, ph / 2 + th], [-tw / 2, ph / 2], [-pw / 2, ph / 2]].map(q => [x + q[0], y + q[1] * s]); return pathOf(up ? p.reverse() : p); };
    const portGuts = (x, y, up) => { const s = up ? 1 : -1; for (let i = 0; i < 8; i++) k.add(box(.055, .05, .8), gold, x - .42 + i * .12, y - s * (ph / 2 - .12), -.65, s * 18 * deg); };
    const plug = (x, y, z, up, m, pts, r = .29) => { const s = up ? 1 : -1; k.add(rbox(1.12, .74, 1.2, .08), m, x, y, z - .05); k.add(rbox(.3, .1, 1.1, .04), m, x, y + s * .42, z + .1); k.add(lathe([[.3, 1.5], [.36, 1.45], [.4, .9], [.46, .5], [.5, 0]], 24), m, x, y, z + .5, 90 * deg); for (let i = 0; i < 3; i++) k.add(lathe([[.38, 0], [.47, .04], [.47, .14], [.38, .18]], 24), m, x, y, z + .95 + i * .3, 90 * deg);
      k.add(L.tube([[x, y, z + .4], [x, y, z + 2.2], ...pts], r, 260, 14), m); };
    const chassis = (W, H, D, slots) => {
      let g = rbox(W, H, D, .12); const c = []; for (const s of [1, -1]) for (let i = 0; i < slots; i++) c.push(at(rbox(1.2, H * .56, .42, .2, 2), s * W / 2, .1, D / 2 - 4 - i * .95));
      const inner = box(W - .5, H - .5, D - .5); g = csg(g, inner); for (const q of c) g = csg(g, q); k.add(g, steel, 0, H / 2, -D / 2); k.add(box(W - 3, H - 1, D - 2), inside, 0, H / 2, -D / 2);
      for (const s of [1, -1]) for (const z of [-1.6, -D + 1.6, -D + 8]) k.add(lathe([[0, .1], [.22, .1], [.3, 0]], 20), screw, s * W / 2, H - .9, z, 0, 0, -s * 90 * deg);
      // lid seam
      k.add(rbox(W + .06, .1, D - .3, .04), steel, 0, H - .02, -D / 2 - .1);
    };
    const ears = (W, H) => { for (const s of [1, -1]) { const x = s * (W / 2 + 1.05); k.add(plate(rr(2.2, H - .1, .25), .28, .05, [rrHole(1.0, .55, .27, 0, H / 2 - .85), rrHole(1.0, .55, .27, 0, -H / 2 + .85)]), steel, x, H / 2, -.1); k.add(rbox(.25, H - .5, 4.5, .1), steel, s * (W / 2 + .1), H / 2, -2.4); } };

    /* ---------- router, 1.5U ---------- */
    const W = 43.2, RH = 7.2, D = 29, base = .8;
    k.group(M(0, base, 0), () => {
      chassis(W, RH, D, 14); ears(W, RH);
      k.group(M(0, RH / 2, .45), () => {
        const holes = [], g0 = -W / 2;
        const dots = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 15; c++) { const x = g0 + 1.7 + c * .72 + (r % 2) * .36, y = -2.15 + r * .64; dots.push(pathOf(circ(.235, x, y, 6).reverse())); }
        const slots = [[-2.3, 0], [8.6, 0]], sw = 10.2, sh = 5.4; for (const [x, y] of slots) holes.push(rrHole(sw + .14, sh + .14, .1, x, y));
        k.add(plate(rr(W, RH, .35), .5, .1, [...holes, ...dots, rrHole(5.6, 5.4, .2, 17.9, 0)]), face); k.add(box(W - .6, RH - .6, .1), inside, 0, 0, -1.8);
        label('tovv', .95, g0 + 2.6, 2.85, .012, ink, { font: 'Garamond', weight: '500', stretch: .85 }); label('R 160', .5, g0 + 5.3, 2.78);
        // interface cards
        const card = (x, fn) => k.group(M(x, 0, -.06), () => { fn(); for (const s of [1, -1]) { k.add(lathe([[0, .55], [.5, .55], [.55, .48], [.55, .08], [.62, 0]], 32), screw, s * (sw / 2 - .75), 0, 0, 90 * deg); k.add(box(.7, .09, .03), inside, s * (sw / 2 - .75), 0, .55); } });
        const db = (x, y) => { k.add(plate(rr(3.0, 1.35, .25), .25, .08, [pathOf([[-1.1, .42], [1.1, .42], [.92, -.42], [-.92, -.42]].map(p => [p[0], p[1]]))]), zinc, x, y, .2); k.add(box(2.4, 1, .05), blackP, x, y, -.02); for (let r = 0; r < 2; r++) for (let i = 0; i < 7 - r; i++) k.add(cyl(.06, .06, .15, 8), gold, x - .8 + i * .26 + r * .13, y + .17 - r * .34, .05, 90 * deg); for (const s of [1, -1]) k.add(cyl(.22, .22, .35, 6), screw, x + s * 1.75, y, .1, 90 * deg); };
        card(-2.3, () => { k.add(plate(rr(sw, sh, .1), .3, .05), zinc); db(0, 1.1); db(0, -1.1); k.add(rbox(.3, .3, .1, .06), G, 0, 2.2, 0); k.add(rbox(.3, .3, .1, .06), G, .6, 2.2, 0); label('SERIAL 0/1', .42, 0, -2.25, .02, '#22302f'); });
        card(8.6, () => { const P = [[-1.95, 1.05, 1], [-.65 + .0, 1.05, 1], [.65, 1.05, 1], [1.95, 1.05, 1]].map(([x, y, u]) => [x * 1.05, y - .9, u]); k.add(plate(rr(sw, sh, .1), .3, .05, [rrHole(5.8, 1.7, .1, 0, .2)]), zinc); k.add(plate(rr(5.7, 1.6, .08), .5, .05, P.map(p => portHole(p[0], p[1], 1))), blackP, 0, .0, .04); for (const p of P) { portGuts(p[0], p[1], 1); k.add(rbox(.34, .2, .1, .05), p[0] < 1 ? G : off, p[0], 1.55, 0); } label('FAST ETHERNET', .42, 0, 2.2, .02, '#22302f'); });
        // console, aux, power
        k.group(M(17.9, 0, -.05), () => { k.add(plate(rr(5.45, 5.25, .15), .4, .06, [portHole(-1.25, .55, 1), portHole(1.25, .55, 1), rrHole(2.0, 1.1, .1, 1.2, -1.55)]), blackP); portGuts(-1.25, .55, 1); portGuts(1.25, .55, 1); k.add(plate(rr(1.9, .36, .05), .05, .01), teal, -1.25, 1.75, .05); k.add(plate(rr(1.9, .36, .05), .05, .01), yellow, 1.25, 1.75, .05); label('CONSOLE', .3, -1.25, 1.75, .062, '#fff'); label('AUX', .3, 1.25, 1.75, .062, '#222');
          k.add(rbox(1.85, .95, .7, .1), rubber, 1.2, -1.55, -.05, 9 * deg); label('I', .5, .8, -1.5, .37); k.add(rbox(.36, .36, .1, .16), G, -1.9, -1.55, .03); k.add(rbox(.36, .36, .1, .16), A, -1.1, -1.55, .03); label('PWR  ACT', .3, -1.5, -2.15, .015); });
      });
      for (const x of [-1, 1]) for (const z of [-3, -D + 3]) k.add(cyl(1.1, 1, .9, 28), rubber, x * (W / 2 - 3), -.35, z);
    });

    /* ---------- 24 port switch, 1U ---------- */
    const SH = 5.2, sy = base + RH + .35, ports = [];
    k.group(M(0, sy, 0), () => {
      chassis(W, SH, D - 2, 13); ears(W, SH);
      k.group(M(0, SH / 2, .45), () => {
        const x0 = -9.7, px = 1.7, blocks = [0, 1, 2, 3], bw = px * 3 + .5; const bx = b => x0 + b * (bw + .55) + bw / 2;
        k.add(plate(rr(W, SH, .35), .5, .1, [...blocks.map(b => rrHole(bw + .1, 3.7, .12, bx(b), -.25)), rrHole(5.0, 3.7, .12, 17.7, -.25), rrHole(1.0, 1.0, .48, -13.2, -.9)]), face); k.add(box(W - .6, SH - .6, .1), inside, 0, 0, -1.8);
        for (const b of blocks) { const P = []; for (let c = 0; c < 3; c++) for (const u of [1, 0]) P.push([bx(b) + (c - 1) * px, u ? .57 : -1.07, u]);
          k.add(plate(rr(bw, 3.6, .1, bx(b), -.25), .5, .05, P.map(p => portHole(...p))), blackP, 0, 0, .05); P.forEach((p, i) => { portGuts(...p); ports.push([p[0], p[1] + sy + SH / 2, .45, p[2], b * 6 + i]); });
          for (let c = 0; c < 3; c++) for (const u of [0, 1]) { const n = b * 6 + c * 2 + u; k.add(rbox(.42, .2, .1, .05), [2, 7, 12, 19, 22].includes(n) ? off : n === 16 ? A : G, bx(b) + (c - 1) * px - .33 + u * .66, 2.02, .02); } }
        // uplink module
        k.add(plate(rr(4.85, 3.55, .1), .5, .06, [rrHole(3.9, 1.15, .08, 0, .85), rrHole(3.9, 1.15, .08, 0, -.75)]), zinc, 17.7, -.25, .06); for (const y of [.6, -1.0]) { k.add(rbox(3.7, .95, .3, .06), blackP, 17.7, y, -.15); k.add(rbox(1.6, .5, .1, .05), inside, 17.2, y, 0); k.add(rbox(.3, .3, .1, .05), G, 19.0, y, .01); } label('GIGABIT', .34, 17.7, 2.02);
        // left: badge, status leds, mode button
        label('tovv', 1.15, -19.2, 1.35, .012, ink, { font: 'Garamond', weight: '500', stretch: .85 }); label('Switch 24', .46, -16.0, 1.25);
        ['SYS', 'STAT', 'DUPLX', 'SPEED'].forEach((s, i) => { k.add(rbox(.4, .22, .1, .05), i === 2 ? off : G, -20.3 + i * 1.65, -.7, .02); label(s, .3, -20.3 + i * 1.65, -1.25); });
        k.add(lathe([[0, .1], [.3, .08], [.42, 0], [.42, -.4]], 30), silver, -13.2, -.9, -.05, 90 * deg); label('MODE', .3, -13.2, -1.8);
      });
      for (const x of [-1, 1]) for (const z of [-3, -D + 5]) k.add(cyl(.9, .9, .4, 28), rubber, x * (W / 2 - 3), -.17, z);
    });
    const top = sy + SH;

    /* ---------- patch cables ---------- */
    const q = i => ports.find(p => p[4] === i), rt = i => [8.6 + [-1.95, -.65, .65, 1.95][i] * 1.05, base + RH / 2 + .15, .43];
    const run = (n, m, pts) => { const p = q(n); plug(p[0], p[1], p[2] + .5, p[3], m, pts); }, f = .32;
    // into the router
    const link = (n, r, m, d) => { const p = q(n), e = rt(r); k.add(rbox(1.12, .74, 1.2, .08), m, e[0], e[1], e[2] + .45); k.add(rbox(.3, .1, 1.1, .04), m, e[0], e[1] + .42, e[2] + .6); k.add(lathe([[.3, 1.5], [.36, 1.45], [.4, .9], [.46, .5], [.5, 0]], 24), m, e[0], e[1], e[2] + 1, 90 * deg); run(n, m, [[p[0] + (e[0] - p[0]) * .15, p[1] - .5, d], [p[0] + (e[0] - p[0]) * .5, e[1] - 1.6, d + 1.3], [e[0] - (e[0] - p[0]) * .08, e[1] - .9, d], [e[0], e[1], 3.2], [e[0], e[1], 1.6]]); };
    link(11, 1, teal, 5.4); link(17, 2, yellow, 4.6);
    // down to the desk, away to the left and right
    run(1, teal, [[-9.2, 7.5, 5.2], [-10.6, 2.6, 6.6], [-13.5, f, 8.2], [-20, f, 9.4], [-26.5, f, 6.5], [-28.2, f, 0], [-26.5, f, -12]]);
    run(3, teal, [[-7.8, 7.6, 5.6], [-9.4, 2.4, 7.8], [-13.2, f, 9.9], [-20.6, f, 11.0], [-28.0, f, 7.6], [-29.8, f, 0], [-27.6, f, -12]]);
    run(5, yellow, [[-5.6, 7.4, 6.0], [-6.6, 2.4, 8.8], [-10.6, f, 11.6], [-20.0, f, 12.7], [-29, f, 9.0], [-31.4, f, 1], [-28.8, f, -12]]);
    run(21, teal, [[11.6, 8.5, 5.2], [13.8, 3.0, 6.6], [17.4, f, 7.4], [23, f, 6.0], [27.4, f, 1.5], [28.4, f, -8], [27.4, f, -22], [21, f, -33], [10, f, -36]]);

    /* ---------- 15 inch flat panel ---------- */
    k.group(M(-.5, top, -9.5), () => {
      const sw = 33.6, sh = 25.2, MW = 39, MH = 32, oy = 1.35, by = 2.5 + MH / 2;
      k.add(loft([loopY(rrLoop(12, 8, 3.9, { n: 14 }), 1.55), loopY(rrLoop(19, 13.6, 6.6, { n: 14 }), 1.3), loopY(rrLoop(20.6, 15, 7.3, { n: 14 }), .95), loopY(rrLoop(21, 15.4, 7.5, { n: 14 }), .5), loopY(rrLoop(20.7, 15.1, 7.4, { n: 14 }), .12)]), silver2, 0, 0, -.5);
      k.add(loft([loopY(rrLoop(7.5, 2.6, 1.2, { n: 8, cy: .6 }), 14), loopY(rrLoop(8, 3.0, 1.4, { n: 8, cy: .6 }), 5), loopY(rrLoop(10, 4.4, 2, { n: 8, cy: .6 }), 1.4)]), silver, 0, 0, -1.5);
      k.group(M(0, by, 0, -5 * deg), () => {
        const O = { n: 12 }, R = (w, h, r, z, cy = 0) => loopZ(rrLoop(w, h, r, { ...O, cy }), z);
        k.add(loft([R(sw - .4, sh - .4, .12, -1.2, oy), R(sw, sh, .15, -.62, oy), R(sw + .5, sh + .5, .4, -.12, oy), R(sw + .75, sh + .75, .5, 0, oy), R(MW - 1.4, MH - 1.4, 1.3, 0), R(MW - .5, MH - .5, 1.7, -.15), R(MW - .08, MH - .08, 1.9, -.6), R(MW, MH, 2, -1.1), R(MW, MH, 2, -2.3), R(MW - .3, MH - .3, 1.9, -2.45), R(MW - 1.4, MH - 1.4, 1.5, -2.45)], { cap0: false, cap1: false, a: 28 }), silver);
        k.add(loft([R(MW - .5, MH - .5, 1.9, -2.75), R(MW - .7, MH - .7, 2, -4), R(MW - 5, MH - 5, 2.5, -5.6), R(MW - 8, MH - 8, 2.5, -6)]), silver2);
        k.screen(L.glassPatch(sw + .1, sh + .1, 0, { w: sw - .5, h: (sw - .5) * .75 }, 2, 2), M(0, oy, -.72), L.mat('#060809', { roughness: .28 }));
        const y = -MH / 2 + 1.75; for (let i = 0; i < 4; i++) k.add(rbox(1.5, .5, .3, .18, 4), silver2, 6.6 + i * 1.95, y, .02); k.add(lathe([[0, .22], [.5, .2], [.62, .1], [.64, 0]], 36), silver2, 15.6, y, 0, 90 * deg); k.add(rbox(.5, .2, .1, .07), G, 17.0, y, .02);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 20; c++) k.add(cyl(.1, .1, .04, 10), inside, -4.7 + c * .46, y - .4 + r * .4, .0, 90 * deg);
        k.add(plate(rr(5, .22, .1), .1, .03), teal, -15, y - .55, .06); label('tovv', 1.1, -15.6, y + .12, .015, '#0a5f5f', { font: 'Garamond', weight: '500', stretch: .85 });
      });
    });
  }
};
