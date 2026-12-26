import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, radialPod, seams, spinner, tapered } from './parts';

/**
 * Bristol Blenheim Mk IV (1937): 17.17 m span, 12.98 m long. Built from a newspaper
 * owner's private transport. The long glass nose drops away in front of
 * the pilot, two Mercuries stand close on either side, and one gunner looks out behind.
 */
const POST = 12.1, ENG = 2.2, LE = 3.35, Y = -0.22, RISE = 0.1;
const EARTH = '#75634a', GREEN = '#47563e', SKY = '#adc0b2', CODE = '#a9aca4';
const earth = 0x7b6950, green = 0x4d5c44, sky = 0xb2c5b7;
const body = sections([
  oval(0, 0.24, 0.02, -0.48, -0.22), oval(0.28, 0.42, 0.18, -0.66, -0.2), oval(1.1, 0.54, 0.3, -0.8, -0.16), oval(1.95, 0.6, 0.42, -0.86, -0.1), oval(2.5, 0.64, 0.78, -0.88, -0.02), oval(4.2, 0.66, 0.86, -0.88, 0), oval(6.4, 0.58, 0.8, -0.72, 0.03),
  oval(8.6, 0.4, 0.66, -0.42, 0.1), oval(10.6, 0.2, 0.5, -0.12, 0.18), oval(POST, 0.06, 0.4, 0.08, 0.24),
]);
const W = tapered({ root: 3.35, tipChord: 1.45, tip: 8.58, last: 7.6, sweep: 0.08, round: 0.42 });
const bend = (x: number): number => -RISE * Math.min(x, ENG); // level to the engines, then up
const wingY = (x: number): number => Y + x * RISE + bend(x);
const podY = wingY(ENG) + 0.02, podZ = 1.7;

export const BLENHEIM: Airframe = {
  key: 'blenheim', insignia: 'rafB', scale: 0.79, offset: V(0, 1.3, -4.1), body, post: POST, metal: [0, 1.95], girth: 1.5, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, bend, thick: 0.15, camber: 0.012, spars: [0.27, 0.66], ribs: ribsAt(0, 7.6, 0.55), taut: true, cuts: [ENG],
    aileron: { x0: 4.9, x1: 7.5, chord: 0.46 }, top: { x: 6.2, f: 0.47, r: 0.8 }, under: { x: 6.2, f: 0.47, r: 0.8, kind: 'rafA' }, sheet: 2048,
  }],
  cockpit: { z: 2.75, half: 0.46, width: 0.38, depth: 0.85 },
  canopy: {
    frame: green, frames: [2.2, 2.45, 2.95, 3.45, 3.9],
    keys: [
      { z: 1.85, w: 0.34, top: 0.44, mid: 0.36, bot: 0.3, kt: 3, kb: 2 }, { z: 2.2, w: 0.46, top: 1.04, mid: 0.5, bot: 0.42, kt: 3, kb: 2 },
      { z: 2.75, w: 0.5, top: 1.24, mid: 0.56, bot: 0.48, kt: 2.6, kb: 2 }, { z: 3.5, w: 0.48, top: 1.22, mid: 0.6, bot: 0.52, kt: 2.4, kb: 2 }, { z: 4.1, w: 0.34, top: 1.02, mid: 0.66, bot: 0.58, kt: 2.2, kb: 2 }, { z: 4.6, w: 0.12, top: 0.88, mid: 0.72, bot: 0.66, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 11.35, y: 0.42, rudderY: 0.28, thick: 0.12,
    stab: [[0.03, 9.95, 1], [1.7, 10.15], [2.75, 10.5], [3.0, 10.85], [3.05, 11.335, 1], [0.03, 11.335, 1]],
    elev: [[0.05, 11.365, 1], [3.05, 11.365, 1], [2.9, 11.8], [2.1, 12.05], [0.8, 12.15], [0.2, 12.0, 1]],
    fin: [[10.0, 0.56, 1], [10.8, 1.05], [11.2, 1.75], [11.6, 2.12], [POST - 0.012, 2.22, 1], [POST - 0.012, 0.14, 1]],
    rudder: [[POST + 0.012, 0.02, 1], [POST + 0.012, 2.22, 1], [POST + 0.4, 2.1], [POST + 0.76, 1.6], [POST + 0.88, 0.95], [POST + 0.75, 0.32], [POST + 0.35, 0.02]],
  },
  side: { z: 8.4, y: 0.12, r: 0.44, kind: 'rafA1' },
  retract: { x: ENG, y: -1.9, z: 3.5, r: 0.48, top: -0.4, door: sky, leg: 0.08, third: { y: -0.6, z: 10.7, r: 0.18, top: 0 } },
  muzzles: [V(-3.4, -0.06, 3.2), V(-0.2, -0.95, 0.5)],
  prop: { radius: 1.68, z: podZ - 0.27, x: ENG, y: podY, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 82, tape: [GREEN, SKY],
    top: (r) => camo(r, [GREEN, EARTH], 2.0, -0.6, 1), under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      camo(r, [GREEN, EARTH], 2.0, -0.6, 1); belly(r, body, SKY, 0.2);
      seams(r, [4.6, 5.9, 7.4, 9.4, 11.0], [0.42]);
      r.text('UX', 7.0, 0.1, 0.56, CODE); r.text('N', 9.35, 0.12, 0.52, CODE);
    },
    metal: (r) => { // panes in a cage, with a solid floor
      r.base({ c: '#8fb0bd', r: 0.12, m: 0.2 });
      const bar = { c: GREEN, r: 0.6 };
      for (const v of [-0.3, 0.02, 0.34, 0.68]) r.line((c) => { c.moveTo(0, v * 0.5); c.lineTo(0.4, v * 0.9); c.lineTo(1.96, v); }, 0.045, bar);
      for (const u of [0.26, 0.68, 1.1, 1.52, 1.93]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.045, bar);
      r.rect(0.5, -3, 2.2, -0.3, { c: SKY, r: 0.6 });
    },
    vert: (r) => { camo(r, [GREEN, EARTH], 1.6, 0.6, 1); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(11.3 + i * 0.22, 0.85, 11.52 + i * 0.22, 1.6, { c })); },
    horiz: (r) => camo(r, [GREEN, EARTH], 1.6, 0.6, 1),
  },
  low: {
    hull: [[0, 0x93b3c0], [0.28, 0x86a8b6], [1.1, 0x93b3c0], [1.95, green], [2.5, earth], [4.2, green], [6.4, earth], [8.6, green], [10.6, earth]], belly: sky,
    wing: [green, earth], under: sky, tailplane: green, fin: green, rudder: [earth],
  },
  fit: (b) => {
    b.rod(0.5, 0.14, green, 'y', 0, 0.76, 6.9); // gunner's turret
    b.blob(0.44, 0.46, 0.46, 'glass', 0, 0.86, 6.9);
    b.strut(V(-0.42, 0.95, 6.9), V(0.42, 0.95, 6.9), 0.022, green); b.strut(V(0, 0.84, 6.46), V(0, 1.32, 6.9), 0.022, green);
    for (const x of [-0.07, 0.07]) b.strut(V(x, 1.02, 7.2), V(x, 1.1, 8.1), 0.026, 'gun');
    b.fairing([oval(0.45, 0.06, -0.72, -0.86, -0.8), oval(0.85, 0.17, -0.7, -1.02, -0.86), oval(1.5, 0.05, -0.76, -0.9, -0.84)], 'glass', -0.12); // the gun under the nose
    b.strut(V(0, 0.82, 4.9), V(0, 1.55, 5.0), 0.022, green, 2); b.wire(V(0, 1.53, 5.0), V(0, 2.18, 11.9));
    for (const p of b.props) b.turned(spinner(0.2, 0.36, 0.1), 0x2b2e31, 0, p);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.on(s);
      radialPod(b, x, podY, podZ, 0.96, green, 0x7a5c40);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.35; b.blob(0.1, 0.1, 0.24, green, x + 0.66 * Math.cos(a), podY + 0.66 * Math.sin(a), podZ + 0.55); } // blisters over the valves
      for (const q of [-1, 1]) b.flame(x + q * 0.7, podY - 0.2, podZ + 1.3, 0.45, 0.055);
      const p = b.at(0, s, 8.1, 0.12, true); b.blob(0.07, 0.05, 0.14, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
    const g = b.at(0, -1, 3.4, 0, false); b.rod(0.03, 0.3, 'gun', 'z', g.x, g.y + 0.1, g.z - 0.05);
  },
};
