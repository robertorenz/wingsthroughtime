import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, ring, straight, stripeArt, stripes, type Stripe } from './parts';

/**
 * Beechcraft D17S Staggerwing (1932): 9.8 m span, 8.2 m long. A biplane put
 * together back to front, with the lower wing ahead of the upper, a warm cabin
 * between them, and wheels that fold away.
 */
const POST = 7.5;
const RED = '#a62a24', red = 0xa62a24, deep = 0x93241f, cream = 0xf0e6cc, CREAM = '#f0e6cc', WINDOW = 0x25313a;
const body = sections([
  ring(0.5, 0.6), ring(1.3, 0.64, -0.01), oval(2.0, 0.62, 0.74, -0.72, 0, 2.2, 2.4), oval(2.7, 0.62, 1.0, -0.76, 0, 2.4, 2.6), oval(3.9, 0.6, 1.02, -0.72, 0.02, 2.3, 2.6), oval(5.2, 0.4, 0.78, -0.46, 0.08, 2.1, 2.3), oval(6.6, 0.18, 0.5, -0.16, 0.14), oval(POST, 0.04, 0.38, 0.04, 0.2),
]);
const LINES: Stripe[] = [
  { z0: 0.6, z1: 7.2, hi: (z) => 0.1 - Math.abs(z - 3) * 0.012, lo: (z) => -0.06 + Math.max(0, z - 3) * 0.02, color: cream },
  { z0: 0.6, z1: 6.6, hi: (z) => -0.11 + Math.max(0, z - 3) * 0.02, lo: (z) => -0.15 + Math.max(0, z - 3) * 0.022, color: 0xd5a53a },
];
const HULL: [number, number][] = [[0.5, deep], [1.3, red], [2.0, deep], [2.7, red], [3.9, deep], [5.2, red], [6.4, deep]];
const rig = { thick: 0.11, camber: 0.018, spars: [0.18, 0.66], sheet: 2048 };

export const STAGGERWING: Airframe = {
  key: 'staggerwing', insignia: 'star30', scale: 0.98, offset: V(0, 1.18, -3.2), body, post: POST, metal: [0.5, 1.45], girth: 1.55, civil: true, sealed: true,
  wings: [
    { ...straight(1.52, 3.95, 4.88, 0.5, 0.45), ...rig, ribs: ribsAt(0, 3.95, 0.34), y: -0.6, le: 1.45, rise: 0.02 },
    { ...straight(1.52, 3.95, 4.88, 0.5, 0.45), ...rig, ribs: ribsAt(0, 3.95, 0.34), y: 0.92, le: 2.35, rise: 0.018, aileron: { x0: 2.4, x1: 3.9, chord: 0.36 }, split: true },
  ],
  cockpit: { z: 3, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 7.05, y: 0.3, rudderY: 0.24,
    stab: [[0.03, 5.95, 1], [0.9, 6.1], [1.65, 6.5], [1.85, 6.85], [1.86, 7.038, 1], [0.03, 7.038, 1]],
    elev: [[0.05, 7.062, 1], [1.86, 7.062, 1], [1.7, 7.42], [1.2, 7.62], [0.5, 7.6], [0.12, 7.4, 1]],
    fin: [[6.0, 0.55, 1], [6.6, 0.95], [7.0, 1.4], [7.25, 1.52], [POST - 0.012, 1.55, 1], [POST - 0.012, 0.2, 1]],
    rudder: [[POST + 0.012, -0.02, 1], [POST + 0.012, 1.55, 1], [POST + 0.3, 1.42], [POST + 0.58, 1.0], [POST + 0.66, 0.5], [POST + 0.5, 0.1], [POST + 0.22, -0.04]],
  },
  retract: { x: 0.95, y: -1.34, z: 1.95, r: 0.32, top: -0.6, door: red, leg: 0.06, third: { y: -0.42, z: 6.7, r: 0.14, top: 0 } },
  muzzles: [V(-1.7, -0.5, 1.4), V(1.7, -0.5, 1.4)],
  prop: { radius: 1.25, z: 0.16, blades: 2 },
  paint: {
    seed: 17, tape: ['#b8433a', '#b8433a'],
    top: (r, w, side) => { r.base({ c: RED, r: 0.34 }); if (side > 0 && w.y > 0) r.text('NC17S', 2.6, -0.8, 0.75, CREAM); }, under: (r) => r.base({ c: RED, r: 0.36 }),
    flank: (r) => { r.base({ c: RED, r: 0.32 }); stripes(r, LINES); r.text('NC17S', 5.35, 0.3, 0.2, CREAM); r.line((c) => c.rect(3.35, -0.55, 0.75, 1.2), 0.016, { c: '#4b1512', a: 0.7 }); },
    metal: (r) => { r.base({ c: RED, r: 0.28 }); stripes(r, LINES); r.screws(1.4, -1, 1.4, 1); },
    vert: (r) => { r.base({ c: RED, r: 0.34 }); r.rect(5.8, 0.95, 8.4, 1.05, { c: CREAM }); r.rect(5.8, 0.86, 8.4, 0.9, { c: '#d5a53a' }); }, horiz: (r) => r.base({ c: RED, r: 0.34 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [red, deep], under: deep, tailplane: red, fin: red, rudder: [deep] },
  fit: (b) => {
    b.radial(0.46, 9, 0.52);
    b.turned([[0.5, 0.62], [0.51, 0.42], [0.56, 0.36], [0.62, 0.42], [0.65, 0.62], [0.655, 1.0], [0.645, 1.34]], red);
    b.rod(0.57, 0.02, 'inside', 'z', 0, 0, 0.72);
    b.turned([[0.02, -0.26], [0.1, -0.22], [0.15, -0.1], [0.16, 0.08]], 'alu', 0, b.props[0]);
    b.facets([...pane(body, 2.12, 2.62, 0.06, 0.92), ...pane(body, 2.72, 3.25, 0.78, 1.32), ...pane(body, 3.35, 4.0, 0.78, 1.3), ...pane(body, 4.1, 4.6, 0.86, 1.26)], WINDOW);
    for (const s of [-1, 1] as const) {
      const lo = (x: number, f: number) => b.at(0, s, x, f, true), hi = (x: number, f: number) => b.at(1, s, x, f, false);
      // ---- one broad strut a side, leaning back
      b.strut(lo(3.15, 0.42), hi(3.15, 0.36), 0.05, cream, 5.5);
      b.wire(V(s * 0.55, -0.55, 2.3), hi(3.1, 0.2)); b.wire(V(s * 0.55, -0.55, 2.4), hi(3.1, 0.6)); b.wire(V(s * 0.5, 0.9, 2.7), lo(3.1, 0.4));
      const p = b.at(1, s, 4.75, 0.4, true);
      b.blob(0.03, 0.03, 0.07, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
    }
    b.strut(V(0.22, -0.62, 1.4), V(0.24, -0.76, 1.75), 0.05, 0x4a3c32); b.flame(0.24, -0.77, 1.78, 0.35, 0.045);
  },
};
