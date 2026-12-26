import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, seams, stripeArt, stripes, tapered, tipLight, type Stripe } from './parts';

/**
 * Lascurain Aura (1957): 20.8 m span, 12.22 m long. The largest aircraft designed and
 * built in Mexico, named after the turkey vulture. After two photographs the player
 * supplied: a blunt dark nose, two radials in dark drums, long wings that lean back to
 * thick dark tips, a tall curved fin with the tailplane at its foot, and bare wheels.
 */
const POST = 11.3, ENG = 2.4, Y = -0.3, RISE = 0.06, podY = Y + ENG * RISE - 0.04, podZ = 1.75;
const BARE = { c: '#c2c8ca', r: 0.3, m: 0.5 }, WHITE = '#eef0ec', INK = '#1f2428', DARK = '#262b3a';
const bare = 0xc2c8ca, dull = 0xabb3b6, white = 0xeef0ec, dark = 0x262b3a, WINDOW = 0x56707e;
const body = sections([
  oval(0, 0.14, 0.14, -0.1, 0.02), oval(0.08, 0.28, 0.24, -0.24, 0), oval(0.28, 0.44, 0.34, -0.4, -0.02), oval(0.7, 0.62, 0.45, -0.58, -0.04), oval(1.34, 0.8, 0.58, -0.76, -0.02, 2.2, 2.4), oval(1.7, 0.88, 0.92, -0.84, 0, 2.3, 2.5), oval(2.5, 0.95, 1.08, -0.91, 0.04, 2.4, 2.6), oval(4.6, 0.96, 1.08, -0.93, 0.05, 2.4, 2.6), oval(6.6, 0.88, 1.02, -0.8, 0.08, 2.4, 2.5), oval(8.4, 0.66, 0.96, -0.5, 0.18), oval(10, 0.38, 0.93, -0.1, 0.38), oval(POST, 0.17, 0.86, 0.26, 0.55),
]);
const W = tapered({ root: 2.9, tipChord: 1.75, tip: 10.4, last: 9.9, sweep: 0.2, round: 0.15 });
const LINES: Stripe[] = [
  { z0: 1.5, z1: 10.4, hi: (z) => 0.72 - Math.max(0, z - 6.5) * 0.1, lo: (z) => 0.33 - Math.max(0, z - 8) * 0.03, color: dark },
];
const HULL: [number, number][] = [[0, dark], [0.7, dark], [1.34, white], [2.5, white], [4.6, bare], [6.6, white], [8.4, bare]];

export const AURA: Airframe = {
  key: 'aura', insignia: 'mexico', scale: 0.7, offset: V(0, 1.4, -4.3), body, post: POST, metal: [0, 0.5], girth: 2.1, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, le: 2.75, rise: RISE, ribs: ribsAt(0, 9.9, 0.6), thick: 0.17, camber: 0.018, spars: [0.26, 0.7], taut: true, split: true, cuts: [ENG], aileron: { x0: 6.0, x1: 9.6, chord: 0.42 }, sheet: 2048 }],
  cockpit: { z: 2.3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 11.0, y: 0.84, rudderY: 0.9, thick: 0.12,
    stab: [[0.05, 9.55, 1], [2.6, 10.15], [3.1, 10.35], [3.3, 10.98, 1], [0.05, 10.98, 1]],
    elev: [[0.2, 11.02, 1], [3.3, 11.02, 1], [3.2, 11.5], [2.6, 11.62], [0.3, 11.6, 1]],
    fin: [[9.85, 0.86, 1], [10.45, 1.7], [10.85, 2.24], [11.1, 2.44], [POST - 0.015, 2.52, 1], [POST - 0.015, 0.7, 1]],
    rudder: [[POST + 0.015, 0.92, 1], [POST + 0.015, 2.52, 1], [POST + 0.3, 2.48], [POST + 0.62, 2.1], [POST + 0.86, 1.5], [POST + 0.93, 0.95, 1]],
  },
  muzzles: [V(-4.4, 0.1, 3.3), V(4.4, 0.1, 3.3)],
  prop: { radius: 1.12, z: podZ - 0.2, x: ENG, y: podY, blades: 2 },
  paint: {
    seed: 1957, tape: ['#c2c8ca', '#b6bdc0'],
    top: (r) => { r.base(BARE); seams(r, [1.6, 4.4, 7.0], []); }, under: (r) => r.base({ c: '#b3babd', r: 0.34, m: 0.45 }),
    flank: (r) => {
      r.base(BARE); seams(r, [2.9, 5.0, 7.2, 9.2], []); r.rect(1.4, 0.6, 14, 4, { c: WHITE, r: 0.34, m: 0 });
      r.rect(-1, -4, 1.36, 4, { c: DARK, r: 0.35, m: 0 }); stripes(r, LINES);
      r.fill((c) => { c.moveTo(1.75, 0.33); c.bezierCurveTo(1.1, 0.3, 0.68, 0.16, 0.68, 0); c.bezierCurveTo(0.68, -0.16, 1.0, -0.3, 1.75, -0.36); }, BARE);
      r.text('AURA', 5.7, 0.86, 0.17, INK); r.text('XB-ZEU', 9.3, -0.02, 0.34, INK);
      r.line((c) => c.rect(7.1, -0.62, 0.72, 1.3), 0.03, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => r.base({ c: DARK, r: 0.35 }),
    vert: (r) => { r.base({ c: '#d9dddc', r: 0.36, m: 0.2 }); r.line((c) => { c.moveTo(10.75, 1.9); c.lineTo(11.28, 1.9); }, 0.02, { c: '#8d9598' }); },
    horiz: (r) => r.base(BARE),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [bare, dull], under: dull, tailplane: bare, fin: white, rudder: [white] },
  fit: (b) => {
    b.facets([...pane(body, 1.37, 1.68, 0.04, 0.58), ...pane(body, 1.38, 1.7, 0.64, 1.0), ...pane(body, 1.8, 2.3, 0.84, 1.14), ...[0, 1, 2, 3, 4, 5].flatMap((i) => pane(body, 2.75 + i * 0.72, 3.25 + i * 0.72, 0.88, 1.14))], WINDOW);
    b.fairing([oval(POST - 0.1, 0.18, 0.86, 0.25, 0.55), oval(POST + 0.4, 0.11, 0.8, 0.42, 0.6), oval(12.05, 0.02, 0.68, 0.56)], bare);
    b.strut(V(0, -0.7, 1.0), V(0, -1.55, 0.98), 0.07, 'alu'); b.strut(V(0, -0.72, 1.7), V(0, -1.2, 1.02), 0.035, 'alu'); b.wheel(0, -1.6, 0.98, 0.34, bare);
    b.strut(V(0.2, -0.5, 0.55), V(0.2, -1.05, 0.5), 0.02, 'gun'); b.rod(0.018, 0.25, 'gun', 'z', 0.2, -1.05, 0.4); // the pitot tube under the nose
    for (const p of b.props) b.turned([[0.02, -0.3], [0.1, -0.26], [0.16, -0.12], [0.17, 0.1]], 'steel', 0, p);
    b.strut(V(0, 1.08, 2.5), V(0, 1.32, 2.52), 0.018, 'gun', 1.5);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.on(s);
      const n = (z: number, w: number, d = w) => oval(podZ + z, w, podY + w, podY - d);
      b.fairing([n(0, 0.44), n(0.06, 0.54), n(0.2, 0.61), n(0.9, 0.62), n(0.94, 0.56)], dark, x); // the drum round the engine
      b.fairing([n(0.86, 0.57), n(1.6, 0.52, 0.56), n(2.8, 0.36, 0.52), n(4.3, 0.05, 0.12)], bare, x);
      b.rod(0.42, 0.02, 'inside', 'z', x, podY, podZ - 0.01);
      for (let i = 0; i < 7; i++) { const a = (i * Math.PI * 2) / 7; b.rod(0.08, 0.06, 'cylinder', 'z', x + 0.29 * Math.cos(a), podY + 0.29 * Math.sin(a), podZ - 0.03); }
      b.strut(V(x + 0.3, podY - 0.5, podZ + 0.9), V(x + 0.34, podY - 0.62, podZ + 1.3), 0.06, 0x4a3c32); b.flame(x + 0.34, podY - 0.63, podZ + 1.36, 0.45, 0.055);
      b.on(0);
      b.strut(V(x, podY - 0.4, 4.6), V(x, -1.55, 4.7), 0.085, 'alu', 1.4); b.strut(V(x, podY - 0.4, 5.3), V(x, -1.3, 4.75), 0.04, 'alu'); b.box(0.03, 0.42, 0.5, bare, x, podY - 0.66, 5.0); b.wheel(x, -1.6, 4.7, 0.36, bare);
      const t = b.at(0, s, 10.25, 0.5, true), k = (z: number, w: number, h: number) => oval(t.z + z, w, t.y + h, t.y - h * 0.8);
      b.fairing([k(-1.25, 0.03, 0.06), k(-0.85, 0.13, 0.22), k(-0.2, 0.19, 0.3), k(0.5, 0.17, 0.28), k(1.25, 0.03, 0.05)], dark, s * 10.21); // the small tank on each tip
      tipLight(b, s, 9.7, 0.3, 1.4);
    }
  },
};
