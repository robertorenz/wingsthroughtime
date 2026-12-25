import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, spat, stripeArt, stripes, tapered, type Stripe } from './parts';

/**
 * Lockheed Vega 5B (1929): 12.5 m span, 8.4 m long. A cigar moulded from
 * plywood in a concrete tub, one clean wing with no struts at all, and the
 * red and gold that Amelia Earhart flew alone across the Atlantic.
 */
const POST = 7.95, LEG = 1.12;
const RED = '#b3211c', GOLD = '#d8a52f';
const red = 0xb3211c, deep = 0xa01c18, gold = 0xd8a52f, WINDOW = 0x1f2930;
const body = sections([
  { z: 0.98, w: 0.62, top: 0.62, mid: 0, bot: -0.62, kt: 2, kb: 2 },
  { z: 1.6, w: 0.69, top: 0.76, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 2.4, w: 0.73, top: 0.84, mid: 0, bot: -0.74, kt: 2, kb: 2 },
  { z: 3.8, w: 0.73, top: 0.82, mid: 0, bot: -0.74, kt: 2, kb: 2 },
  { z: 5.4, w: 0.55, top: 0.66, mid: 0.03, bot: -0.54, kt: 2, kb: 2 },
  { z: 6.9, w: 0.29, top: 0.46, mid: 0.08, bot: -0.26, kt: 2, kb: 2 },
  { z: POST, w: 0.07, top: 0.3, mid: 0.12, bot: -0.04, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.65, tipChord: 1.45, tip: 6.25, last: 5.4, sweep: 0.075, round: 0.46 });
const LINES: Stripe[] = [{ z0: 1.0, z1: 7.7, hi: (z) => 0.1 - Math.max(0, z - 4) * 0.012, lo: (z) => -0.06 + Math.max(0, z - 4) * 0.008, color: gold }];
const HULL: [number, number][] = [[0.98, red], [1.6, deep], [2.4, red], [3.8, deep], [5.4, red], [6.9, deep]];

export const VEGA: Airframe = {
  key: 'vega', insignia: 'star30', scale: 0.92, offset: V(0, 1.15, -3.2), body, post: POST, metal: [0.98, 1.3], girth: 1.35, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: 0.68, le: 1.75, rise: 0.02, thick: 0.15, camber: 0.014, spars: [0.28, 0.7], ribs: ribsAt(0, 5.4, 0.45), taut: true, split: true,
    aileron: { x0: 3.4, x1: 5.3, chord: 0.36 }, sheet: 2048,
  }],
  cockpit: { z: 2, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 7.5, y: 0.2, rudderY: 0.12, thick: 0.09,
    stab: [[0.03, 6.55, 1], [1.0, 6.65], [1.7, 6.95], [1.9, 7.48, 1], [0.03, 7.48, 1]],
    elev: [[0.06, 7.52, 1], [1.9, 7.52, 1], [1.78, 7.95], [1.3, 8.15], [0.2, 8.1, 1]],
    fin: [[6.2, 0.42, 1], [6.9, 0.78], [7.4, 1.32], [7.75, 1.48], [POST - 0.02, 1.5, 1], [POST - 0.02, 0.0, 1]],
    rudder: [[POST + 0.02, -0.12, 1], [POST + 0.02, 1.5, 1], [POST + 0.32, 1.38], [POST + 0.55, 0.95], [POST + 0.58, 0.4], [POST + 0.42, 0], [POST + 0.2, -0.14]],
  },
  muzzles: [V(-1.6, 0.7, 1.6), V(1.6, 0.7, 1.6)],
  prop: { radius: 1.35, z: 0.02, blades: 2 },
  paint: {
    seed: 7952, tape: [RED, RED],
    top: (r, w, side) => { edge(r, w); if (side > 0) r.text('NR7952', 3.1, -1.75, 1.05, GOLD); },
    under: (r, w, side) => { edge(r, w); if (side < 0) r.text('NR7952', 3.1, -1.75, 1.05, GOLD); },
    flank: (r) => {
      r.base({ c: RED, r: 0.28 }); panels(r, [1.7, 5.6], []); stripes(r, LINES);
      r.line((c) => c.rect(4.0, -0.56, 0.62, 1.0), 0.02, { c: 'rgba(30,8,8,0.6)' }); // cabin door
      r.text('LOCKHEED', 5.8, 0.18, 0.15, GOLD);
      r.text('VEGA', 5.8, -0.24, 0.17, GOLD);
    },
    metal: (r) => { r.base({ c: RED, r: 0.28 }); stripes(r, LINES); r.screws(1.26, -1.2, 1.26, 1.2, 0.1); },
    vert: (r) => { r.base({ c: RED, r: 0.28 }); r.text('NR', 7.72, 0.9, 0.2, GOLD); r.text('7952', 7.8, 0.62, 0.2, GOLD); },
    horiz: (r) => r.base({ c: RED, r: 0.28 }),
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [red, deep, red, deep, red, gold, red, deep], under: deep, tailplane: red, fin: red, rudder: [gold],
  },
  fit: (b) => {
    b.radial(0.55, 9, 0.55);
    b.turned([[0.46, 0.24], [0.5, 0.14], [0.58, 0.1], [0.66, 0.18], [0.7, 0.4], [0.7, 0.8], [0.65, 1.08]], red);
    b.rod(0.58, 0.01, 'inside', 'z', 0, 0, 0.94);
    b.rod(0.12, 0.4, 'steel', 'z', 0, 0, 0.24);
    b.turned([[0.02, -0.18], [0.08, -0.15], [0.12, -0.07], [0.12, 0.06]], 'steel', 0, b.props[0]);
    b.facets([
      ...pane(body, 1.3, 1.78, 0.05, 0.42), ...pane(body, 1.34, 1.84, 0.47, 0.84),
      ...[2.35, 3.0, 4.72].flatMap((z) => pane(body, z, z + 0.42, 1.02, 1.36)),
    ], WINDOW);
    b.strut(V(0, 0.2, 7.6), V(0, -0.32, 7.95), 0.03, 'steel', 1.6);
    b.wheel(0, -0.38, 7.98, 0.1, deep);
    b.strut(V(0, 1.05, 3.4), V(0, 1.55, 3.45), 0.02, red, 1.8);
    b.wire(V(0, 1.53, 3.45), V(0, 1.46, 7.8));
    for (const s of [-1, 1] as const) {
      const x = s * LEG;
      spat(b, x, -1.28, 1.95, 0.4, red);
      b.wheel(x, -1.42, 1.98, 0.34, gold);
      b.strut(V(s * 0.6, -0.36, 1.75), V(x, -1.12, 1.9), 0.05, red, 2.4);
      b.strut(V(s * 0.45, -0.62, 1.5), V(x, -1.2, 1.85), 0.032, red, 2);
      b.strut(V(s * 0.45, -0.62, 2.9), V(x, -1.2, 2.05), 0.032, red, 2);
      b.strut(V(s * 0.5, -0.46, 1.1), V(s * 0.56, -0.62, 1.5), 0.05, 0x4a3c32);
      b.flame(s * 0.57, -0.64, 1.56, 0.45, 0.055);
      b.on(s);
      const p = b.at(0, s, 6.0, 0.35, true);
      b.blob(0.05, 0.04, 0.1, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};

/** Red wing with a gold leading edge. */
function edge(r: import('./paint').Region, w: import('./assemble').WingSpec): void {
  r.base({ c: RED, r: 0.28 });
  r.line((c) => { for (let i = 0; i <= 20; i++) { const x = (w.tip * i) / 20; c.lineTo(x, -w.lead(x)); } }, 0.24, { c: GOLD, r: 0.3 });
}
