import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, spinner, tapered } from './parts';

/**
 * Lavochkin La-5FN (1943): 9.8 m span, 8.67 m long. A wooden fighter saved by a
 * big round engine. Told from the La-7 that followed it by the long air intake
 * on top of the cowling and the oil cooler hanging under its chin.
 */
const POST = 7.95, LE = 1.75, Y = -0.42, RISE = 0.075;
const GREEN = '#55643f', DARK = '#353c34', BLUE = '#a0bccd', WHITE = '#eceade';
const green = 0x5b6a45, dark = 0x3b423a, blue = 0xa0bccd, red = 0xb3281f;
const body = sections([
  oval(0, 0.52, 0.52, -0.52), oval(0.25, 0.62, 0.62, -0.63), oval(1.4, 0.64, 0.65, -0.67), oval(2.4, 0.56, 0.6, -0.68, 0, 2.1), oval(3.6, 0.46, 0.6, -0.6, 0, 2, 2.2), oval(5.2, 0.33, 0.52, -0.4, 0.05), oval(6.8, 0.18, 0.42, -0.16, 0.12), oval(POST, 0.05, 0.36, 0.06, 0.2),
]);
const W = tapered({ root: 2.45, tipChord: 1.15, tip: 4.9, last: 4.25, sweep: 0.12, round: 0.42 });

export const LA5: Airframe = {
  key: 'la5', insignia: 'soviet', scale: 1.08, offset: V(0, 1.24, -3.0), body, post: POST, metal: [0, 1.5], girth: 1.2, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.26, 0.66], ribs: ribsAt(0, 4.25, 0.38), taut: true,
    aileron: { x0: 2.6, x1: 4.2, chord: 0.34 }, under: { x: 3.4, f: 0.47, r: 0.5 }, sheet: 2048,
  }],
  cockpit: { z: 3.75, half: 0.44, width: 0.29, depth: 0.8 },
  canopy: {
    frame: dark, frames: [3.2, 3.42, 4.05],
    keys: [oval(2.75, 0.18, 0.62, 0.48, 0.54, 2.8, 2), oval(3.2, 0.31, 1.0, 0.48, 0.54, 2.7, 2), oval(3.7, 0.35, 1.13, 0.5, 0.56, 2.2, 2), oval(4.3, 0.31, 1.04, 0.5, 0.56, 2, 2), oval(5.3, 0.08, 0.62, 0.48, 0.52, 2, 2)],
  },
  tail: {
    hingeZ: 7.35, y: 0.34, rudderY: 0.22,
    stab: [[0.03, 6.4, 1], [0.9, 6.55], [1.45, 6.8], [1.7, 7.05], [1.74, 7.338, 1], [0.03, 7.338, 1]],
    elev: [[0.05, 7.362, 1], [1.74, 7.362, 1], [1.62, 7.66], [1.1, 7.82], [0.5, 7.86], [0.14, 7.74, 1]],
    fin: [[5.9, 0.44, 1], [6.8, 0.75], [7.3, 1.3], [7.65, 1.62], [POST - 0.012, 1.68, 1], [POST - 0.012, 0.12, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.68, 1], [POST + 0.28, 1.6], [POST + 0.55, 1.25], [POST + 0.64, 0.75], [POST + 0.54, 0.28], [POST + 0.28, 0]],
  },
  retract: { x: 1.4, y: -1.42, z: 1.95, r: 0.34, top: -0.45, door: blue, third: { y: -0.45, z: 7.2, r: 0.14, top: 0 } },
  muzzles: [V(-0.27, 0.6, 0.05), V(0.27, 0.6, 0.05)],
  prop: { radius: 1.55, z: -0.14, blades: 3, tip: 0xd8b23c },
  side: { z: 5.85, y: 0.08, r: 0.33 },
  paint: {
    seed: 43, tape: [GREEN, BLUE],
    top: (r) => camo(r, [GREEN, DARK], 1.5, 0.6, 1), under: (r) => r.base({ c: BLUE, r: 0.55 }),
    flank: (r) => {
      camo(r, [GREEN, DARK], 1.5, 0.6, 1); belly(r, body, BLUE, 0.3);
      panels(r, [2.4, 3.2, 4.9], [0.2]);
      r.text('15', 4.4, -0.16, 0.58, WHITE);
      r.stain(1.6, -0.16, 1.8, 0, 0.15, '22,19,15', 0.55);
    },
    metal: (r) => { camo(r, [GREEN, DARK], 1.5, 0.6, 1, 0.45); belly(r, body, BLUE, 0.3); r.rect(-0.2, -3, 0.3, 3, { c: GREEN, r: 0.45 }); panels(r, [0.3, 1.32], [0]); },
    vert: (r) => { camo(r, [GREEN, DARK], 1.2, 0.5, 1); r.rect(5, 1.36, 9, 2, { c: WHITE, r: 0.5 }); },
    horiz: (r) => camo(r, [GREEN, DARK], 1.2, 0.5, 1),
  },
  rudderMark: { z: 7.95, y: 0.8, r: 0.3 },
  low: {
    hull: [[0, green], [0.25, dark], [1.4, green], [2.4, dark], [3.6, green], [5.2, dark], [6.8, green]], belly: blue,
    wing: [green, dark], under: blue, tailplane: green, fin: dark, rudder: [green],
  },
  fit: (b) => {
    b.turned(spinner(0.3, 0.6, 0.12), red, 0, b.props[0]);
    b.rod(0.53, 0.04, 0x3a3f43, 'z', 0, 0, 0.06); // shutters behind the propeller
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; b.strut(V(0.3 * Math.cos(a), 0.3 * Math.sin(a), 0.035), V(0.5 * Math.cos(a), 0.5 * Math.sin(a), 0.035), 0.012, 'steel'); }
    b.fairing([oval(0.12, 0.15, 0.82, 0.5, 0.66, 3), oval(0.8, 0.19, 0.87, 0.52, 0.68, 3), oval(1.9, 0.17, 0.82, 0.5, 0.66, 2.6), oval(2.75, 0.05, 0.66, 0.5, 0.58)], dark); // the intake that marks an FN
    b.box(0.26, 0.16, 0.02, 'inside', 0, 0.69, 0.115);
    b.fairing([oval(0.95, 0.25, -0.5, -0.9, -0.7, 3), oval(1.4, 0.28, -0.5, -0.95, -0.7, 3), oval(2.5, 0.1, -0.5, -0.74, -0.62, 2)], blue); // oil cooler
    b.box(0.4, 0.26, 0.02, 'inside', 0, -0.73, 0.94);
    b.strut(V(0, 0.6, 4.9), V(0, 1.2, 5.0), 0.016, 'steel'); b.wire(V(0, 1.19, 5.0), V(0, 1.66, 7.9));
    for (const s of [-1, 1] as const) {
      b.fairing([oval(0.5, 0.03, 0.62, 0.5), oval(1.0, 0.08, 0.68, 0.5), oval(2.2, 0.03, 0.6, 0.5)], dark, s * 0.27); // over the cannon
      b.rod(0.03, 0.5, 'gun', 'z', s * 0.27, 0.6, 0.35);
      for (let i = 0; i < 5; i++) b.strut(V(s * 0.6, -0.28 + i * 0.1, 1.42), V(s * 0.68, -0.3 + i * 0.1, 1.62), 0.032, 0x4a3c32, 1.4);
      b.flame(s * 0.7, -0.1, 1.72, 0.4, 0.05);
      b.on(s);
      const p = b.at(0, s, 4.5, 0.2, true); b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
