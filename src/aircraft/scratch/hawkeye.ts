import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, turboPod } from './parts';

/**
 * Grumman E-2C Hawkeye (1973; the first flew in 1960): 24.56 m span, 17.6 m long. A radar
 * with an aircraft under it: a disc seven metres across, four fins to steer past it, two
 * loud turboprops, and three people in the back who watch screens.
 */
const POST = 15.9, ENG = 3.55, Y = 0.95, TIP = 12.28, DISC = 7.95, FIN = 3.95;
const WHITE = '#e3e6e5', GREY = '#aab4b9', INK = '#22282c', BLUE = '#24507f', GOLD = '#d9ae35';
const white = 0xe3e6e5, shade = 0xd0d6d6, grey = 0xaab4b9, blue = 0x24507f, WINDOW = 0x2a3a45;
const body = sections([
  oval(0, 0.18, -0.3, -0.66, -0.48), oval(0.5, 0.6, 0.1, -1.0, -0.42), oval(1.5, 0.92, 0.62, -1.18, -0.28), oval(2.7, 1.06, 1.08, -1.24, -0.12, 2.2), oval(4.4, 1.1, 1.2, -1.24, -0.02, 2.4), oval(10.0, 1.08, 1.16, -1.14, 0, 2.4), oval(13.2, 0.74, 0.96, -0.5, 0.24, 2.2), oval(POST, 0.26, 0.74, 0.14, 0.44),
]);
const W = cranked([[0, 5.7], [ENG, 5.7], [11.9, 6.55], [TIP, 6.95]], [[0, 9.2], [ENG, 9.2], [11.9, 8.1], [TIP, 7.9]], 0.75);
const dihedral = 0.19;

export const HAWKEYE: Airframe = {
  key: 'hawkeye', insignia: 'star47', scale: 0.62, offset: V(0, 1.05, -6.4), body, post: POST, metal: [0, 1.2], girth: 2.3, flex: true, sealed: true, modern: true,
  wings: [{
    ...W, y: Y, rise: 0.012, thick: 0.13, camber: 0.012, spars: [0.22, 0.7], taut: true, split: true, cuts: [ENG, ...W.cuts, 7.5],
    aileron: { x0: 8.2, x1: 11.7, chord: 0.5 }, top: { x: 8.6, f: 0.45, r: 0.6 }, under: { x: 8.6, f: 0.45, r: 0.6 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 15.7, y: 0.62, rudderY: 1.6, post: 15.75, twin: FIN, droop: -dihedral, thick: 0.14,
    stab: sharp([0.05, 13.9], [3.95, 14.3], [3.95, 15.68], [0.05, 15.68]),
    elev: sharp([0.3, 15.72], [3.8, 15.72], [3.8, 16.4], [0.3, 16.5]),
    fin: sharp([14.2, 0.95], [14.55, 2.7], [15.0, 3.0], [15.72, 3.0], [15.72, 0.95]), keel: sharp([14.2, 0.95], [15.72, 0.95], [15.72, 0.15], [14.8, 0.2]),
    rudder: sharp([15.78, 0.15], [15.78, 3.0], [16.35, 2.95], [16.5, 1.4], [16.35, 0.2]),
  },
  side: { z: 11.0, y: 0.1, r: 0.46 },
  retract: { x: ENG, y: -1.85, z: 8.2, r: 0.45, top: 0.2, door: white, leg: 0.11, third: { y: -1.95, z: 2.2, r: 0.3, top: -0.8 } },
  muzzles: [V(-0.6, -0.9, 1.2), V(0.6, -0.9, 1.2)],
  prop: { radius: 2.05, z: 3.62, x: ENG, y: Y - 0.12, blades: 4, tip: 0xe9e4d6 },
  paint: {
    seed: 1960, tape: [WHITE, GREY],
    top: (r) => { r.base({ c: '#b9c2c6', r: 0.45 }); seams(r, [2.2, 5.0, 7.9], []); r.rect(10.9, -9, 13, 2, { c: BLUE, r: 0.4 }); }, under: (r) => r.base({ c: WHITE, r: 0.45 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.42 }); seams(r, [4.5, 6.9, 9.4, 12.2], [0.5]);
      r.fill((c) => { c.moveTo(1.0, 0.3); c.lineTo(13.0, 0.34); c.lineTo(15.6, 0.16); c.lineTo(15.6, 0.06); c.lineTo(13.0, 0.18); c.lineTo(1.0, 0.1); }, { c: BLUE, r: 0.4 });
      r.fill((c) => { c.moveTo(1.0, 0.06); c.lineTo(13.0, 0.13); c.lineTo(13.0, 0.05); c.lineTo(1.0, -0.02); }, { c: GOLD, r: 0.4 });
      r.text('NAVY', 7.4, -0.62, 0.6, INK); r.text('600', 2.75, -0.5, 0.46, INK);
      r.line((c) => c.rect(4.75, -0.92, 0.75, 1.5), 0.045, { c: 'rgba(20,24,28,0.55)' });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.42 }); r.rect(-1, -3, 0.55, 3, { c: INK, r: 0.5 }); r.rect(0.9, 0.1, 2, 0.3, { c: BLUE, r: 0.4 }); },
    vert: (r) => { r.base({ c: WHITE, r: 0.42 }); r.rect(13, 2.5, 17, 3.2, { c: BLUE, r: 0.4 }); r.rect(13, 2.32, 17, 2.5, { c: GOLD, r: 0.4 }); r.text('AB', 14.6, 1.75, 0.6, INK); }, horiz: (r) => r.base({ c: '#c9d0d2', r: 0.45 }),
  },
  low: {
    hull: [[0, 0x26292b], [0.55, white], [1.5, shade], [2.7, white], [4.4, shade], [7.0, white], [10.0, shade], [13.2, white]], belly: white,
    art: [{ z: [4.4, 7.0], pts: [[4.42, 0.32], [6.98, 0.32], [6.98, 0.1], [4.42, 0.1]], color: blue }, { z: [7.0, 10.0], pts: [[7.02, 0.32], [9.98, 0.32], [9.98, 0.14], [7.02, 0.1]], color: blue }],
    wing: [0xb9c2c6, 0xa9b3b8], under: white, tailplane: shade, fin: white, rudder: [blue],
  },
  fit: (b) => {
    for (const p of b.props) b.turned([[0.01, -0.62], [0.13, -0.48], [0.25, -0.22], [0.31, 0.04], [0.32, 0.18]], white, 0, p);
    b.facets([...pane(body, 1.62, 2.5, 0.04, 0.44), ...pane(body, 1.68, 2.58, 0.5, 0.92), ...pane(body, 1.9, 2.8, 0.98, 1.3)], WINDOW);
    for (const s of [-1, 1]) for (const z of [8.4, 9.7]) b.blob(0.05, 0.17, 0.17, WINDOW, s * 1.09, 0.42, z);
    b.fairing([oval(2.7, 0.2, 1.16, 0.9), oval(3.6, 0.46, 1.44, 0.9, 1.1), oval(5.4, 0.42, 1.4, 0.9, 1.1), oval(6.4, 0.2, 1.24, 1.0)], white); // cooling air for all the electronics
    // The disc and its legs.
    const y = 2.72;
    b.rod(3.66, 0.1, grey, 'y', 0, y, DISC); b.blob(3.62, 0.38, 3.62, white, 0, y, DISC); b.rod(0.95, 0.62, blue, 'y', 0, y + 0.06, DISC); b.blob(0.94, 0.42, 0.94, white, 0, y + 0.06, DISC);
    b.box(7.1, 0.12, 0.12, grey, 0, y, DISC);
    b.fairing([oval(6.6, 0.1, 1.5, 0.9), oval(7.6, 0.26, y - 0.2, 0.9, 1.6, 3), oval(8.6, 0.24, y - 0.2, 0.9, 1.6, 3), oval(9.8, 0.06, 1.7, 0.9)], white);
    for (const s of [-1, 1]) for (const z of [7.2, 9.0]) b.strut(V(s * 0.95, 1.0, z), V(s * 0.55, y - 0.25, DISC + (z - 8.1) * 0.5), 0.06, white, 2.4);
    b.strut(V(0, -0.3, 13.6), V(0, 0.0, 15.7), 0.05, 'steel'); // hook
    for (const s of [-1, 1] as const) {
      const inner = 1.75, base = 0.62 + inner * dihedral; // the inner pair of fins, one of them with no rudder
      b.fairing([oval(14.05, 0.03, base + 0.3, base), oval(14.35, 0.07, base + 1.75, base - 0.05), oval(14.8, 0.08, base + 2.0, base - 0.05), oval(15.8, 0.07, base + 2.0, base - 0.05), oval(16.35, 0.02, base + 1.9, base + 0.05)], white, s * inner);
      b.on(s);
      turboPod(b, s * ENG, Y - 0.12, 3.75, 1.5, white);
      b.fairing([oval(4.3, 0.3, Y - 0.4, Y - 1.0), oval(5.6, 0.52, Y - 0.2, Y - 1.05), oval(8.8, 0.5, Y - 0.1, Y - 0.95), oval(10.8, 0.08, Y, Y - 0.3)], white, s * ENG);
      const p = b.at(0, s, 12.0, 0.2, true); b.blob(0.09, 0.07, 0.18, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
