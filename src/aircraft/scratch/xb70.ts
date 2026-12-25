import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, pane, seams, sharp } from './parts';

/**
 * North American XB-70 Valkyrie (1964): 32 m span, 56.4 m long. A white
 * bomber for three times the speed of sound: a neck like a swan's, six engines
 * in one box, and wingtips that folded down to ride its own shock wave.
 */
const POST = 50, FOLD = 9.9, FIN = 4.4, Y = -0.6;
const WHITE = { c: '#f2f3f1', r: 0.28 }, white = 0xf2f3f1, shade = 0xe0e3e2, grey = 0x9aa2a6, WINDOW = 0x232c33;
const body = sections([oval(0, 0.05, 0.1, -0.05, 0.02), oval(2, 0.5, 0.55, -0.42), oval(5, 0.95, 1.05, -0.8), oval(8, 1.2, 1.5, -1.0, 0.1), oval(12, 1.25, 1.6, -1.05, 0.15), oval(22, 1.25, 1.45, -1.05, 0.1), oval(34, 1.6, 0.95, -1.2, -0.3), oval(44, 1.5, 0.35, -1.3, -0.6), oval(POST, 0.6, -0.25, -0.9)]);
const W = cranked([[0.3, 16.6], [FOLD, 37.6], [15.7, 50.3], [16, 51.4]], [[0.3, 52.2], [FOLD, 52.2], [15.7, 53.0], [16, 52.9]], 1.2);

export const XB70: Airframe = {
  key: 'xb70', insignia: 'star47', scale: 0.32, offset: V(0, 1.45, -10.8), body, post: POST, metal: [0, 2], girth: 3.1, flex: true, modern: true, sealed: true,
  wings: [{ ...W, y: Y, bend: (x) => -0.5 * Math.max(0, x - FOLD), thick: 0.026, camber: 0.001, spars: [0.3, 0.7], taut: true, split: true, cuts: [FOLD], aileron: { x0: 5.4, x1: 9.7, chord: 2 }, top: { x: 7.2, f: 0.62, r: 1.4 }, sheet: 2048 }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 11.2, y: 1.05, rudderY: 0.2, post: 49.6, twin: FIN, rake: 0.4, thick: 0.35,
    elev: sharp([1.0, 8.4], [4.3, 11.2], [4.4, 12.3], [1.0, 12.9]),
    fin: sharp([42.6, -0.3], [48.2, 4.4], [51.4, 4.4], [49.5, -0.3]), rudder: sharp([49.7, -0.2], [51.5, 4.4], [53.3, 4.4], [53.1, -0.2]),
  },
  retract: { x: 3.4, y: -5.0, z: 35.5, r: 0.62, top: -2.4, door: white, leg: 0.2, third: { y: -5.0, z: 20, r: 0.56, top: -1.0 }, more: [{ x: 3.4, y: -5.0, z: 37, r: 0.62, top: -2.4 }] },
  muzzles: [V(-1.3, 0, 4), V(1.3, 0, 4)],
  paint: {
    seed: 70, tape: ['#f2f3f1', '#f2f3f1'],
    top: (r, w, side) => { r.base(WHITE); seams(r, [3, 5.2, FOLD], []); r.line((c) => { for (const x of [0, 5.3, 15.6]) c.lineTo(x, -(w.trail(x) - 2)); }, 0.12, { c: 'rgba(20,24,28,0.45)' }); if (side > 0) r.text('USAF', 7.2, -32.6, 1.7, '#1d2f55'); },
    under: (r) => r.base({ c: '#e6e8e7', r: 0.34 }),
    flank: (r) => { r.base(WHITE); seams(r, [9, 14, 19, 24, 30, 36], []); r.text('U.S. AIR FORCE', 15.4, 0.35, 0.95, '#1d2f55'); },
    metal: (r) => { r.base(WHITE); r.rect(-1, -2, 0.7, 2, { c: '#9aa2a6', r: 0.35, m: 0.5 }); },
    vert: (r) => { r.base(WHITE); r.text('20001', 49, 1.6, 1.0, '#1d2f55'); }, horiz: (r) => r.base(WHITE),
  },
  low: { hull: [[0, grey], [1, white], [2, shade], [5, white], [8, shade], [12, white], [17, shade], [22, white], [34, shade], [44, white]], wing: [white, shade], under: 0xd3d7d7, tailplane: white, fin: white, rudder: [shade] },
  fit: (b) => {
    b.facets([...pane(body, 4.1, 5.3, 0.08, 0.6), ...pane(body, 4.6, 5.8, 0.68, 1.1)], WINDOW);
    // ---- the great box under the wing: a wedge that splits the air, then six engines side by side
    b.fairing([oval(19.6, 0.12, -1.2, -1.9), oval(24.5, 2.6, -0.9, -3.0, -2, 5), oval(27, 4.0, -0.8, -3.3, -2, 7), oval(44, 4.3, -0.75, -3.3, -2, 7), oval(51.4, 4.2, -0.6, -2.4, -1.5, 7)], white);
    for (const s of [-1, 1]) {
      b.box(2.2, 1.7, 0.1, 'inside', s * 2.3, -2.1, 25.2);
      b.box(0.14, 1.9, 5, shade, s * 3.5, -2.0, 27.4);
      for (const x of [0.75, 2.2, 3.6]) nozzle(b, s * x, -1.45, 51.2, 1.5, 0.72, 0.62, 6.5);
    }
    b.strut(V(0, -2.0, 20), V(0, -2.0, 25.5), 0.1, shade, 1);
  },
};
