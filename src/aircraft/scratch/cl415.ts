import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp, spinner, stripeArt, stripes, turboPod, type Stripe } from './parts';

/**
 * Canadair CL-415 (1993): 28.4 m span, 20.4 m long. The water bomber: it skims
 * a lake, scoops up six tonnes in twelve seconds without stopping, and lets it
 * all go over the fire.
 */
const POST = 18.6, ENG = 3.05, HIGH = 2.62, LE = 6.6, STAB = 4.1;
const YELLOW = '#f2b81c', RED = '#c4301f', INK = '#1f2429';
const yellow = 0xf2b81c, deep = 0xe2a812, red = 0xc4301f, WINDOW = 0x1b2329;
const body = sections([
  { z: 0, w: 0.3, top: 0.4, mid: 0.05, bot: -0.35, kt: 2, kb: 2 },
  { z: 0.7, w: 0.8, top: 0.92, mid: 0.05, bot: -1.0, kt: 2.1, kb: 1.8 },
  { z: 2.0, w: 1.14, top: 1.3, mid: 0.05, bot: -1.42, kt: 2.3, kb: 1.8 },
  { z: 2.9, w: 1.26, top: 2.1, mid: 0.05, bot: -1.56, kt: 2.7, kb: 1.9 },
  { z: 3.8, w: 1.3, top: 2.42, mid: 0.05, bot: -1.6, kt: 3, kb: 2 },
  { z: 7.0, w: 1.3, top: 2.4, mid: 0.05, bot: -1.62, kt: 3.2, kb: 2.1 },
  { z: 10.0, w: 1.28, top: 2.32, mid: 0.05, bot: -1.58, kt: 3, kb: 2.1 },
  { z: 10.3, w: 1.26, top: 2.3, mid: 0.07, bot: -1.15, kt: 3, kb: 2.3 },
  { z: 14.0, w: 0.92, top: 2.1, mid: 0.45, bot: -0.55, kt: 2.7, kb: 2.3 },
  { z: 17.0, w: 0.5, top: 1.98, mid: 1.0, bot: 0.2, kt: 2.4, kb: 2.2 },
  { z: POST, w: 0.16, top: 1.95, mid: 1.4, bot: 0.85, kt: 2, kb: 2 },
]);
const W = cranked([[0, LE], [14.0, LE], [14.19, LE + 0.25]], [[0, LE + 3.54], [14.0, LE + 3.54], [14.19, LE + 3.4]], 0.95);
const LINES: Stripe[] = [
  { z0: 0.7, z1: 18.2, hi: (z) => 0.55 + Math.max(0, z - 11) * 0.012, lo: (z) => 0.1 + Math.max(0, z - 11) * 0.03, color: red },
];
const HULL: [number, number][] = [[0, yellow], [0.7, deep], [2.0, yellow], [2.9, deep], [3.8, yellow], [7.0, deep], [10.3, yellow], [14.0, deep], [17.0, yellow]];

export const CL415: Airframe = {
  key: 'cl415', insignia: 'star43', scale: 0.5, offset: V(0, 0.86, -4.7), body, post: POST, metal: [0, 0.8], girth: 3.4, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: HIGH, rise: 0, thick: 0.15, camber: 0.018, spars: [0.25, 0.7], taut: true, split: true,
    aileron: { x0: 8.4, x1: 13.6, chord: 0.7 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 18.6, y: STAB, rudderY: 2.8, post: 18.7, rake: 0.1, thick: 0.24,
    stab: sharp([0.05, 16.7], [5.4, 16.9], [5.4, 18.55], [0.05, 18.55]),
    elev: sharp([0.3, 18.65], [5.4, 18.65], [5.4, 19.3], [0.3, 19.5]),
    fin: sharp([13.6, 2.0], [15.3, 2.5], [17.3, 6.4], [19.05, 6.4], [18.65, 1.5]),
    rudder: sharp([18.75, 1.4], [19.15, 6.4], [20.2, 6.4], [20.2, 1.5]),
  },
  retract: { x: 2.1, y: -1.78, z: 9.3, r: 0.55, top: -0.1, door: deep, leg: 0.12, third: { y: -1.98, z: 2.6, r: 0.36, top: -1.0 } },
  muzzles: [V(-5, 2.6, LE), V(5, 2.6, LE)],
  prop: { radius: 1.95, z: 4.55, x: ENG, y: HIGH + 0.45, blades: 4, tip: 0xefe9d8 },
  paint: {
    seed: 415, tape: [YELLOW, YELLOW],
    top: (r, _, side) => { r.base({ c: YELLOW, r: 0.38 }); r.rect(12.3, -5, 15, 2, { c: RED, r: 0.38 }); r.rect(11.8, -5, 12.05, 2, { c: RED, r: 0.38 }); if (side > 0) r.text('C-FIRE', 8.2, -2.3, 1.35, INK); },
    under: (r, _, side) => { r.base({ c: YELLOW, r: 0.42 }); r.rect(12.3, -5, 15, 2, { c: RED, r: 0.42 }); if (side < 0) r.text('C-FIRE', 8.2, -2.3, 1.35, INK); },
    flank: (r) => {
      r.base({ c: YELLOW, r: 0.38 });
      stripes(r, LINES);
      seams(r, [3.9, 6.4, 10.2, 13, 16], []);
      r.text('WATER BOMBER', 7.6, 0.84, 0.62, RED);
      r.text('C-FIRE', 14.6, 0.92, 0.46, INK);
      for (const z of [6.6, 8.2]) r.line((c) => c.rect(z, -2.4, 1.35, 1.1), 0.05, { c: 'rgba(20,24,28,0.7)' }); // water doors
      r.line((c) => c.rect(11.2, -0.5, 1.0, 1.7), 0.045, { c: 'rgba(20,24,28,0.55)' });
    },
    metal: (r) => { r.base({ c: YELLOW, r: 0.38 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: RED, r: 0.38 }); r.rect(12, -1, 21, 2.9, { c: YELLOW, r: 0.38 }); r.text('415', 18.3, 4.75, 1.0, '#f4ecd6'); },
    horiz: (r) => { r.base({ c: YELLOW, r: 0.38 }); r.rect(4.6, -21, 6, 0, { c: RED, r: 0.38 }); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [yellow, deep, yellow, deep, yellow, deep, yellow, deep, yellow, deep, yellow, deep, yellow, red, red, red], under: deep, tailplane: yellow, fin: red, rudder: [red],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.12, 2.84, 0.04, 0.42), ...pane(body, 2.18, 2.92, 0.48, 0.92), ...pane(body, 3.0, 3.7, 0.84, 1.14),
      ...[5.2, 9.0, 12.6].flatMap((z) => pane(body, z, z + 0.45, 1.02, 1.24, 2)),
    ], WINDOW);
    for (const p of b.props) b.turned(spinner(0.36, 0.7, 0.14), deep, 0, p);
    b.strut(V(0, 2.4, 5.0), V(0, 3.1, 5.2), 0.03, deep, 2);
    b.wire(V(0, 3.08, 5.2), V(0, 6.3, 17.6));
    b.blob(0.3, 0.3, 0.75, red, 0, STAB, 16.9); // where the tailplane crosses the fin
    for (const s of [-1, 1] as const) {
      b.box(0.3, 0.14, 0.5, 'steel', s * 0.5, -1.1, 10.7); // water scoop, behind the step
      // ---- fins on the tailplane, to steady it against the propeller wash
      b.facets([[[16.75, 3.3], [16.6, 4.6], [16.9, 5.1], [18.3, 5.1], [18.5, 4.4], [18.3, 3.3]].map(([z, y]) => V(3.55, y, z))], yellow);
      b.box(0.08, 1.7, 1.5, yellow, s * 3.5, 4.2, 17.55);
      b.on(s);
      b.fairing([ // the wing sits on the roof; the engine sits on the wing
        { z: 5.2, w: 0.3, top: HIGH + 0.62, mid: HIGH + 0.4, bot: HIGH + 0.05, kt: 2.2, kb: 2.4 }, { z: 6.6, w: 0.58, top: HIGH + 0.98, mid: HIGH + 0.4, bot: HIGH - 0.3, kt: 2.4, kb: 2.6 },
        { z: 9.4, w: 0.5, top: HIGH + 0.86, mid: HIGH + 0.36, bot: HIGH - 0.24, kt: 2.4, kb: 2.6 }, { z: 11.6, w: 0.05, top: HIGH + 0.4, mid: HIGH + 0.3, bot: HIGH + 0.16, kt: 2, kb: 2 },
      ], yellow, s * ENG);
      turboPod(b, s * ENG, HIGH + 0.45, 4.7, 1.4, yellow);
      // ---- wingtip float on its pylon, and the winglet
      const x = 11.9, n = (z: number, w: number, t: number, q: number) => ({ z: LE + z, w, top: 0.75 + t, mid: 0.75, bot: 0.75 - q, kt: 2, kb: 1.8 });
      b.fairing([n(-0.4, 0.04, 0.1, 0.02), n(0.3, 0.3, 0.26, 0.34), n(1.5, 0.34, 0.28, 0.42), n(3.2, 0.04, 0.16, 0.02)], yellow, s * x);
      b.strut(V(s * x, 0.9, LE + 1.2), V(s * x, HIGH, LE + 1.5), 0.07, yellow, 6);
      b.strut(V(s * 14.15, HIGH + 0.05, LE + 2.2), V(s * 14.5, HIGH + 1.5, LE + 2.9), 0.05, red, 9);
      const p = b.at(0, s, 14.1, 0.12, true);
      b.blob(0.1, 0.1, 0.2, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.12, p.z);
      b.on(0);
    }
  },
};
