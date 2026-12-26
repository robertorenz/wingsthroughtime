import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, jetPod, oval, pane, seams, sharp, skinPoint, stripeArt, stripes, type Stripe } from './parts';

/**
 * Sud Aviation Caravelle III (1959; the first flew in 1955): 34.3 m span, 32.01 m long.
 * The nose of a Comet, two Avons on the tail where nobody had put them before, a fin that
 * starts halfway down the back, and windows with three corners.
 */
const POST = 29.4, LE = 10.2, Y = -1.05, RISE = 0.05, SLOPE = 0.4, TIP = 17.15, POD = 2.35;
const WHITE = '#f4f5f2', BLUE = '#1f4e86', SKY = '#6ea6cf', GREY = '#c3c9cc';
const white = 0xf4f5f2, shade = 0xe2e5e3, blue = 0x1f4e86, sky = 0x6ea6cf, bare = 0xc3c9cc, WINDOW = 0x22303b;
const body = sections([
  oval(0, 0.12, -0.42, -0.68), oval(0.7, 0.7, 0.0, -1.14, -0.5), oval(1.9, 1.2, 0.7, -1.52, -0.3), oval(3.6, 1.54, 1.42, -1.64, -0.06), oval(5.4, 1.62, 1.6, -1.62, 0), oval(20.0, 1.62, 1.6, -1.6, 0), oval(24.6, 1.24, 1.56, -0.94, 0.32), oval(27.6, 0.68, 1.4, -0.12, 0.62), oval(POST, 0.24, 1.2, 0.5, 0.85),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [16.5, lead(16.5)], [TIP, lead(TIP) + 0.6]], [[0, 17.4], [5.6, 17.5], [16.5, 19.0], [TIP, 19.05]], 1.05);
const LINES: Stripe[] = [
  { z0: 1.0, z1: 28.6, hi: (z) => 0.1 + Math.max(0, z - 20) * 0.06, lo: (z) => -0.38 + Math.max(0, z - 20) * 0.075, color: blue },
  { z0: 1.5, z1: 28.2, hi: (z) => -0.46 + Math.max(0, z - 20) * 0.078, lo: (z) => -0.6 + Math.max(0, z - 20) * 0.082, color: sky },
  { z0: 4.0, z1: 26, hi: () => -0.8, lo: () => -4, color: bare },
];
const HULL: [number, number][] = [[0, white], [0.7, white], [1.9, shade], [3.6, white], [5.4, white], [9, shade], [13, white], [16.6, shade], [20, white], [24.6, shade], [27.6, white]];

export const CARAVELLE: Airframe = {
  key: 'caravelle', insignia: 'french', scale: 0.4, offset: V(0, 0.9, -6.2), body, post: POST, metal: [0, 1.2], girth: 2.9, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.11, camber: 0.009, spars: [0.2, 0.7], taut: true, split: true, cuts: [2.0, ...W.cuts], aileron: { x0: 11.0, x1: 16.0, chord: 0.6 }, sheet: 2048 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 28.7, y: 2.75, rudderY: 1.4, post: 29.45, rake: 0.36, thick: 0.24,
    stab: sharp([0.1, 26.3], [5.1, 28.0], [5.3, 28.67], [0.1, 28.67]),
    elev: sharp([0.4, 28.73], [5.3, 28.73], [5.25, 29.3], [0.6, 30.1]),
    fin: sharp([16.4, 1.5], [22.6, 2.1], [25.4, 3.2], [28.2, 6.0], [31.15, 6.0], [29.4, 1.35], [29.4, 0.9], [16.4, 0.9]),
    rudder: sharp([29.46, 1.4], [31.08, 5.7], [32.1, 5.7], [31.0, 1.4]),
  },
  retract: { x: 2.6, y: -2.65, z: 16.0, r: 0.46, top: -1.0, door: bare, leg: 0.13, third: { y: -2.7, z: 4.2, r: 0.34, top: -1.4 }, more: [{ x: 2.6, y: -2.65, z: 17.0, r: 0.46, top: -1.0 }] },
  muzzles: [V(-2, -0.9, 10), V(2, -0.9, 10)],
  paint: {
    seed: 1955, tape: [GREY, GREY],
    top: (r, w) => {
      r.base({ c: '#c9cfd2', r: 0.34, m: 0.4 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const f of [0.12, 0.72]) r.line((c) => { c.moveTo(1.9, at(1.9, f)); c.lineTo(16.2, at(16.2, f)); }, 0.055, { c: 'rgba(20,24,28,0.42)' });
      for (const x of [5.6, 10.8]) r.line((c) => { c.moveTo(x, at(x, 0.0)); c.lineTo(x, at(x, 0.72)); }, 0.09, { c: 'rgba(20,24,28,0.5)' }); // fences
    },
    under: (r) => r.base({ c: '#c3c9cc', r: 0.4, m: 0.35 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.28 }); stripes(r, LINES); seams(r, [5.6, 10.2, 14.8, 19.6, 24.2], []);
      r.text('WINGS THROUGH TIME', 11.6, 1.24, 0.52, BLUE);
      for (const z of [4.9, 20.4]) r.line((c) => c.rect(z, -0.62, 0.76, 1.6), 0.05, { c: 'rgba(20,24,28,0.5)' });
      ['#2f4f86', '#f4f5f2', '#b5292a'].forEach((c, i) => r.rect(21.9 + i * 0.26, 0.86, 22.16 + i * 0.26, 1.28, { c }));
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.28 }); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.32 });
      r.fill((c) => { c.moveTo(24.6, 2.9); c.lineTo(33, 4.0); c.lineTo(33, 5.2); c.lineTo(26.6, 4.3); }, { c: BLUE, r: 0.34 }); r.fill((c) => { c.moveTo(27, 4.6); c.lineTo(33, 5.45); c.lineTo(33, 5.75); c.lineTo(27.6, 5.0); }, { c: SKY, r: 0.34 });
    },
    horiz: (r) => r.base({ c: '#c9cfd2', r: 0.34, m: 0.4 }),
  },
  low: {
    hull: HULL, belly: bare, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES.slice(0, 2).map((l) => ({ ...l, z0: 1.9 }))),
    wing: [0xc9cfd2, 0xb9c0c4], under: bare, tailplane: 0xc9cfd2, fin: white, rudder: [blue],
  },
  fit: (b) => {
    b.facets([...pane(body, 1.95, 2.8, 0.04, 0.42), ...pane(body, 2.0, 2.85, 0.48, 0.86), ...pane(body, 2.25, 3.1, 0.93, 1.18)], WINDOW);
    b.facets(Array.from({ length: 13 }, (_, i) => { // three-cornered windows
      const z = 6.6 + i * 1.02, p = (dz: number, t: number) => skinPoint(body, z + dz, t, 0.035);
      return [p(-0.24, 1.42), p(0.24, 1.42), p(0.05, 1.12), p(-0.05, 1.12)];
    }), WINDOW);
    b.blob(0.2, 0.18, 0.9, white, 0, 2.75, 28.4);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 1.3, 0.62, 22.0), V(s * 1.9, 0.68, 22.0), 0.13, white, 10);
      jetPod(b, s * POD, 0.68, 19.4, 5.2, 0.62, white); b.rod(0.58, 0.2, 'alu', 'z', s * POD, 0.68, 19.52, 0.55);
      b.on(s);
      for (const x of [5.6, 10.8]) { const p = b.at(0, s, x, 0.3, true); b.box(0.05, 0.26, 2.2, bare, p.x, p.y + 0.05, p.z); }
      const p = b.at(0, s, 16.8, 0.2, true); b.blob(0.12, 0.09, 0.22, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
