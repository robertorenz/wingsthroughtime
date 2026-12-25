import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Grumman F4F-4 Wildcat (1941): 11.6 m span, 8.8 m long. A flying barrel with
 * square-cut wings stuck through the middle of it, and wheels that wind up by
 * hand into the sides of the nose.
 */
const POST = 8.05, Y = 0.02, RISE = 0.085, LE = 1.8;
const BLUE = '#5b7389', PALE = '#c3c9c7', WHITE = '#efeee6';
const blue = 0x5f788e, deep = 0x526a80, pale = 0xc7cdcb;
const body = sections([
  { z: 0.95, w: 0.64, top: 0.64, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 1.8, w: 0.68, top: 0.72, mid: 0, bot: -0.88, kt: 2, kb: 2 },
  { z: 2.8, w: 0.63, top: 0.88, mid: 0, bot: -0.9, kt: 1.9, kb: 2.1 },
  { z: 3.9, w: 0.54, top: 0.96, mid: 0, bot: -0.77, kt: 1.7, kb: 2.1 },
  { z: 5.1, w: 0.41, top: 0.82, mid: 0.03, bot: -0.57, kt: 1.8, kb: 2 },
  { z: 6.6, w: 0.23, top: 0.56, mid: 0.09, bot: -0.28, kt: 2, kb: 2 },
  { z: POST, w: 0.05, top: 0.38, mid: 0.18, bot: 0.02, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.5, tipChord: 1.6, tip: 5.79, last: 5.42, sweep: 0.03, round: 0.26 });
const wingY = (x: number): number => Y + x * RISE;

export const WILDCAT: Airframe = {
  key: 'wildcat', insignia: 'star42', scale: 1.0, offset: V(0, 1.24, -3.4), body, post: POST, metal: [0.95, 1.4], girth: 1.6, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 5.42, 0.4), taut: true, split: true,
    aileron: { x0: 3.3, x1: 5.3, chord: 0.38 }, top: { x: 4.4, f: 0.48, r: 0.6 }, under: { x: 4.4, f: 0.48, r: 0.6 }, sheet: 2048,
  }],
  cockpit: { z: 3.35, half: 0.44, width: 0.29, depth: 0.85 },
  canopy: {
    frame: deep, frames: [2.86, 3.05, 3.42, 3.8],
    keys: [
      { z: 2.52, w: 0.18, top: 0.86, mid: 0.74, bot: 0.66, kt: 2.8, kb: 2 }, { z: 2.86, w: 0.29, top: 1.24, mid: 0.76, bot: 0.68, kt: 2.8, kb: 2 },
      { z: 3.35, w: 0.33, top: 1.35, mid: 0.8, bot: 0.72, kt: 2.5, kb: 2 }, { z: 3.88, w: 0.3, top: 1.28, mid: 0.82, bot: 0.74, kt: 2.3, kb: 2 },
      { z: 4.9, w: 0.08, top: 0.88, mid: 0.76, bot: 0.66, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 7.5, y: 0.42, rudderY: 0.22, post: 7.75,
    stab: [[0.03, 6.5, 1], [1.2, 6.62], [1.9, 6.78], [2.08, 6.95], [2.1, 7.488, 1], [0.03, 7.488, 1]],
    elev: [[0.05, 7.512, 1], [2.1, 7.512, 1], [2.0, 7.86], [1.4, 8.02], [0.6, 8.06], [0.16, 7.94, 1]],
    fin: [[5.6, 0.68, 1], [6.5, 0.95], [6.95, 1.5], [7.2, 1.84], [7.45, 1.95], [7.738, 1.97, 1], [7.738, 0.2, 1]],
    rudder: [[7.762, 0.02, 1], [7.762, 1.97, 1], [8.1, 1.88], [8.42, 1.5], [8.54, 0.9], [8.46, 0.36], [8.2, 0.04]],
  },
  retract: { x: 0.98, y: -1.32, z: 1.75, r: 0.33, top: -0.5, door: pale, leg: 0.05, third: { y: -0.42, z: 7.35, r: 0.13, top: 0 } },
  muzzles: [2.15, 2.5].flatMap((x) => [V(-x, wingY(x), 1.6), V(x, wingY(x), 1.6)]),
  prop: { radius: 1.49, z: 0, blades: 3, tip: 0xc9a227 },
  side: { z: 5.35, y: 0.08, r: 0.38 },
  paint: {
    seed: 1942, tape: [BLUE, PALE],
    top: (r) => {
      r.base({ c: BLUE, r: 0.62 });
      r.line((c) => { c.moveTo(1.75, -3); c.lineTo(1.75, 1); }, 0.024, { c: '#26343f', h: 0.36 }); // where the wing folds back
      r.rect(0.7, -2.4, 1.0, -0.3, { c: '#39444c', r: 0.8 });
    },
    under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: BLUE, r: 0.62 });
      belly(r, body, PALE, 0.42);
      panels(r, [1.8, 2.6, 3.9, 4.7, 6.1, 6.9], [-0.3, 0.32]);
      r.text('F', 4.35, 0.06, 0.5, WHITE); r.text('12', 6.2, 0.04, 0.42, WHITE);
      r.stain(1.45, -0.55, 2.0, 0, 0.2, '16,16,18', 0.5);
    },
    metal: (r) => { r.base({ c: BLUE, r: 0.6 }); belly(r, body, PALE, 0.42); },
    vert: (r) => { r.base({ c: BLUE, r: 0.62 }); r.text('NAVY', 7.12, 0.86, 0.17, '#1f2830'); r.text('F4F-4', 7.2, 1.12, 0.13, '#1f2830'); },
    horiz: (r) => r.base({ c: BLUE, r: 0.62 }),
  },
  low: {
    hull: [[0.95, blue], [1.8, deep], [2.8, blue], [3.9, deep], [5.1, blue], [6.6, deep]], belly: pale,
    wing: [blue, deep], under: pale, tailplane: blue, fin: blue, rudder: [deep],
  },
  fit: (b) => {
    b.radial(0.55, 14, 0.55);
    b.turned([[0.47, 0.36], [0.5, 0.27], [0.55, 0.23], [0.61, 0.28], [0.655, 0.46], [0.665, 0.75], [0.64, 1.0]], blue);
    b.rod(0.58, 0.01, 'inside', 'z', 0, 0, 0.88);
    b.box(0.26, 0.09, 0.12, 'inside', 0, 0.62, 0.36); // carburettor scoop in the lip
    b.rod(0.16, 0.45, 'steel', 'z', 0, 0, 0.22);
    b.turned([[0.02, -0.3], [0.09, -0.26], [0.14, -0.13], [0.15, 0.1]], 'steel', 0, b.props[0]);
    b.strut(V(0, 0.9, 4.5), V(0, 1.5, 4.62), 0.02, deep, 1.8);
    b.wire(V(0, 1.48, 4.62), V(0, 1.93, 7.7));
    b.strut(V(0, 0.02, 7.9), V(0, -0.1, 8.5), 0.026, 'gun'); // arrester hook
    b.box(0.3, 0.02, 0.4, 'glass', 0, -0.88, 2.7); // window in the floor
    for (const s of [-1, 1] as const) {
      b.rod(0.3, 0.05, 'rubber', 'x', s * 0.66, -0.34, 1.75); // wheels lie flat in the sides of the nose
      b.rod(0.17, 0.07, 'alu', 'x', s * 0.67, -0.34, 1.75);
      b.rod(0.05, 0.3, 0x4a3c32, 'z', s * 0.32, -0.76, 1.2);
      b.flame(s * 0.33, -0.8, 1.36, 0.35, 0.05);
      b.on(s);
      for (const x of [2.1, 2.4, 3.1]) b.rod(0.026, 0.32, 'gun', 'z', s * x, wingY(x), LE - 0.02);
      const t = (z: number, r: number) => ({ z, w: r, top: wingY(1.35) - 0.42 + r, mid: wingY(1.35) - 0.42, bot: wingY(1.35) - 0.42 - r, kt: 2, kb: 2 });
      b.fairing([t(1.9, 0.02), t(2.35, 0.17), t(3.2, 0.21), t(4.0, 0.14), t(4.5, 0.02)], pale, s * 1.35); // drop tanks
      b.box(0.04, 0.22, 0.5, pale, s * 1.35, wingY(1.35) - 0.18, 3.0);
      b.on(0);
    }
  },
};
