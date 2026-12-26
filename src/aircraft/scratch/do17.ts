import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, radialPod, seams, spinner, tapered } from './parts';

/**
 * Dornier Do 17 Z-2 (1939): 18 m span, 15.8 m long. The Flying Pencil: a body as
 * thin as a stick from the wing back, two fins, and in front of it all a
 * great glass head where the whole crew of four sits together.
 */
const POST = 15.0, ENG = 2.85, LE = 3.95, Y = 0.36, RISE = 0.035, FIN = 3.0;
const DARK = '#3d4a40', GREEN = '#4d5d47', SKY = '#9db6bf', RED = '#c03a2c', PALE = '#cfd2c8';
const dark = 0x434f45, green = 0x55654e, sky = 0xa3bcc5;
const body = sections([
  oval(0, 0.26, -0.04, -0.62, -0.32), oval(0.3, 0.5, 0.26, -0.88, -0.28), oval(1.0, 0.66, 0.6, -1.08, -0.16), oval(2.0, 0.72, 0.8, -1.2, -0.08), oval(3.5, 0.72, 0.84, -1.2, -0.04), oval(4.2, 0.7, 0.84, -0.86, 0), oval(6.6, 0.6, 0.78, -0.64, 0.06),
  oval(9.4, 0.42, 0.7, -0.34, 0.18), oval(12.4, 0.26, 0.62, -0.02, 0.3), oval(POST, 0.12, 0.54, 0.2, 0.37),
]);
const W = tapered({ root: 3.85, tipChord: 1.95, tip: 9, last: 7.9, sweep: 0.075, round: 0.42 });
const podY = Y + ENG * RISE - 0.2, podZ = 2.35;

export const DO17: Airframe = {
  key: 'do17', insignia: 'balken', scale: 0.75, offset: V(0, 1.3, -4.8), body, post: POST, metal: [0, 1.25], girth: 1.75, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.27, 0.66], ribs: ribsAt(0, 7.9, 0.58), taut: true, cuts: [ENG],
    aileron: { x0: 4.9, x1: 7.8, chord: 0.52 }, top: { x: 6.4, f: 0.48, r: 0.72 }, under: { x: 6.4, f: 0.48, r: 0.85 }, sheet: 2048,
  }],
  cockpit: { z: 2.1, half: 0.46, width: 0.46, depth: 0.85, abreast: 0.25 },
  crew: [{ z: 3.25, half: 0.4, width: 0.42, depth: 0.85 }],
  canopy: {
    frame: dark, frames: [1.35, 1.65, 2.15, 2.65, 3.15, 3.65, 4.0],
    keys: [
      { z: 0.95, w: 0.38, top: 0.62, mid: 0.4, bot: 0.32, kt: 3, kb: 2 }, { z: 1.35, w: 0.54, top: 1.1, mid: 0.46, bot: 0.38, kt: 3, kb: 2 },
      { z: 2.0, w: 0.61, top: 1.3, mid: 0.52, bot: 0.44, kt: 2.8, kb: 2 }, { z: 3.4, w: 0.6, top: 1.34, mid: 0.56, bot: 0.48, kt: 2.7, kb: 2 }, { z: 4.0, w: 0.46, top: 1.2, mid: 0.6, bot: 0.52, kt: 2.4, kb: 2 }, { z: 4.4, w: 0.24, top: 0.92, mid: 0.66, bot: 0.58, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 14.35, y: 0.48, rudderY: 0.6, post: 14.55, twin: FIN, thick: 0.13,
    stab: [[0.05, 12.75, 1], [2.9, 13.0, 1], [2.95, 13.2], [2.95, 14.33, 1], [0.05, 14.33, 1]],
    elev: [[0.2, 14.37, 1], [2.84, 14.37, 1], [2.8, 14.8], [2.5, 14.95], [0.6, 15.05, 1]],
    fin: [[12.95, 0.48, 1], [13.15, 1.15], [13.6, 1.62], [14.1, 1.8], [14.52, 1.82, 1], [14.52, 0.48, 1]],
    keel: [[12.95, 0.48, 1], [14.52, 0.48, 1], [14.52, -0.42, 1], [14.0, -0.38], [13.3, -0.02]],
    rudder: [[14.58, -0.42, 1], [14.58, 1.82, 1], [15.0, 1.72], [15.4, 1.3], [15.55, 0.68], [15.4, 0.05], [15.0, -0.35]],
  },
  side: { z: 9.0, y: 0.18, r: 0.42 },
  retract: { x: ENG, y: -2.05, z: 4.6, r: 0.55, top: -0.4, door: sky, leg: 0.09, third: { y: -0.75, z: 13.2, r: 0.22, top: 0.05 } },
  muzzles: [V(0.26, 0.72, 0.5), V(0, -0.35, -0.5)],
  prop: { radius: 1.65, z: podZ - 0.28, x: ENG, y: podY, blades: 3, tip: 0xd9b13a },
  paint: {
    seed: 1160, tape: [DARK, SKY],
    top: (r) => camo(r, [DARK, GREEN], 2.0, 0.9, 1), under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      camo(r, [DARK, GREEN], 2.0, 0.9, 1); belly(r, body, SKY, 0.3);
      seams(r, [4.4, 6.0, 7.6, 10.4, 12.2], [0.44]);
      r.text('F1', 7.7, 0.18, 0.54, PALE); r.text('D', 9.6, 0.2, 0.48, RED); r.text('T', 10.1, 0.21, 0.46, PALE);
    },
    metal: (r) => {
      r.base({ c: '#86a8b6', r: 0.12, m: 0.2 });
      const bar = { c: DARK, r: 0.6 };
      for (const v of [-0.95, -0.62, -0.3, 0, 0.3, 0.6, 0.92]) r.line((c) => { c.moveTo(0, v * 0.45); c.lineTo(0.5, v); c.lineTo(1.3, v * 1.12); }, 0.042, bar);
      for (const u of [0.24, 0.56, 0.9, 1.22]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.042, bar);
      r.rect(0.9, -3, 1.5, -0.75, { c: SKY, r: 0.6 });
    },
    vert: (r) => camo(r, [DARK, GREEN], 1.5, 0.6, 1),
    horiz: (r) => camo(r, [DARK, GREEN], 1.6, 0.6, 1),
  },
  low: {
    hull: [[0, 0x93b3c0], [0.3, 0x86a8b6], [1.0, 0x93b3c0], [1.4, dark], [2.0, green], [3.5, dark], [6.6, green], [9.4, dark], [12.4, green]], belly: sky,
    wing: [dark, green], under: sky, tailplane: green, fin: dark, rudder: [green],
  },
  fit: (b) => {
    b.strut(V(0, -0.35, 0.1), V(0, -0.38, -0.55), 0.03, 'gun'); // one through the nose, one through the windscreen
    b.rod(0.03, 0.8, 'gun', 'z', 0.26, 0.76, 0.85);
    for (const s of [-1, 1]) b.strut(V(s * 0.2, 1.06, 4.15), V(s * 0.26, 1.24, 5.1), 0.028, 'gun');
    b.strut(V(0, -0.98, 3.9), V(0, -1.08, 4.8), 0.028, 'gun'); // and one aft, below
    b.box(0.6, 0.24, 0.04, 'glass', 0, -0.98, 3.95, 0.5);
    b.strut(V(0, 0.84, 5.2), V(0, 1.6, 5.3), 0.025, dark, 2); b.wire(V(0, 1.58, 5.3), V(0, 0.6, 14.0));
    for (const p of b.props) b.turned(spinner(0.24, 0.42, 0.12), 0x2b2e31, 0, p);
    for (const s of [-1, 1] as const) {
      b.on(s);
      radialPod(b, s * ENG, podY, podZ, 1.02, dark, 0x4b5648);
      for (const q of [-1, 1]) { b.rod(0.07, 0.6, 0x4a3c32, 'z', s * ENG + q * 0.68, podY - 0.22, podZ + 1.35); b.flame(s * ENG + q * 0.7, podY - 0.22, podZ + 1.7, 0.45, 0.055); }
      b.box(0.24, 0.18, 0.7, dark, s * ENG, podY + 0.74, podZ + 0.85);
      const p = b.at(0, s, 8.5, 0.12, true); b.blob(0.07, 0.05, 0.14, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
