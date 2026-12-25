import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, oval, pane, seams, sharp } from './parts';

/**
 * Northrop HL-10 (1966): 4.2 m span, 6.5 m long. No wings at all: the body
 * does the lifting. Dropped from under a B-52 to find out whether a spaceship
 * could be flown home and landed on a runway.
 */
const POST = 6.2;
const WHITE = { c: '#e9ebea', r: 0.34, m: 0.15 }, white = 0xe9ebea, shade = 0xd3d7d8, dark = 0x2b2f33, WINDOW = 0x22303a;
const body = sections([
  oval(0, 0.06, -0.04, -0.18, -0.12), oval(0.35, 0.38, 0.22, -0.44, -0.2, 2, 2.4), oval(1.2, 0.72, 0.66, -0.6, -0.25, 2, 2.8), oval(2.4, 1.02, 0.96, -0.66, -0.3, 2, 3.4), oval(3.8, 1.38, 1.0, -0.6, -0.26, 2, 4), oval(5.2, 1.72, 0.86, -0.44, -0.14, 2.1, 4.4), oval(POST, 1.84, 0.6, -0.22, 0, 2.3, 4.4),
]);

export const HL10: Airframe = {
  key: 'hl10', insignia: 'star47', scale: 1.42, offset: V(0, 1.5, -3.7), body, post: POST, metal: [0, 0.35], girth: 2.5, modern: true, sealed: true, wings: [],
  cockpit: { z: 1.6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 6.2, y: 0.05, rudderY: 0.1, post: 6.1, twin: 1.7, cant: 0.5, thick: 0.13,
    elev: sharp([0.3, 6.15], [1.72, 6.15], [1.72, 6.6], [0.3, 6.6]),
    fin: sharp([4.2, -0.05], [5.5, 1.2], [6.05, 1.3], [6.05, -0.2]), rudder: sharp([6.12, -0.1], [6.12, 1.3], [6.5, 1.3], [6.5, -0.1]),
  },
  retract: { x: 0.95, y: -1.12, z: 4.2, r: 0.2, top: -0.4, door: white, leg: 0.05, third: { y: -1.12, z: 1.3, r: 0.16, top: -0.4 } },
  muzzles: [V(-0.4, 0, 0.3), V(0.4, 0, 0.3)],
  side: { z: 5.0, y: 0.28, r: 0.2 },
  paint: {
    seed: 10, tape: ['#e9ebea', '#e9ebea'], top: (r) => r.base(WHITE), under: (r) => r.base(WHITE),
    flank: (r) => { r.base(WHITE); seams(r, [1.3, 2.7, 4.1, 5.4], []); r.text('NASA', 3.35, 0.45, 0.42, '#1d2f55'); r.text('HL-10', 4.4, 0.05, 0.26, '#1d2f55'); },
    metal: coat('#2b2f33', 0.45), vert: (r) => { r.base(WHITE); r.rect(3, 0.86, 7, 1.12, { c: '#e0b52e', r: 0.4 }); r.text('NASA', 5.6, 0.9, 0.19, '#1d1e20'); }, horiz: (r) => r.base(WHITE),
  },
  low: { hull: [[0, dark], [0.35, white], [1.2, shade], [2.4, white], [3.8, shade], [5.2, white]], belly: 0xb5bbbd, wing: [white], under: shade, tailplane: shade, fin: white, rudder: [0xe0b52e] },
  fit: (b) => {
    b.facets([...pane(body, 0.95, 1.5, 0.05, 0.95), ...pane(body, 1.56, 2.2, 0.05, 0.95), ...pane(body, 0.38, 0.75, 1.0, 1.75)], WINDOW);
    // ---- the middle fin
    b.facets([[V(0.07, 0.75, 4.3), V(0.07, 2.35, 5.75), V(0.07, 2.35, 6.5), V(0.07, 0.6, 6.4)]], white);
    b.strut(V(0, 0.8, 4.3), V(0, 2.35, 5.75), 0.07, white); b.strut(V(0, 2.32, 5.75), V(0, 2.32, 6.5), 0.07, white);
    b.facets([[V(0.085, 1.75, 5.22), V(0.085, 2.1, 5.53), V(0.085, 2.1, 6.48), V(0.085, 1.75, 6.46)]], 0xe0b52e);
    // ---- blunt end with the X-1's four-barrelled rocket
    b.box(2.9, 0.5, 0.06, dark, 0, 0.16, POST + 0.02);
    for (const x of [-0.13, 0.13]) for (const y of [0.05, 0.31]) { b.rod(0.09, 0.3, 0x5d5a57, 'z', x, y, POST + 0.18, 0.12); b.glow(x, y, POST + 0.34, 0.08); b.flame(x, y, POST + 0.34, 2.4, 0.1); }
    b.strut(V(0, -0.12, 0.05), V(0, -0.12, -0.7), 0.014, 'steel');
  },
};
