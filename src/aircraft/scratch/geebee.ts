import { type Airframe, type WingSpec } from './assemble';
import { V, ribsAt, sections } from './kit';
import type { Region } from './paint';
import { spat, stripeArt, tapered } from './parts';

/**
 * Granville Gee Bee R-1 (1932): 7.62 m span, 5.38 m long. The most engine and
 * the least aeroplane that Springfield, Massachusetts could build: a teardrop
 * fatter than its own Wasp, stub wings, and a cockpit let into the fin.
 */
const POST = 4.85, LEG = 0.95;
const WHITE = '#f3efe4', RED = '#b8231c', INK = '#1d1c1e';
const white = 0xf3efe4, red = 0xbb2a21, shade = 0xe0dccf;
const body = sections([
  { z: 0.55, w: 0.7, top: 0.7, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 1.25, w: 0.78, top: 0.78, mid: 0, bot: -0.8, kt: 2, kb: 2 },
  { z: 1.95, w: 0.76, top: 0.8, mid: 0, bot: -0.78, kt: 2, kb: 2 },
  { z: 2.8, w: 0.6, top: 0.77, mid: 0.02, bot: -0.62, kt: 2, kb: 2 },
  { z: 3.55, w: 0.41, top: 0.7, mid: 0.06, bot: -0.42, kt: 2, kb: 2 },
  { z: 4.25, w: 0.21, top: 0.52, mid: 0.1, bot: -0.2, kt: 2, kb: 2 },
  { z: POST, w: 0.05, top: 0.34, mid: 0.12, bot: -0.04, kt: 2, kb: 2 },
]);
const W = tapered({ root: 1.2, tipChord: 0.78, tip: 3.81, last: 3.25, sweep: 0.05, round: 0.46 });
/** Scallops: the red of the nose runs back in points between the white. */
const POINTS: [number, number][] = [[1.55, 1.4], [2.1, 0.98], [1.7, 0.72], [3.45, 0.3], [1.7, -0.12], [2.75, -0.5], [1.55, -0.85], [2.1, -1.2], [1.5, -1.5]];
const flash = (c: CanvasRenderingContext2D, grow: number): void => {
  c.moveTo(-1, 2); c.lineTo(1.55 + grow, 2);
  for (const [z, v] of POINTS) c.lineTo(z + (z > 2 ? grow * 3 : grow), v);
  c.lineTo(1.5 + grow, -2); c.lineTo(-1, -2);
};

export const GEEBEE: Airframe = {
  key: 'geebee', insignia: 'star30', scale: 1.24, offset: V(0, 1.2, -2.15), body, post: POST, metal: [0.55, 0.95], girth: 1.3, flex: true, civil: true,
  wings: [{
    ...W, y: -0.3, le: 1.2, rise: 0.075, thick: 0.1, camber: 0.012, spars: [0.2, 0.68], ribs: ribsAt(0, 3.25, 0.32), taut: true, split: true,
    aileron: { x0: 1.7, x1: 3.2, chord: 0.24 }, sheet: 2048,
  }],
  cockpit: { z: 3.62, half: 0.35, width: 0.26, depth: 0.7 },
  canopy: {
    frame: red, frames: [3.3, 3.5, 3.85],
    keys: [
      { z: 3.05, w: 0.18, top: 0.77, mid: 0.62, bot: 0.58, kt: 2.6, kb: 2 }, { z: 3.35, w: 0.27, top: 1.04, mid: 0.56, bot: 0.52, kt: 2.3, kb: 2 },
      { z: 3.65, w: 0.28, top: 1.13, mid: 0.52, bot: 0.48, kt: 2.1, kb: 2 }, { z: 3.95, w: 0.22, top: 1.08, mid: 0.48, bot: 0.44, kt: 2, kb: 2 },
      { z: 4.25, w: 0.08, top: 0.92, mid: 0.46, bot: 0.4, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 4.4, y: 0.22, rudderY: 0.14,
    stab: [[0.03, 3.8, 1], [0.7, 3.86], [1.15, 4.05], [1.3, 4.25], [1.32, 4.388, 1], [0.03, 4.388, 1]],
    elev: [[0.05, 4.412, 1], [1.32, 4.412, 1], [1.25, 4.62], [0.95, 4.74], [0.4, 4.78], [0.12, 4.66, 1]],
    fin: [[4.0, 0.5, 1], [4.05, 1.02], [4.3, 1.12], [4.6, 1.16], [POST - 0.012, 1.14, 1], [POST - 0.012, 0.08, 1]],
    rudder: [[POST + 0.012, -0.12, 1], [POST + 0.012, 1.14, 1], [POST + 0.22, 1.04], [POST + 0.4, 0.75], [POST + 0.46, 0.4], [POST + 0.38, 0.05], [POST + 0.18, -0.14]],
  },
  muzzles: [V(-0.35, 0.72, 0.4), V(0.35, 0.72, 0.4)],
  prop: { radius: 1.2, z: -0.16, blades: 2 },
  paint: {
    seed: 11, tape: [WHITE, WHITE],
    top: (r, w, side) => { wingCoat(r, w); if (side > 0) r.text('NR2100', 1.8, -0.95, 0.42, INK); },
    under: (r, w, side) => { wingCoat(r, w); if (side < 0) r.text('NR2100', 1.8, -0.95, 0.42, INK); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.24 });
      r.fill((c) => flash(c, 0.035), { c: INK, r: 0.3 });
      r.fill((c) => flash(c, 0), { c: RED, r: 0.24 });
      r.text('11', 1.32, 0.3, 0.62, WHITE);
      r.text('NR2100', 3.55, -0.12, 0.13, INK);
      // The Granvilles' lucky dice.
      for (const [z, v, pips] of [[2.98, 0.4, 3], [3.2, 0.46, 4]] as const) {
        r.rect(z, v, z + 0.17, v + 0.17, { c: INK }); r.rect(z + 0.012, v + 0.012, z + 0.158, v + 0.158, { c: WHITE });
        for (let i = 0; i < pips; i++) r.fill((c) => c.arc(z + (pips === 3 ? 0.045 + i * 0.04 : i % 2 ? 0.12 : 0.05), v + (pips === 3 ? 0.045 + i * 0.04 : i < 2 ? 0.05 : 0.12), 0.015, 0, 7), { c: INK });
      }
    },
    metal: (r) => { r.base({ c: RED, r: 0.24 }); r.screws(0.9, -1.2, 0.9, 1.2, 0.08); },
    vert: (r) => { r.base({ c: WHITE, r: 0.24 }); r.fill((c) => { c.moveTo(3.9, 1.3); c.lineTo(3.9, 0.7); c.lineTo(4.75, 0.98); c.lineTo(4.2, 1.3); }, { c: RED }); r.text('R-1', 4.6, 0.52, 0.2, INK); },
    horiz: (r) => { r.base({ c: WHITE, r: 0.24 }); r.fill((c) => { c.moveTo(0, -3.7); c.lineTo(1.4, -3.7); c.lineTo(1.4, -4.12); c.lineTo(0.9, -4.0); c.lineTo(0.45, -4.3); c.lineTo(0, -4.0); }, { c: RED }); },
  },
  low: {
    hull: [[0.55, red], [1.25, red], [1.75, white], [2.6, shade], [3.55, white], [4.25, shade]],
    art: [
      ...stripeArt(body, [1.75, 2.6, 3.55, 4.25], [{ z0: 1.7, z1: 3.4, hi: (z) => 0.32 - (z - 1.7) * 0.1, lo: (z) => 0.0 + (z - 1.7) * 0.085, color: red }]),
      ...[0, 0.24].map((d) => ({ z: [1.25, 1.75] as [number, number], pts: [[1.32 + d, -0.24], [1.43 + d, -0.24], [1.43 + d, 0.26], [1.32 + d, 0.26]].map(([a, c]): [number, number] => [Math.min(a, 1.74), c]), color: white })),
    ],
    wing: [red, white, white], under: shade, tailplane: white, fin: white, rudder: [red],
  },
  fit: (b) => {
    b.radial(0.6, 9, 0.42);
    b.turned([[0.5, 0.2], [0.53, 0.1], [0.6, 0.05], [0.67, 0.1], [0.71, 0.28], [0.72, 0.5], [0.705, 0.62]], red);
    b.rod(0.62, 0.01, 'inside', 'z', 0, 0, 0.6);
    b.rod(0.13, 0.4, 'steel', 'z', 0, 0, 0.1);
    b.turned([[0.01, -0.36], [0.09, -0.32], [0.15, -0.2], [0.18, -0.05], [0.18, 0.08]], 'alu', 0, b.props[0]);
    b.strut(V(0, 0, 4.4), V(0, -0.34, 4.72), 0.025, 'steel', 1.6);
    b.wheel(0, -0.36, 4.74, 0.09, red);
    for (const s of [-1, 1] as const) {
      const x = s * LEG;
      spat(b, x, -1.4, 1.3, 0.34, white);
      b.wheel(x, -1.5, 1.32, 0.27, red);
      b.fairing([ // trouser leg up to the wing root
        { z: 1.02, w: 0.02, top: -0.32, mid: -0.75, bot: -1.2, kt: 3, kb: 3 }, { z: 1.2, w: 0.075, top: -0.26, mid: -0.75, bot: -1.24, kt: 4, kb: 4 }, { z: 1.62, w: 0.015, top: -0.3, mid: -0.75, bot: -1.2, kt: 3, kb: 3 },
      ], red, x);
      for (const f of [0.2, 0.68]) {
        b.wire(V(s * 0.45, 0.62, 1.2 + f), b.at(0, s, 2.35, f, true)); // flying and landing wires
        b.wire(V(x, -1.2, 1.32), b.at(0, s, 2.35, f, false));
      }
      b.wire(V(s * 0.9, 0.24, 4.3), V(0, 0.95, 4.7));
      b.strut(V(s * 0.62, -0.42, 0.85), V(s * 0.72, -0.5, 1.12), 0.05, 0x4a3c32);
      b.flame(s * 0.74, -0.52, 1.18, 0.45, 0.055);
    }
  },
};

/** White wings whose red leading edge breaks into scallops. */
function wingCoat(r: Region, w: WingSpec): void {
  const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
  const edge = (c: CanvasRenderingContext2D, k: number): void => {
    c.moveTo(0, 0.4); c.lineTo(0, at(0, 0.3 + k));
    for (const [x, f] of [[0.7, 0.3], [1.15, 0.72], [1.6, 0.2], [2.1, 0.62], [2.6, 0.18], [3.05, 0.5], [3.45, 0.16]]) c.lineTo(x, at(x, f + k));
    c.lineTo(4, -0.35); c.lineTo(4, 0.4);
  };
  r.base({ c: WHITE, r: 0.24 });
  r.fill((c) => edge(c, 0.03), { c: INK, r: 0.3 });
  r.fill((c) => edge(c, 0), { c: RED, r: 0.24 });
}
