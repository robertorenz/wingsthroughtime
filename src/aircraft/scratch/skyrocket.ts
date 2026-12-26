import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, ring, seams, sharp } from './parts';

/**
 * Douglas D-558-2 Skyrocket (1948): 7.6 m span, 12.8 m long. A white needle
 * with swept wings and the X-1's four-barrelled rocket. In November 1953
 * Scott Crossfield took it to Mach 2, before anybody else.
 */
const POST = 11.9;
const WHITE = { c: '#eceeed', r: 0.22, m: 0.1 }, white = 0xeceeed, shade = 0xd6dadb, INK = '#1b1c1f', YELLOW = '#e6b422', WINDOW = 0x222d35;
const body = sections([
  ring(0, 0.02), ring(0.9, 0.24), ring(2.2, 0.5), ring(3.6, 0.68), ring(5.2, 0.76), ring(7.4, 0.76), ring(9.4, 0.64), ring(11, 0.46, 0.04), ring(POST, 0.36, 0.05),
]);
const W = cranked([[0.5, 5.0], [3.6, 7.25], [3.81, 7.5]], [[0.5, 7.75], [3.6, 8.9], [3.81, 8.85]], 0.42);

export const SKYROCKET: Airframe = {
  key: 'skyrocket', insignia: 'star47', scale: 1.05, offset: V(0, 1.2, -6.4), body, post: POST, metal: [0, 1.4], girth: 1.25, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: 0.05, rise: -0.03, thick: 0.075, camber: 0.003, spars: [0.22, 0.72], taut: true, split: true, aileron: { x0: 2.0, x1: 3.5, chord: 0.32 }, top: { x: 2.4, f: 0.5, r: 0.36 }, under: { x: 2.4, f: 0.5, r: 0.36 }, sheet: 2048,
  }],
  cockpit: { z: 3.2, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 11.95, y: 1.35, rudderY: 1.1, post: 11.8, thick: 0.11,
    stab: sharp([0.05, 10.55], [1.75, 12.0], [1.8, 12.5], [0.05, 11.93]),
    elev: sharp([0.1, 11.98], [1.8, 12.54], [1.78, 12.8], [0.1, 12.4]),
    fin: sharp([8.9, 0.5], [9.9, 0.95], [11.7, 2.95], [12.45, 2.95], [11.788, 0.3]),
    rudder: sharp([11.82, 0.45], [12.48, 2.95], [12.95, 2.95], [12.5, 0.5]),
  },
  retract: { x: 0.95, y: -1.35, z: 7.2, r: 0.3, top: -0.5, door: shade, third: { y: -1.4, z: 2.6, r: 0.22, top: -0.4 } },
  muzzles: [V(-0.45, 0, 1.4), V(0.45, 0, 1.4)],
  side: { z: 9.1, y: 0.0, r: 0.34 },
  paint: {
    seed: 558, tape: ['#eceeed', '#eceeed'],
    top: (r) => r.base(WHITE), under: (r) => r.base(WHITE),
    flank: (r) => { r.base(WHITE); seams(r, [2.1, 4.5, 6.0, 8.0, 10.1, 11.2], []); r.text('SKYROCKET', 4.05, 0.0, 0.3, INK); r.text('NACA', 10.5, -0.05, 0.24, INK); for (let i = 0; i < 20; i++) r.stain(7 + i * 0.06, 0.8 - (i % 5) * 0.16, 0.05, -0.7, 0.07, '215,228,236', 0.2); },
    metal: (r) => { r.base(WHITE); seams(r, [0.8, 1.35], []); },
    vert: (r) => { r.base(WHITE); r.rect(8, 1.75, 14, 2.2, { c: YELLOW, r: 0.35 }); r.text('NACA', 11.55, 1.84, 0.3, INK); r.text('144', 11.4, 0.85, 0.36, INK); }, horiz: (r) => r.base(WHITE),
  },
  low: {
    hull: [[0, shade], [0.9, white], [2.2, shade], [3.6, white], [5.2, shade], [7.4, white], [9.4, shade], [10.6, white]], wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [0xe6b422],
  },
  fit: (b) => {
    b.rod(0.014, 1.3, 'steel', 'z', 0, 0, -0.6);
    const hood = sections([oval(2.3, 0.05, 0.54, 0.4), oval(2.95, 0.32, 0.98, 0.4, 0.55, 2.2, 2), oval(3.7, 0.34, 1.04, 0.4, 0.58, 2.2, 2), oval(6.4, 0.08, 0.8, 0.5)]);
    b.fairing([oval(2.3, 0.05, 0.54, 0.4), oval(2.95, 0.32, 0.98, 0.4, 0.55, 2.2, 2), oval(3.7, 0.34, 1.04, 0.4, 0.58, 2.2, 2), oval(6.4, 0.08, 0.8, 0.5)], white);
    b.facets([...pane(hood, 2.5, 2.92, 0.06, 1.0), ...pane(hood, 3.0, 3.55, 0.62, 1.2)], WINDOW);
    b.rod(0.33, 0.05, 'gun', 'z', 0, 0.05, POST + 0.01);
    for (const [x, y] of [[-0.14, 0.19], [0.14, 0.19], [-0.14, -0.09], [0.14, -0.09]]) {
      b.rod(0.08, 0.34, 0x5d5a57, 'z', x, y, POST + 0.16, 0.11); b.rod(0.095, 0.02, 'inside', 'z', x, y, POST + 0.335);
      b.glow(x, y, POST + 0.35, 0.075); b.flame(x, y, POST + 0.35, 2.7, 0.1);
    }
    for (const s of [-1, 1] as const) { b.on(s); for (const x of [1.3, 2.6]) { const p = b.at(0, s, x, 0.45, true); b.box(0.02, 0.1, 1.5, white, p.x, p.y + 0.02, p.z); } b.on(0); } // wing fences
  },
};
