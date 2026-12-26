import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, seams, spat, stripeArt, stripes, tapered, tipLight, type Stripe } from './parts';

/**
 * Lascurain Aura (1957): 20.8 m span, 12.22 m long. The largest aircraft designed and
 * built in Mexico, named after the turkey vulture: long wings through the middle of a
 * fat cabin for twelve, two small radials, and wheels that stayed down. No good drawing
 * of its tail survives here, so that part is a plain one of its time.
 */
const POST = 11.35, ENG = 2.75, Y = -0.05, RISE = 0.05, podY = Y + ENG * RISE, podZ = 2.2;
const BARE = { c: '#c2c8ca', r: 0.3, m: 0.5 }, WHITE = '#eef0ec', INK = '#1f2428', GREEN = 0x1f6b44, RED = 0xb22a26;
const bare = 0xc2c8ca, dull = 0xabb3b6, white = 0xeef0ec, WINDOW = 0x27353c;
const body = sections([
  oval(0, 0.1, -0.22, -0.46), oval(0.4, 0.5, 0.18, -0.76, -0.28), oval(1.3, 0.8, 0.52, -0.96, -0.16), oval(2.0, 0.92, 1.0, -1.02, -0.06, 2.2, 2.4), oval(3.0, 0.98, 1.26, -1.02, 0.04, 2.4, 2.6), oval(6.4, 0.96, 1.24, -0.94, 0.06, 2.4, 2.6), oval(8.8, 0.62, 1.04, -0.4, 0.26), oval(POST, 0.12, 0.76, 0.24, 0.5),
]);
const W = tapered({ root: 2.9, tipChord: 1.5, tip: 10.4, last: 9.3, sweep: 0.05, round: 0.42 });
const up = (z: number): number => Math.max(0, z - 7) * 0.06;
const LINES: Stripe[] = [
  { z0: 0.7, z1: 11.0, hi: (z) => 0.14 + up(z) * 0.4, lo: (z) => 0.02 + up(z) * 0.6, color: GREEN },
  { z0: 0.9, z1: 10.7, hi: (z) => -0.1 + up(z) * 0.8, lo: (z) => -0.22 + up(z), color: RED },
];
const HULL: [number, number][] = [[0, bare], [0.4, bare], [1.3, dull], [2.0, white], [3.0, bare], [6.4, dull], [8.8, bare]];

export const AURA: Airframe = {
  key: 'aura', insignia: 'mexico', scale: 0.7, offset: V(0, 1.4, -4.3), body, post: POST, metal: [0, 0.5], girth: 2.1, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, le: 2.9, rise: RISE, ribs: ribsAt(0, 9.3, 0.6), thick: 0.16, camber: 0.018, spars: [0.26, 0.7], taut: true, split: true, cuts: [ENG], aileron: { x0: 6.0, x1: 9.2, chord: 0.44 }, sheet: 2048 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 10.9, y: 0.6, rudderY: 0.6, thick: 0.12,
    stab: [[0.05, 9.4, 1], [2.4, 9.7], [3.1, 10.1], [3.2, 10.88, 1], [0.05, 10.88, 1]],
    elev: [[0.12, 10.92, 1], [3.2, 10.92, 1], [3.05, 11.4], [2.4, 11.6], [0.4, 11.66, 1]],
    fin: [[8.6, 0.98, 1], [9.6, 1.4], [10.4, 2.7], [10.9, 3.05], [POST - 0.015, 3.1, 1], [POST - 0.015, 0.4, 1]],
    rudder: [[POST + 0.015, 0.3, 1], [POST + 0.015, 3.1, 1], [POST + 0.4, 2.95], [POST + 0.75, 2.2], [POST + 0.86, 1.2], [POST + 0.7, 0.42]],
  },
  muzzles: [V(-4.4, 0.1, 3.3), V(4.4, 0.1, 3.3)],
  prop: { radius: 1.25, z: podZ - 0.14, x: ENG, y: podY, blades: 2, tip: 0xd9ae35 },
  paint: {
    seed: 1957, tape: ['#c2c8ca', '#b6bdc0'],
    top: (r, _w, side) => { r.base(BARE); seams(r, [1.6, 4.4, 7.0], []); if (side > 0) r.text('XB-ZEU', 6.6, -1.35, 1.1, INK); }, under: (r, _w, side) => { r.base({ c: '#b3babd', r: 0.34, m: 0.45 }); if (side < 0) r.text('XB-ZEU', 6.6, -1.35, 1.1, INK); },
    flank: (r) => { r.base(BARE); r.rect(0, 0.2, 14, 4, { c: WHITE, r: 0.34 }); stripes(r, LINES); seams(r, [2.9, 5.0, 7.2, 9.2], []); r.text('AURA', 8.6, 0.52, 0.36, INK); r.line((c) => c.rect(6.75, -0.7, 0.72, 1.4), 0.04, { c: 'rgba(20,24,28,0.5)' }); },
    metal: (r) => { r.base(BARE); r.rect(0, 0.2, 14, 4, { c: '#2a2f33', r: 0.7 }); },
    vert: (r) => { r.base({ c: WHITE, r: 0.34 }); ['#1f6b44', '#f6f3e8', '#b22a26'].forEach((c, i) => r.rect(8, 2.2 - i * 0.24, 13, 2.44 - i * 0.24, { c })); r.text('XB-ZEU', 10.55, 1.3, 0.28, INK); },
    horiz: (r) => r.base(BARE),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES.map((l) => ({ ...l, z0: 1.3 }))), wing: [bare, dull], under: dull, tailplane: bare, fin: white, rudder: [white] },
  fit: (b) => {
    b.facets([...pane(body, 1.42, 1.98, 0.04, 0.6), ...pane(body, 1.46, 2.04, 0.68, 1.1), ...pane(body, 2.15, 2.65, 0.8, 1.15), ...[0, 1, 2, 3, 4].flatMap((i) => pane(body, 3.2 + i * 0.68, 3.62 + i * 0.68, 0.92, 1.2))], WINDOW);
    b.strut(V(0, -0.9, 1.2), V(0, -1.75, 1.15), 0.06, 'alu'); b.wheel(0, -1.8, 1.12, 0.26, bare);
    for (const p of b.props) b.turned([[0.02, -0.24], [0.08, -0.2], [0.12, -0.08], [0.13, 0.1]], 'steel', 0, p);
    b.strut(V(0, 1.24, 4.0), V(0, 1.8, 4.1), 0.02, white, 2.2); b.wire(V(0, 1.79, 4.1), V(0, 3.05, 11.0));
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.on(s);
      const n = (z: number, w: number, d = w) => oval(z, w, podY + w, podY - d);
      b.fairing([n(podZ + 0.12, 0.42), n(podZ + 0.4, 0.5), n(podZ + 1.0, 0.5), n(podZ + 2.4, 0.42, 0.5), n(podZ + 4.0, 0.05, 0.1)], white, x);
      b.rod(0.4, 0.02, 'inside', 'z', x, podY, podZ + 0.1);
      for (let i = 0; i < 7; i++) { const a = (i * Math.PI * 2) / 7; b.rod(0.075, 0.06, 'cylinder', 'z', x + 0.28 * Math.cos(a), podY + 0.28 * Math.sin(a), podZ + 0.08); }
      b.strut(V(x + 0.4, podY - 0.3, podZ + 0.9), V(x + 0.52, podY - 0.4, podZ + 1.4), 0.06, 0x4a3c32); b.flame(x + 0.53, podY - 0.41, podZ + 1.46, 0.45, 0.055);
      b.on(0);
      b.strut(V(x, podY - 0.4, 4.6), V(x, -1.6, 4.75), 0.075, 'alu', 1.6); b.wheel(x, -1.72, 4.78, 0.34, bare); spat(b, x, -1.66, 4.78, 0.36, white);
      b.strut(V(s * 0.8, -0.7, 4.3), V(x, -1.5, 4.7), 0.045, 'alu', 2);
      tipLight(b, s, 10.1, 0.35, 1.4);
    }
  },
};
