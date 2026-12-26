import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, oval, spinner, tapered } from './parts';

/**
 * Yakovlev Yak-9T (1943): 9.74 m span, 8.66 m long. The tank-hunting version of
 * the most numerous Yak: a 37 mm cannon as long as the engine pokes out through the
 * spinner, and the pilot sits further back to make room for it.
 */
const POST = 7.7, LE = 1.85, Y = -0.45, RISE = 0.09;
const GREEN = '#66734a', BROWN = '#7d6b4b', BLUE = '#a4c0cf', RED = '#b22a20', WHITE = '#ece9df';
const green = 0x6c7950, brown = 0x837151, blue = 0xa4c0cf, red = 0xb22a20;
const body = sections([
  oval(0, 0.31, 0.3, -0.36, 0), oval(0.7, 0.38, 0.4, -0.52, 0, 2.2), oval(1.9, 0.41, 0.46, -0.6, 0, 2.3), oval(3.2, 0.43, 0.53, -0.63, 0, 2.1, 2.4), oval(4.4, 0.39, 0.58, -0.56, 0.02, 2, 2.4),
  oval(5.6, 0.27, 0.49, -0.37, 0.06), oval(6.8, 0.14, 0.39, -0.15, 0.12), oval(POST, 0.045, 0.31, 0.02, 0.16),
]);
const W = tapered({ root: 2.5, tipChord: 1.1, tip: 4.87, last: 4.15, sweep: 0.11, round: 0.45 });

export const YAK9: Airframe = {
  key: 'yak9', insignia: 'soviet', scale: 1.1, offset: V(0, 1.24, -3.3), body, post: POST, metal: [0, 1.9], girth: 1.12, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.26, 0.66], ribs: ribsAt(0, 4.15, 0.38), taut: true,
    aileron: { x0: 2.5, x1: 4.15, chord: 0.35 }, under: { x: 3.3, f: 0.46, r: 0.5 }, sheet: 2048,
  }],
  cockpit: { z: 3.85, half: 0.44, width: 0.28, depth: 0.78 },
  canopy: {
    frame: green, frames: [3.34, 3.52, 4.12],
    keys: [
      { z: 3.0, w: 0.17, top: 0.55, mid: 0.42, bot: 0.38, kt: 2.8, kb: 2 }, { z: 3.34, w: 0.29, top: 0.93, mid: 0.42, bot: 0.38, kt: 2.7, kb: 2 },
      { z: 3.8, w: 0.33, top: 1.06, mid: 0.44, bot: 0.39, kt: 2.2, kb: 2 }, { z: 4.3, w: 0.31, top: 1.01, mid: 0.45, bot: 0.4, kt: 2, kb: 2 },
      { z: 4.85, w: 0.2, top: 0.8, mid: 0.47, bot: 0.42, kt: 2, kb: 2 }, { z: 5.3, w: 0.06, top: 0.58, mid: 0.49, bot: 0.44, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 7.1, y: 0.32, rudderY: 0.2,
    stab: [[0.03, 6.2, 1], [0.8, 6.36], [1.4, 6.56], [1.68, 6.82], [1.72, 7.088, 1], [0.03, 7.088, 1]],
    elev: [[0.05, 7.112, 1], [1.72, 7.112, 1], [1.6, 7.42], [1.1, 7.56], [0.5, 7.62], [0.14, 7.5, 1]],
    fin: [[5.7, 0.44, 1], [6.4, 0.66], [6.85, 1.15], [7.25, 1.48], [POST - 0.012, 1.56, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.02, 1], [POST + 0.012, 1.56, 1], [POST + 0.27, 1.49], [POST + 0.5, 1.18], [POST + 0.6, 0.74], [POST + 0.52, 0.26], [POST + 0.26, 0]],
  },
  retract: { x: 1.35, y: -1.3, z: 2.05, r: 0.33, top: -0.42, door: blue, third: { y: -0.42, z: 6.7, r: 0.14, top: -0.05 } },
  muzzles: [V(0, 0, -0.95), V(0.14, 0.4, 0.6)],
  prop: { radius: 1.5, z: -0.2, blades: 3, tip: 0xc9a227 },
  side: { z: 5.35, y: 0.06, r: 0.34 },
  rudderMark: { z: 7.6, y: 0.86, r: 0.28 },
  paint: {
    seed: 937, tape: [GREEN, BLUE],
    top: (r) => camo(r, [GREEN, BROWN], 1.45, -0.55, 2), under: (r) => r.base({ c: BLUE, r: 0.55 }),
    flank: (r) => {
      camo(r, [GREEN, BROWN], 1.45, -0.55, 2); belly(r, body, BLUE, 0.34);
      panels(r, [2.5, 4.7], [0.2]);
      r.text('38', 4.35, -0.14, 0.46, WHITE);
      r.rect(6.15, -2, 6.4, 2, { c: WHITE, r: 0.55 });
      for (let i = 0; i < 7; i++) r.fill((c) => { for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.024 : 0.06; c.lineTo(2.62 + i * 0.15 + q * Math.cos(a), 0.3 + q * Math.sin(a)); } }, { c: RED });
      r.stain(1.9, 0.12, 1.9, 0, 0.12, '26,22,16', 0.5);
    },
    metal: (r) => { camo(r, [GREEN, BROWN], 1.45, -0.55, 2, 0.5); belly(r, body, BLUE, 0.34); panels(r, [0.62, 1.86], [0.24]); },
    vert: (r) => camo(r, [GREEN, BROWN], 1.1, 0.5, 2),
    horiz: (r) => camo(r, [GREEN, BROWN], 1.1, 0.5, 2),
  },
  low: {
    hull: [[0, green], [0.7, brown], [1.9, green], [3.2, brown], [4.4, green], [5.6, brown], [6.8, green]], belly: blue,
    wing: [green, brown], under: blue, tailplane: green, fin: brown, rudder: [green],
  },
  fit: (b) => {
    b.turned(spinner(0.3, 0.54, 0.2), red, 0, b.props[0]);
    b.rod(0.05, 0.95, 'gun', 'z', 0, 0, -0.8, 0.055); b.rod(0.062, 0.12, 'steel', 'z', 0, 0, -1.2); // the 37 mm
    exhausts(b, 0.66, 6, 0.18, (z) => 0.37 + z * 0.03, 0.17);
    b.fairing([oval(0.5, 0.16, -0.36, -0.62, -0.5, 3), oval(0.95, 0.22, -0.4, -0.74, -0.56, 3), oval(1.9, 0.08, -0.5, -0.64, -0.57, 2)], blue); // oil cooler under the engine
    b.box(0.26, 0.18, 0.02, 'inside', 0, -0.5, 0.49);
    b.fairing([oval(3.3, 0.24, -0.5, -0.9, -0.68, 4), oval(3.9, 0.27, -0.48, -0.95, -0.68, 4), oval(5.2, 0.16, -0.36, -0.64, -0.5, 3)], blue); // radiator under the cockpit
    b.box(0.4, 0.3, 0.02, 'inside', 0, -0.7, 3.29);
    b.fairing([oval(0.6, 0.03, 0.42, 0.3), oval(1.1, 0.07, 0.5, 0.34), oval(2.4, 0.03, 0.5, 0.36)], brown, 0.14);
    b.rod(0.022, 0.4, 'gun', 'z', 0.14, 0.4, 0.55);
    b.strut(V(-3.8, Y + 3.8 * RISE, LE + 0.7), V(-3.8, Y + 3.8 * RISE, LE + 0.1), 0.014, 'steel');
    b.strut(V(0, 0.62, 5.0), V(0, 1.2, 5.1), 0.015, 'steel'); b.wire(V(0, 1.19, 5.1), V(0, 1.54, 7.6));
    for (const s of [-1, 1] as const) {
      b.on(s);
      const p = b.at(0, s, 4.5, 0.2, true); b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
