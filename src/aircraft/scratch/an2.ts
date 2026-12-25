import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, seams, straight, stripeArt, stripes, type Stripe } from './parts';

/**
 * Antonov An-2 (1947): 18.2 m span, 12.4 m long. The biplane that outlived
 * them all: a thousand horsepower, a cabin for
 * twelve, and slats that let it hang in the air at the pace of a bicycle race.
 */
const POST = 12.0, COWL = 1.55, UP = 1.95, LOW = -0.9;
const WHITE = '#efeee8', BLUE = '#2468a0', GREY = '#b9c0c3', RED = '#b8322a';
const white = 0xefeee8, shade = 0xdcdcd5, blue = 0x2468a0, grey = 0xb9c0c3, WINDOW = 0x25323a;
const body = sections([
  { z: 0, w: 0.6, top: 0.6, mid: 0, bot: -0.62, kt: 2, kb: 2 },
  { z: 0.25, w: 0.73, top: 0.73, mid: 0, bot: -0.75, kt: 2, kb: 2 },
  { z: COWL, w: 0.76, top: 0.75, mid: 0, bot: -0.8, kt: 2.1, kb: 2.2 },
  { z: 2.3, w: 0.82, top: 0.88, mid: 0, bot: -1.05, kt: 2.6, kb: 3.2 },
  { z: 2.95, w: 0.92, top: 1.7, mid: 0.05, bot: -1.15, kt: 3.2, kb: 4 },
  { z: 4.0, w: 0.93, top: 1.82, mid: 0.08, bot: -1.18, kt: 3.2, kb: 4.2 },
  { z: 7.8, w: 0.9, top: 1.72, mid: 0.1, bot: -1.1, kt: 3, kb: 4 },
  { z: 10.0, w: 0.48, top: 1.32, mid: 0.32, bot: -0.35, kt: 2.6, kb: 3 },
  { z: POST, w: 0.08, top: 1.0, mid: 0.6, bot: 0.24, kt: 2, kb: 2.2 },
]);
const LINES: Stripe[] = [
  { z0: 0.25, z1: 11.7, hi: (z) => 0.3 - Math.max(0, z - 8) * 0.03, lo: (z) => -0.06 + Math.max(0, z - 8) * 0.02, color: blue },
];
const HULL: [number, number][] = [[0, white], [0.25, shade], [COWL, white], [2.3, shade], [2.95, white], [4.0, shade], [5.9, white], [7.8, shade], [10.0, white]];

export const AN2: Airframe = {
  key: 'an2', insignia: 'star43', scale: 0.66, offset: V(0, 1.32, -3.5), body, post: POST, metal: [0, COWL], girth: 2.6, civil: true, sealed: true,
  wings: [
    { ...straight(2.4, 8.7, 9.09, 0.2, 0.2), y: UP, le: 2.85, rise: 0.045, ribs: ribsAt(0, 8.7, 0.5), spars: [0.2, 0.62], thick: 0.12, camber: 0.022, aileron: { x0: 4.8, x1: 8.6, chord: 0.5 }, sheet: 2048 },
    { ...straight(2.0, 6.8, 7.12, 0.2, 0.2), y: LOW, le: 3.05, rise: 0.045, ribs: ribsAt(0, 6.8, 0.5), spars: [0.2, 0.62], thick: 0.12, camber: 0.022, sheet: 2048 },
  ],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 11.3, y: 0.95, rudderY: 0.8, thick: 0.13,
    stab: [[0.05, 9.9, 1], [3.2, 10.15, 1], [3.55, 10.4], [3.6, 11.27, 1], [0.05, 11.27, 1]],
    elev: [[0.15, 11.33, 1], [3.6, 11.33, 1], [3.5, 11.85], [3.1, 12.1], [0.3, 12.2, 1]],
    fin: [[9.4, 1.35, 1], [10.6, 2.3], [11.2, 3.2], [11.6, 3.5], [POST - 0.02, 3.55, 1], [POST - 0.02, 0.35, 1]],
    rudder: [[POST + 0.02, 0.2, 1], [POST + 0.02, 3.55, 1], [POST + 0.45, 3.4], [POST + 0.75, 2.8], [POST + 0.85, 1.6], [POST + 0.65, 0.5], [POST + 0.3, 0.22]],
  },
  muzzles: [V(-2.6, -0.8, 3.0), V(2.6, -0.8, 3.0)],
  prop: { radius: 1.75, z: -0.38, blades: 4, tip: 0xe0b32e },
  paint: {
    seed: 2, tape: [WHITE, GREY],
    top: (r) => { r.base({ c: WHITE, r: 0.45 }); r.rect(7.7, -4, 9.2, 2, { c: RED, r: 0.45 }); },
    under: (r) => r.base({ c: GREY, r: 0.5 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.4 });
      r.fill((c) => { c.moveTo(0, -0.62); c.lineTo(12, -0.2); c.lineTo(12, -4); c.lineTo(0, -4); }, { c: GREY, r: 0.42 });
      stripes(r, LINES);
      seams(r, [2.3, 5.6, 8.6], []);
      r.text('AN-1947', 9.35, 0.42, 0.42, BLUE);
      r.line((c) => c.rect(6.3, -0.8, 1.25, 1.55), 0.035, { c: 'rgba(20,24,28,0.6)' }); // freight door
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.4 }); r.rect(0, -4, 2, -0.62, { c: GREY, r: 0.42 }); stripes(r, LINES); seams(r, [0.3], []); for (const v of [-0.9, 0.7]) r.rect(1.2, v, 1.5, v + 0.18, { c: '#2a2c2e' }); },
    vert: (r) => { r.base({ c: WHITE, r: 0.4 }); r.rect(9, 2.0, 13, 2.45, { c: BLUE, r: 0.4 }); r.rect(9, 1.78, 13, 1.92, { c: RED, r: 0.4 }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.45 }),
  },
  low: {
    hull: HULL, belly: grey, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [white, shade, white, shade, white, shade, white, shade, 0xb8322a, 0xb8322a, 0xb8322a], under: grey, tailplane: white, fin: white, rudder: [blue],
  },
  fit: (b) => {
    b.rod(0.6, 0.03, 'inside', 'z', 0, 0, -0.01);
    for (let i = 0; i < 9; i++) { const a = (i * Math.PI * 2) / 9; b.rod(0.11, 0.06, 'cylinder', 'z', 0.4 * Math.cos(a), 0.4 * Math.sin(a), -0.04); }
    b.blob(0.22, 0.22, 0.26, 'steel', 0, 0, -0.08);
    b.box(0.5, 0.3, 0.9, shade, 0, -0.86, 1.0); // oil cooler
    b.box(0.4, 0.2, 0.02, 'inside', 0, -0.88, 0.54);
    b.facets([
      ...pane(body, 2.34, 2.9, 0.05, 0.42), ...pane(body, 2.36, 2.92, 0.48, 0.94), ...pane(body, 3.0, 3.75, 0.86, 1.16),
      ...Array.from({ length: 4 }, (_, i) => pane(body, 4.35 + i * 0.92, 4.77 + i * 0.92, 0.94, 1.2)).flat(),
    ], WINDOW);
    b.strut(V(0.62, -0.5, 1.3), V(0.98, -0.72, 2.0), 0.1, 0x4a3c32);
    b.flame(1.02, -0.74, 2.1, 0.55, 0.07);
    b.strut(V(0, 0.1, 10.9), V(0, -0.45, 11.2), 0.06, grey);
    b.wheel(0, -0.55, 11.25, 0.24, 0x7a7d80);
    for (const s of [-1, 1] as const) {
      b.blob(0.2, 0.3, 0.42, WINDOW, s * 0.86, 1.0, 3.35); // the cockpit windows bulge, so the crew can look straight down
      // ---- fixed gear
      const hub = V(s * 1.55, -2.0, 2.95);
      b.strut(V(s * 0.8, -1.0, 2.9), hub, 0.1, grey, 1.5);
      b.strut(V(s * 0.8, -1.05, 4.2), hub, 0.06, grey, 1.8);
      b.strut(V(s * 1.5, LOW + 0.1, 3.4), hub, 0.06, grey, 1.8);
      b.wheel(s * 1.72, -2.02, 2.95, 0.42, 0x7a7d80);
      b.strut(V(s * 0.3, 0.2, 10.7), V(s * 2.0, 0.9, 10.7), 0.04, grey, 2);
      // ---- one wide interplane strut a side
      const x = 5.6, lo = b.at(1, s, x, 0.42, true), up = b.at(0, s, x, 0.42, false);
      b.strut(lo, up, 0.06, white, 5);
      b.strut(V(lo.x, lo.y + 0.02, lo.z - 0.55), V(lo.x, lo.y + 0.02, lo.z + 0.6), 0.06, white, 1.5);
      b.strut(V(up.x, up.y - 0.02, up.z - 0.6), V(up.x, up.y - 0.02, up.z + 0.7), 0.06, white, 1.5);
      b.wire(V(s * 0.9, -0.8, 3.4), V(up.x, up.y, up.z - 0.4)); b.wire(V(s * 0.9, -0.8, 4.5), V(up.x, up.y, up.z + 0.4));
      b.wire(V(s * 0.9, 1.7, 3.5), V(lo.x, lo.y, lo.z - 0.3)); b.wire(V(s * 0.9, 1.7, 4.6), V(lo.x, lo.y, lo.z + 0.3));
      const p = b.at(0, s, 8.85, 0.3, true);
      b.blob(0.08, 0.08, 0.15, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
    }
  },
};
