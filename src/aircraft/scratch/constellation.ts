import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { pane, radialPod, seams, stripeArt, stripes, tapered, type Stripe } from './parts';
import { ribsAt } from './kit';

/**
 * Lockheed L-1049G Super Constellation (1954): 38.5 m span over its tip tanks,
 * 35.4 m long. A body that curves like a dolphin from its drooping nose to its
 * lifted tail, four Duplex-Cyclones, and three fins so that it fits a hangar.
 */
const POST = 33.6, LE = 12.4, Y = -0.55, RISE = 0.125, INNER = 4.9, OUTER = 9.9, FIN = 6.35, TIP = 18.75;
const WHITE = '#e9ebe9', BARE = { c: '#bcc2c5', r: 0.34, m: 0.6 }, RED = '#a8241d';
const white = 0xe9ebe9, bare = 0xc2c8cb, shade = 0xb0b7bb, red = 0xa8241d, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.06, top: -0.2, mid: -0.28, bot: -0.36, kt: 2, kb: 2 },
  { z: 0.7, w: 0.74, top: 0.42, mid: -0.24, bot: -0.92, kt: 2, kb: 2 },
  { z: 2.2, w: 1.3, top: 1.18, mid: -0.1, bot: -1.4, kt: 2, kb: 2 },
  { z: 4.2, w: 1.66, top: 1.88, mid: 0.12, bot: -1.6, kt: 2, kb: 2 },
  { z: 8.0, w: 1.77, top: 2.22, mid: 0.42, bot: -1.4, kt: 2, kb: 2 },
  { z: 14.0, w: 1.77, top: 2.36, mid: 0.58, bot: -1.2, kt: 2, kb: 2 },
  { z: 20.0, w: 1.77, top: 2.4, mid: 0.64, bot: -1.1, kt: 2, kb: 2 },
  { z: 25.0, w: 1.5, top: 2.38, mid: 0.9, bot: -0.55, kt: 2, kb: 2 },
  { z: 29.5, w: 0.94, top: 2.28, mid: 1.36, bot: 0.45, kt: 2, kb: 2 },
  { z: POST, w: 0.28, top: 2.08, mid: 1.8, bot: 1.52, kt: 2, kb: 2 },
]);
const W = tapered({ root: 5.7, tipChord: 1.95, tip: TIP, last: 17.6, sweep: 0.075, round: 0.3 });
const noseOf = (x: number): number => LE + W.lead(x) - 2.5, wingY = (x: number): number => Y + RISE * x;
const LINES: Stripe[] = [
  { z0: 0.9, z1: 32.5, hi: (z) => 0.78 - Math.max(0, z - 22) * 0.03 + Math.min(0, z - 5) * 0.1, lo: (z) => 0.16 - Math.max(0, z - 22) * 0.006 + Math.min(0, z - 5) * 0.03, color: red },
  { z0: 2.0, z1: 32.0, hi: () => 0.04, lo: () => -0.08, color: red },
];
const HULL: [number, number][] = [[0, 0x2b2e31], [0.95, white], [2.2, white], [4.2, white], [8, 0xdfe2e0], [14, white], [20, 0xdfe2e0], [25, white], [29.5, 0xdfe2e0]];

export const CONSTELLATION: Airframe = {
  key: 'constellation', insignia: 'star43', scale: 0.4, offset: V(0, 1.35, -6.6), body, post: POST, metal: [0, 1.4], girth: 3.0, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.24, 0.7], ribs: ribsAt(0, 17.6, 1.2), taut: true, split: true,
    aileron: { x0: 11.6, x1: 17.4, chord: 0.7 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 32.6, y: 2.05, rudderY: 2.0, post: 33.1, twin: FIN, thick: 0.22,
    stab: [[0.05, 29.7, 1], [4.0, 30.4], [6.6, 31.0], [7.4, 31.5], [7.5, 32.56, 1], [0.05, 32.56, 1]],
    elev: [[0.3, 32.64, 1], [7.5, 32.64, 1], [7.2, 33.3], [5.5, 33.7], [0.5, 34.1, 1]],
    fin: [[31.0, 2.05], [31.4, 3.3], [32.1, 4.25], [32.7, 4.5], [33.06, 4.5, 1], [33.06, 0.45, 1], [32.4, 0.5], [31.6, 0.95]],
    rudder: [[33.14, 0.45, 1], [33.14, 4.5, 1], [33.7, 4.3], [34.15, 3.5], [34.25, 2.3], [34.05, 1.2], [33.6, 0.55]],
  },
  retract: { x: INNER, y: -3.35, z: 15.0, r: 0.62, top: -0.4, door: bare, leg: 0.16, third: { y: -3.35, z: 3.6, r: 0.42, top: -1.0 } },
  muzzles: [V(-6, -0.1, LE), V(6, -0.1, LE)],
  prop: { radius: 2.15, z: noseOf(INNER) - 0.42, x: INNER, y: wingY(INNER) + 0.1, outer: { x: OUTER, y: wingY(OUTER) + 0.1, z: noseOf(OUTER) - 0.42 }, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 1049, tape: ['#bcc2c5', '#bcc2c5'],
    top: (r, w, side) => {
      r.base(BARE);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (let x = 2; x < 18; x += 1) c.lineTo(x, at(x, 0.015)); }, 0.3, { c: '#33363a', r: 0.8, m: 0 });
      if (side > 0) r.text('N1049G', 14.3, -3.35, 1.1, '#24282b');
    },
    under: (r, _w, side) => { r.base(BARE); if (side < 0) r.text('N1049G', 14.3, -3.35, 1.1, '#24282b'); },
    flank: (r) => {
      r.base(BARE);
      r.rect(0, 0.1, 40, 5, { c: WHITE, r: 0.3, m: 0 });
      stripes(r, LINES);
      seams(r, [7, 12, 17, 22, 27, 31], [-0.9, 1.6]);
      r.text('SUPER CONSTELLATION', 13.4, 1.08, 0.82, '#a8241d');
      for (const z of [6.6, 21.6]) r.line((c) => c.rect(z, -0.7, 0.85, 1.75), 0.05, { c: 'rgba(20,24,28,0.6)' });
    },
    metal: (r) => { r.base({ c: '#2b2e31', r: 0.5 }); r.rect(0.95, -3, 3, 3, BARE); r.rect(0.95, 0.1, 3, 4, { c: WHITE, r: 0.3, m: 0 }); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.33 });
      for (const v of [3.7, 2.95]) r.rect(29, v, 36, v + 0.45, { c: RED, r: 0.33 });
    },
    horiz: (r) => { r.base(BARE); seams(r, [3.4], []); },
  },
  low: {
    hull: HULL, belly: bare, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [bare, 0xb7bdc1], under: shade, tailplane: bare, fin: white, rudder: [red],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.55, 3.3, 0.04, 0.4), ...pane(body, 2.65, 3.4, 0.46, 0.82), ...pane(body, 2.9, 3.7, 0.9, 1.16),
      ...Array.from({ length: 16 }, (_, i) => pane(body, 7.9 + i * 1.02, 8.36 + i * 1.02, 1.16, 1.43, 2)).flat(),
      ...Array.from({ length: 3 }, (_, i) => pane(body, 25 + i * 1.0, 25.42 + i * 1.0, 1.18, 1.45, 2)).flat(),
    ], WINDOW);
    // ---- the middle one of the three fins
    const half = 0.11, side = (pts: [number, number][]) => pts.map(([z, y]) => V(half, y, z));
    const fin: [number, number][] = [[29.4, 2.1], [30.5, 3.3], [31.5, 4.2], [32.3, 4.5], [33.3, 4.4], [34.0, 3.4], [34.1, 2.1], [33.6, 1.8]];
    b.facets([side(fin)], white);
    fin.slice(0, 6).forEach(([z, y], i) => b.strut(V(0, y, z), V(0, fin[i + 1][1], fin[i + 1][0]), half, white));
    for (const y of [3.7, 2.95]) { const cut = y > 3.5 ? [31.05, 33.7] : [30.3, 34.0]; b.facets([[[cut[0], y], [cut[1], y], [cut[1] - 0.15, y + 0.45], [cut[0] + 0.35, y + 0.45]].map(([z, h]) => V(half + 0.015, h, z))], red); }
    b.blob(0.3, 0.3, 0.7, bare, 0, 1.82, 33.9);
    b.fairing([ // where the wing meets the belly
      { z: 11.2, w: 0.6, top: -0.6, mid: -0.95, bot: -1.25, kt: 2, kb: 2 }, { z: 13.4, w: 1.85, top: 0, mid: -0.75, bot: -1.4, kt: 2.4, kb: 2.6 }, { z: 17.4, w: 1.85, top: 0, mid: -0.7, bot: -1.32, kt: 2.4, kb: 2.6 }, { z: 20.0, w: 0.6, top: -0.5, mid: -0.85, bot: -1.15, kt: 2, kb: 2 },
    ], bare);
    b.strut(V(0, 2.3, 9), V(0, 2.9, 9.2), 0.05, bare, 3);
    b.wire(V(0, 2.88, 9.2), V(0, 4.4, 32.2));
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [INNER, OUTER]) {
        const y = wingY(x) + 0.1, z = noseOf(x);
        radialPod(b, s * x, y, z, 1.22, bare, red);
        b.box(0.5, 0.3, 0.6, bare, s * x, y + 0.86, z + 0.9); // carburettor scoop
        b.box(0.4, 0.2, 0.02, 'inside', s * x, y + 0.86, z + 0.59);
        for (const q of [-1, 1]) { b.rod(0.12, 0.6, 0x4a3c32, 'z', s * x + q * 0.8, y - 0.1, z + 2.0); b.flame(s * x + q * 0.8, y - 0.1, z + 2.3, 1.1, 0.12); }
      }
      // ---- tip tank
      const y = wingY(TIP) + 0.05, t = (z: number, r: number) => ({ z: LE + 1.2 + z, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
      b.fairing([t(-0.6, 0.03), t(0.5, 0.38), t(1.8, 0.5), t(3.6, 0.46), t(5.6, 0.2), t(6.4, 0.03)], red, s * TIP);
      b.on(0);
    }
  },
};
