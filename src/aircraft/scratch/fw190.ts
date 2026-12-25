import { camo, panels, speckle, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { spinner, tapered } from './parts';

/**
 * Focke-Wulf Fw 190 A (1941): 10.51 m span, 8.95 m long. The "butcher bird":
 * a big BMW radial wrapped so tightly that it needs a cooling fan, wide-set
 * wheels, a clear sliding hood, and the greys and yellow of the Channel front.
 */
const POST = 8.05;
const DARK = '#59626a', MID = '#79828a', PALE = '#a5b4bc', YELLOW = '#d9ae2e', SOOT = '#1f2124';
const dark = 0x606970, mid = 0x7f8890, pale = 0xaab8c0, yellow = 0xdab133;
const body = sections([
  { z: 0.85, w: 0.62, top: 0.62, mid: 0, bot: -0.62, kt: 2, kb: 2 },
  { z: 1.7, w: 0.6, top: 0.62, mid: 0, bot: -0.66, kt: 2.1, kb: 2.1 },
  { z: 2.7, w: 0.51, top: 0.64, mid: 0, bot: -0.66, kt: 2.1, kb: 2.3 },
  { z: 3.6, w: 0.44, top: 0.7, mid: 0.02, bot: -0.58, kt: 2, kb: 2.3 },
  { z: 4.8, w: 0.34, top: 0.66, mid: 0.05, bot: -0.42, kt: 1.9, kb: 2.1 },
  { z: 6.4, w: 0.2, top: 0.47, mid: 0.1, bot: -0.2, kt: 1.9, kb: 2 },
  { z: POST, w: 0.05, top: 0.34, mid: 0.14, bot: 0.02, kt: 2, kb: 2 },
]);
const RISE = 0.088, LE = 1.95;
const W = tapered({ root: 2.35, tipChord: 1.22, tip: 5.25, last: 4.9, sweep: 0.055, round: 0.3 });
const wingY = (x: number): number => -0.42 + x * RISE;

export const FW190: Airframe = {
  key: 'fw190', insignia: 'balken', scale: 0.98, offset: V(0, 1.2, -3.2), body, post: POST, metal: [0.85, 1.75], girth: 1.18, flex: true,
  wings: [{
    ...W, y: -0.42, le: LE, rise: RISE, thick: 0.135, camber: 0.012, spars: [0.28, 0.7], ribs: ribsAt(0, 4.9, 0.36), taut: true,
    aileron: { x0: 2.9, x1: 4.8, chord: 0.36 }, top: { x: 3.75, f: 0.48, r: 0.46 }, under: { x: 3.75, f: 0.48, r: 0.52 }, sheet: 2048,
  }],
  cockpit: { z: 3.2, half: 0.45, width: 0.29, depth: 0.8 },
  canopy: {
    frame: dark, blown: true, frames: [2.72, 2.95],
    keys: [
      { z: 2.3, w: 0.2, top: 0.66, mid: 0.52, bot: 0.48, kt: 3.2, kb: 2 }, { z: 2.75, w: 0.3, top: 0.99, mid: 0.5, bot: 0.45, kt: 3, kb: 2 },
      { z: 3.2, w: 0.33, top: 1.09, mid: 0.5, bot: 0.45, kt: 2.3, kb: 2 }, { z: 3.8, w: 0.3, top: 1.0, mid: 0.52, bot: 0.46, kt: 2.1, kb: 2 },
      { z: 4.9, w: 0.07, top: 0.66, mid: 0.52, bot: 0.46, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 7.45, y: 0.3, rudderY: 0.16,
    stab: [[0.03, 6.5, 1], [1.0, 6.68], [1.7, 6.88], [1.82, 7.05], [1.83, 7.438, 1], [0.03, 7.438, 1]],
    elev: [[0.05, 7.462, 1], [1.83, 7.462, 1], [1.78, 7.72], [1.5, 7.83], [0.5, 7.92], [0.15, 7.8, 1]],
    fin: [[6.1, 0.45, 1], [6.9, 0.95], [7.3, 1.5], [7.55, 1.64], [POST - 0.012, 1.68, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.68, 1], [POST + 0.25, 1.64], [POST + 0.38, 1.45], [POST + 0.5, 0.7], [POST + 0.46, 0.18], [POST + 0.22, 0]],
  },
  retract: { x: 1.75, y: -1.55, z: 2.15, r: 0.35, top: -0.4, door: pale, third: { y: -0.42, z: 7.2, r: 0.16, top: -0.05 } },
  muzzles: [V(-0.16, 0.62, 0.6), V(0.16, 0.62, 0.6), V(-0.8, wingY(0.8), 1.5), V(0.8, wingY(0.8), 1.5), V(-2.35, wingY(2.35), 1.75), V(2.35, wingY(2.35), 1.75)],
  prop: { radius: 1.65, z: -0.12, blades: 3 },
  side: { z: 5.55, y: 0.05, r: 0.33 },
  paint: {
    seed: 190, tape: [DARK, PALE],
    top: (r) => camo(r, [DARK, MID], 1.35, 0.7, 1), under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: PALE, r: 0.6 });
      r.fill((c) => { c.moveTo(1, 0.34); c.lineTo(5, 0.32); c.lineTo(8.2, 0.1); c.lineTo(8.2, 2); c.lineTo(1, 2); }, { c: DARK });
      speckle(r, [DARK, MID], 150, 0.1, -0.35, 0.4);
      // Black panel that hid the exhaust stains, edged as an eagle's wing.
      r.fill((c) => { c.moveTo(1.6, 0.2); c.lineTo(2.5, 0.22); c.lineTo(3.5, 0.1); c.lineTo(2.95, 0.04); c.lineTo(3.3, -0.06); c.lineTo(2.75, -0.1); c.lineTo(3.05, -0.22); c.lineTo(2.5, -0.24); c.lineTo(2.7, -0.36); c.lineTo(1.6, -0.36); }, { c: SOOT, r: 0.6 });
      panels(r, [2.55, 4.15, 4.75, 6.05, 6.75], [-0.42]);
      r.text('7', 4.5, -0.2, 0.44, YELLOW);
      r.rect(6.15, -0.24, 6.6, -0.12, { c: YELLOW });
    },
    metal: (r) => {
      r.base({ c: MID, r: 0.45 });
      r.rect(0, -3, 3, -0.3, { c: YELLOW, r: 0.5 });
      r.rect(1.5, -0.36, 2, 0.2, { c: SOOT, r: 0.6 });
      panels(r, [1.0, 1.66], [0.3, -0.3]);
    },
    vert: (r) => { r.base({ c: PALE, r: 0.6 }); speckle(r, [DARK, MID], 46, 0.09, 0.1, 1.6); r.rect(POST, -0.2, POST + 0.8, 1.9, { c: YELLOW }); for (let i = 0; i < 9; i++) r.rect(POST + 0.1 + (i % 3) * 0.09, 1.3 - Math.floor(i / 3) * 0.2, POST + 0.13 + (i % 3) * 0.09, 1.44 - Math.floor(i / 3) * 0.2, { c: SOOT }); },
    horiz: (r) => camo(r, [DARK, MID], 1.1, 0.5, 1),
  },
  low: {
    hull: [[0.85, mid], [1.75, 0x2b2d31], [2.55, dark], [3.6, mid], [4.7, dark], [6.0, mid], [7.0, dark]], belly: pale,
    wing: [dark, mid], under: pale, tailplane: dark, fin: 0x9caab2, rudder: [yellow],
  },
  fit: (b) => {
    b.turned([[0.4, 0.32], [0.42, 0.2], [0.47, 0.14], [0.55, 0.2], [0.62, 0.42], [0.645, 0.75], [0.62, 0.9]], mid);
    b.rod(0.41, 0.01, 'inside', 'z', 0, 0, 0.34);
    b.fairing([ // yellow lower cowling
      { z: 0.22, w: 0.4, top: -0.3, mid: -0.42, bot: -0.53, kt: 2, kb: 2 }, { z: 0.6, w: 0.5, top: -0.2, mid: -0.4, bot: -0.652, kt: 2, kb: 2 }, { z: 0.95, w: 0.48, top: -0.2, mid: -0.4, bot: -0.665, kt: 2, kb: 2 },
    ], yellow);
    b.turned(spinner(0.32, 0.6, 0.3), 0x2b2d31, 0, b.props[0]);
    for (let i = 0; i < 12; i++) { // the twelve-bladed cooling fan
      const a = (i * Math.PI) / 6;
      b.strut(V(0.3 * Math.cos(a), 0.3 * Math.sin(a), 0.26), V(0.41 * Math.cos(a + 0.12), 0.41 * Math.sin(a + 0.12), 0.29), 0.012, 'alu', 3.5);
    }
    b.strut(V(0, 0.95, 3.9), V(0, 0.95, 3.95), 0.01, dark);
    b.wire(V(0, 0.94, 3.95), V(0, 1.66, 7.95));
    b.strut(V(0, -0.02, 7.0), V(0, -0.36, 7.2), 0.03, 'steel');
    b.wheel(0, -0.38, 7.22, 0.16, 0x7b8270);
    for (const s of [-1, 1] as const) {
      b.rod(0.024, 0.7, 'gun', 'z', s * 0.16, 0.6, 0.9);
      for (let i = 0; i < 4; i++) b.strut(V(s * 0.54, 0.12 - i * 0.1, 1.72), V(s * 0.63, 0.12 - i * 0.1, 1.9), 0.035, 0x4a3c32, 1.4);
      b.flame(s * 0.62, -0.02, 1.95, 0.4, 0.06);
      b.on(s);
      b.rod(0.034, 0.75, 'gun', 'z', s * 0.8, wingY(0.8), 1.85);
      b.rod(0.03, 0.5, 'gun', 'z', s * 2.35, wingY(2.35), 2.0);
      b.on(0);
    }
  },
};
