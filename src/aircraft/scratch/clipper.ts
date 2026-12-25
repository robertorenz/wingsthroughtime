import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { centreFin, pane, radialPod, seams, stripeArt, stripes, tapered, type Stripe } from './parts';

/**
 * Boeing 314 Clipper (1938): 46.3 m span, 32.3 m long. The ocean liner of the
 * air: a two-deck boat hull, stub wings to steady it on the water, three fins,
 * and a wing so thick that an engineer could crawl out to mend the engines.
 * It had no wheels; on runways the game lends it its beaching trolley.
 */
const POST = 31.4, LE = 8.0, HIGH = 2.35, RISE = 0.075, INNER = 5.5, OUTER = 11.0, FIN = 6.6;
const SILVER = { c: '#c3c9cb', r: 0.36, m: 0.55 }, ORANGE = '#d9762a', NAVY = '#1c3557', TAR = '#2b2f33';
const silver = 0xc6cccd, shade = 0xb3babd, orange = 0xd9762a, navy = 0x1c3557, WINDOW = 0x1b2329;
const body = sections([
  { z: 0, w: 0.35, top: 0.5, mid: 0.1, bot: -0.4, kt: 2, kb: 2 },
  { z: 0.9, w: 1.05, top: 1.3, mid: 0.1, bot: -1.6, kt: 2.1, kb: 1.8 },
  { z: 2.4, w: 1.55, top: 1.95, mid: 0.1, bot: -2.4, kt: 2.2, kb: 1.8 },
  { z: 4.2, w: 1.82, top: 3.05, mid: 0.1, bot: -2.75, kt: 2.3, kb: 1.9 },
  { z: 6.2, w: 1.9, top: 3.45, mid: 0.1, bot: -2.88, kt: 2.5, kb: 2 },
  { z: 11.0, w: 1.9, top: 3.45, mid: 0.1, bot: -2.92, kt: 2.6, kb: 2 },
  { z: 16.6, w: 1.88, top: 3.35, mid: 0.1, bot: -2.86, kt: 2.5, kb: 2 },
  { z: 17.0, w: 1.86, top: 3.33, mid: 0.12, bot: -2.35, kt: 2.5, kb: 2.1 },
  { z: 22.0, w: 1.45, top: 3.1, mid: 0.5, bot: -1.5, kt: 2.3, kb: 2.1 },
  { z: 27.0, w: 0.82, top: 2.75, mid: 1.05, bot: -0.2, kt: 2.1, kb: 2 },
  { z: POST, w: 0.2, top: 2.35, mid: 1.75, bot: 1.1, kt: 2, kb: 2 },
]);
const W = tapered({ root: 8.2, tipChord: 2.9, tip: 23.15, last: 21.4, sweep: 0.09, round: 0.4 });
const noseOf = (x: number): number => LE + W.lead(x) - 1.9, wingY = (x: number): number => HIGH + RISE * x;
const LINES: Stripe[] = [
  { z0: 1.2, z1: 30.5, hi: (z) => 0.95 - Math.max(0, z - 20) * 0.045, lo: (z) => 0.6 - Math.max(0, z - 20) * 0.035, color: navy },
];
const HULL: [number, number][] = [[0, silver], [0.9, shade], [2.4, silver], [4.2, shade], [6.2, silver], [11.0, shade], [14.0, silver], [17.0, shade], [22.0, silver], [27.0, shade]];

export const CLIPPER: Airframe = {
  key: 'clipper', insignia: 'star30', scale: 0.34, offset: V(0, 0.95, -5.0), body, post: POST, metal: [0, 1.0], girth: 4.3, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: HIGH, le: LE, rise: RISE, thick: 0.17, camber: 0.014, spars: [0.24, 0.68], ribs: ribsAt(0, 21.4, 1.5), taut: true, split: true,
    aileron: { x0: 13.6, x1: 21.2, chord: 1.0 }, sheet: 2048,
  }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 30.4, y: 2.45, rudderY: 2.8, post: 30.7, twin: FIN, thick: 0.3,
    stab: [[0.05, 26.6, 1], [5.6, 27.4], [7.7, 28.2], [8.0, 29.0], [8.0, 30.34, 1], [0.05, 30.34, 1]],
    elev: [[0.4, 30.44, 1], [8.0, 30.44, 1], [7.6, 31.4], [5.4, 31.9], [0.8, 32.2, 1]],
    fin: [[27.7, 2.5], [28.3, 4.1], [29.1, 5.3], [29.9, 5.75], [30.66, 5.8, 1], [30.66, 1.55, 1], [29.4, 1.6], [28.2, 1.95]],
    rudder: [[30.74, 1.55, 1], [30.74, 5.8, 1], [31.5, 5.5], [32.1, 4.5], [32.2, 3.2], [31.9, 2.0], [31.4, 1.6]],
  },
  retract: { x: 2.3, y: -3.0, z: 15.2, r: 0.62, top: -1.6, door: shade, leg: 0.2, third: { y: -3.05, z: 4.6, r: 0.55, top: -1.8 } },
  muzzles: [V(-8, 2.9, LE), V(8, 2.9, LE)],
  prop: { radius: 2.15, z: noseOf(INNER) - 0.4, x: INNER, y: wingY(INNER) + 0.1, outer: { x: OUTER, y: wingY(OUTER) + 0.1, z: noseOf(OUTER) - 0.4 }, blades: 3, tip: 0xe0b32e },
  paint: {
    seed: 314, tape: [ORANGE, '#c3c9cb'],
    top: (r, w, side) => {
      r.base({ c: ORANGE, r: 0.45 });
      r.fill((c) => { for (let x = 0; x <= 23; x += 1) c.lineTo(x, 1); for (let x = 23; x >= 0; x -= 1) c.lineTo(x, -(w.lead(x) + (w.trail(x) - w.lead(x)) * 0.12)); }, SILVER);
      if (side > 0) r.text('NC314', 16.2, -4.5, 1.75, TAR);
    },
    under: (r, _w, side) => { r.base(SILVER); if (side < 0) r.text('NC314', 16.2, -4.5, 1.75, TAR); },
    flank: (r) => {
      r.base(SILVER);
      r.fill((c) => { c.moveTo(0, -1.35); c.lineTo(17, -1.35); c.lineTo(17, -7); c.lineTo(0, -7); }, { c: TAR, r: 0.6, m: 0 });
      r.fill((c) => { c.moveTo(17, -1.35); c.lineTo(26, -1.0); c.lineTo(26, -7); c.lineTo(17, -7); }, { c: TAR, r: 0.6, m: 0 });
      stripes(r, LINES);
      seams(r, [4, 8, 12, 16.9, 20.5, 24, 28], [2.3]);
      r.text('WINGS THROUGH TIME', 11.6, 1.62, 0.7, NAVY);
      r.line((c) => c.rect(12.7, -0.95, 1.0, 1.5), 0.06, { c: 'rgba(20,24,28,0.6)' });
    },
    metal: (r) => { r.base(SILVER); r.rect(0, -7, 2, -1.35, { c: TAR, r: 0.6, m: 0 }); },
    vert: (r) => { r.base(SILVER); r.rect(27, 4.5, 33, 5.0, { c: NAVY, r: 0.4, m: 0 }); r.rect(27, 4.15, 33, 4.35, { c: ORANGE, r: 0.4, m: 0 }); },
    horiz: (r) => { r.base(SILVER); seams(r, [3.6], []); },
  },
  low: {
    hull: HULL, belly: 0x4a5055, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [orange, 0xcd6c24], under: shade, tailplane: silver, fin: silver, rudder: [navy],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 3.0, 3.95, 0.05, 0.5), ...pane(body, 3.1, 4.1, 0.56, 0.9), ...pane(body, 4.5, 5.3, 0.62, 0.86), ...pane(body, 5.7, 6.5, 0.6, 0.82),
      ...Array.from({ length: 13 }, (_, i) => (i === 7 ? [] : pane(body, 3.4 + i * 1.45, 4.1 + i * 1.45, 1.55, 1.74, 2))).flat(),
    ], WINDOW);
    centreFin(b, [[26.8, 2.7], [28.0, 4.3], [29.0, 5.5], [29.9, 5.95], [31.2, 5.8], [32.0, 4.6], [32.1, 2.9], [31.4, 2.1]], 0.16, silver);
    b.facets([[[27.95, 4.15], [32.05, 4.15], [32.0, 4.35], [28.1, 4.35]], [[28.25, 4.5], [32.0, 4.5], [31.8, 5.0], [28.65, 5.0]]].map((q) => q.map(([z, y]) => V(0.18, y, z))), navy);
    b.strut(V(0, 3.4, 7.4), V(0, 4.3, 7.6), 0.05, silver, 3);
    b.wire(V(0, 4.28, 7.6), V(0, 5.9, 29.9));
    b.blob(0.22, 0.3, 0.55, silver, 0, 3.75, 10.2); // direction-finding loop
    for (const s of [-1, 1] as const) {
      const float = (z: number, w: number, top: number, bot: number) => ({ z, w, top: -1.75 + top, mid: -1.75, bot: -1.75 - bot, kt: 3, kb: 2.6 });
      b.fairing([float(8.4, 0.5, 0.08, 0.1), float(9.6, 1.75, 0.3, 0.42), float(12.0, 1.95, 0.42, 0.5), float(15.4, 1.9, 0.36, 0.4), float(17.6, 0.7, 0.08, 0.08)], silver, s * 3.1); // sponson
      for (const z of [10.6, 14.8]) b.strut(V(s * 4.4, -1.4, z), V(s * 1.85, 0.7, z), 0.07, silver, 2.4);
      b.on(s);
      for (const x of [INNER, OUTER]) radialPod(b, s * x, wingY(x) + 0.1, noseOf(x), 1.15, silver, navy);
      const p = b.at(0, s, 22.4, 0.3, true);
      b.blob(0.14, 0.14, 0.28, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
