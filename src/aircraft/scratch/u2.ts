import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { ring, seams, tapered } from './parts';

/**
 * Lockheed U-2S (1994): 31.4 m span, 19.2 m long. A jet engine with glider's
 * wings: long pods for sensors ahead of them, one pair of wheels in the middle
 * and one at the tail, and stilts to prop up the tips while it taxis.
 */
const POST = 18.1, LE = 7.5, Y = -0.12, RISE = 0.035, SWEEP = 0.085, POD = 4.5;
const BLACK = '#4b535c', DEEP = '#414850', RED = '#d8574a';
const black = 0x4d555e, deep = 0x434a52;
const body = sections([
  { z: 0, w: 0.05, top: -0.14, mid: -0.18, bot: -0.23, kt: 2, kb: 2 },
  { z: 0.8, w: 0.37, top: 0.2, mid: -0.15, bot: -0.52, kt: 2, kb: 2 },
  { z: 2.0, w: 0.56, top: 0.5, mid: -0.08, bot: -0.7, kt: 2, kb: 2 },
  { z: 3.3, w: 0.64, top: 0.72, mid: -0.02, bot: -0.76, kt: 2, kb: 2 },
  { z: 5.0, w: 0.7, top: 0.86, mid: 0, bot: -0.78, kt: 2, kb: 2 },
  { z: 12.0, w: 0.74, top: 0.84, mid: 0.04, bot: -0.76, kt: 2, kb: 2 },
  { z: 15.6, w: 0.6, top: 0.76, mid: 0.12, bot: -0.5, kt: 2, kb: 2 },
  { z: POST, w: 0.44, top: 0.64, mid: 0.2, bot: -0.24, kt: 2, kb: 2 },
]);
const W = tapered({ root: 4.3, tipChord: 1.6, tip: 15.7, last: 15.2, sweep: SWEEP, round: 0.3 });
const wingY = (x: number): number => Y + RISE * x;

export const U2: Airframe = {
  key: 'u2', insignia: 'starGrey', scale: 0.46, offset: V(0, 0.52, -4.5), body, post: POST, metal: [0, 1.5], girth: 1.5, flex: true, modern: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.1, camber: 0.014, spars: [0.24, 0.72], ribs: ribsAt(0, 15.2, 1.0), taut: true, split: true, cuts: [POD],
    aileron: { x0: 9.8, x1: 14.6, chord: 0.5 }, sheet: 2048,
  }],
  cockpit: { z: 3.0, half: 0.5, width: 0.36, depth: 0.8 },
  canopy: {
    frame: deep, frames: [2.45, 2.65, 3.55],
    keys: [
      { z: 1.95, w: 0.16, top: 0.56, mid: 0.42, bot: 0.36, kt: 2.6, kb: 2 }, { z: 2.45, w: 0.37, top: 1.0, mid: 0.5, bot: 0.42, kt: 2.5, kb: 2 },
      { z: 3.0, w: 0.41, top: 1.14, mid: 0.56, bot: 0.46, kt: 2.3, kb: 2 }, { z: 3.6, w: 0.38, top: 1.12, mid: 0.6, bot: 0.52, kt: 2.2, kb: 2 },
      { z: 4.9, w: 0.14, top: 0.9, mid: 0.76, bot: 0.66, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 17.5, y: 0.72, rudderY: 0.95, post: 17.35, thick: 0.13, rake: 0.1,
    stab: [[0.05, 15.4, 1], [4.2, 16.35, 1], [4.4, 16.6], [4.4, 17.46, 1], [0.05, 17.46, 1]],
    elev: [[0.5, 17.54, 1], [4.4, 17.54, 1], [4.3, 17.95], [0.6, 18.3, 1]],
    fin: [[13.6, 0.7, 1], [14.6, 1.1], [16.0, 3.3], [16.6, 3.75], [17.6, 3.78, 1], [17.32, 0.9, 1], [17.32, 0.5, 1], [14, 0.5, 1]],
    rudder: [[17.38, 0.95, 1], [17.66, 3.78, 1], [18.35, 3.65], [18.65, 3.2], [18.55, 1.0, 1]],
  },
  retract: { x: 0.2, y: -1.55, z: 7.6, r: 0.36, top: -0.6, door: deep, leg: 0.07, third: { y: -1.28, z: 15.4, r: 0.16, top: -0.4 }, more: [{ x: 9.4, y: -1.5, z: 9.6, r: 0.2, top: 0.15 }] },
  muzzles: [V(-0.9, 0, 4.5), V(0.9, 0, 4.5)],
  paint: {
    seed: 70, tape: [BLACK, DEEP],
    top: (r, w) => {
      r.base({ c: BLACK, r: 0.78 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { c.moveTo(1, at(1, 0.78)); c.lineTo(9.6, at(9.6, 0.78)); }, 0.04, { c: '#2b3036' });
      for (const f of [0.16, 0.5]) r.line((c) => { c.moveTo(1, at(1, f)); c.lineTo(15, at(15, f)); }, 0.03, { c: '#5c656f' });
    },
    under: (r) => r.base({ c: DEEP, r: 0.78 }),
    flank: (r) => {
      r.base({ c: BLACK, r: 0.78 });
      seams(r, [2.0, 3.9, 5.4, 7.4, 9.6, 11.8, 14.0, 16.0], [-0.35, 0.4]);
      r.text('U.S. AIR FORCE', 13.3, 0.28, 0.27, RED);
    },
    metal: (r) => { r.base({ c: DEEP, r: 0.7 }); },
    vert: (r) => { r.base({ c: BLACK, r: 0.78 }); r.text('BB', 15.95, 2.35, 0.62, RED); r.text('80-1080', 15.75, 1.75, 0.32, RED); },
    horiz: (r) => { r.base({ c: BLACK, r: 0.78 }); seams(r, [1.5, 3], []); },
  },
  low: {
    hull: [[0, deep], [0.8, black], [2.0, deep], [3.3, black], [5, deep], [7.5, black], [10, deep], [12, black], [15.6, deep]], belly: deep,
    wing: [black, 0x565f69], under: deep, tailplane: black, fin: black, rudder: [0x565f69],
  },
  fit: (b) => {
    b.rod(0.42, 0.7, 0x4b4744, 'z', 0, 0.2, POST + 0.3, 0.44); // plain jet pipe: there is no afterburner
    b.rod(0.34, 0.02, 'inside', 'z', 0, 0.2, POST + 0.66);
    b.glow(0, 0.2, POST + 0.67, 0.24);
    b.flame(0, 0.2, POST + 0.66, 1.4, 0.18);
    b.fairing([ // satellite aerial in its teardrop on the back
      { z: 7.4, w: 0.12, top: 0.95, mid: 0.8, bot: 0.7, kt: 2, kb: 2 }, { z: 8.4, w: 0.42, top: 1.62, mid: 1.05, bot: 0.7, kt: 2, kb: 2 }, { z: 9.8, w: 0.42, top: 1.62, mid: 1.05, bot: 0.7, kt: 2, kb: 2 }, { z: 12.2, w: 0.06, top: 0.95, mid: 0.85, bot: 0.7, kt: 2, kb: 2 },
    ], deep);
    b.blob(0.22, 0.16, 0.22, 'glass', 0, -0.72, 2.4); // the pilot's downward-looking sight
    b.strut(V(0, 0.8, 5.9), V(0, 1.25, 6.05), 0.03, deep, 2.4);
    for (const s of [-1, 1] as const) {
      b.fairing([ // cheek intakes
        { z: 4.7, w: 0.2, top: 0.5, mid: 0.06, bot: -0.42, kt: 2.4, kb: 2.4 }, { z: 6.0, w: 0.3, top: 0.56, mid: 0.06, bot: -0.5, kt: 2.4, kb: 2.4 }, { z: 9.4, w: 0.1, top: 0.4, mid: 0.06, bot: -0.3, kt: 2, kb: 2 },
      ], black, s * 0.72);
      b.blob(0.15, 0.38, 0.03, 'inside', s * 0.76, 0.05, 4.7);
      b.on(s);
      const y = wingY(POD) - 0.1, z = LE + POD * SWEEP - 2.6; // sensor pod
      b.fairing([ring(z, 0.05, y), ring(z + 0.8, 0.36, y), ring(z + 2.2, 0.5, y), ring(z + 5.0, 0.5, y), ring(z + 7.4, 0.06, y)], black, s * POD);
      const t = b.at(0, s, 15.5, 0.4, false); // skid under the tip, for when it leans over at the end of the landing
      b.box(0.08, 0.34, 0.9, deep, t.x, t.y - 0.14, t.z);
      b.on(0);
    }
  },
};
