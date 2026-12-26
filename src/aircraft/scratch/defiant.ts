import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, oval, spinner, tapered } from './parts';

/**
 * Boulton Paul Defiant Mk I (1937): 11.99 m span, 10.77 m long. It looks like a
 * Hurricane with a passenger, and the passenger has all the guns: four in a powered
 * turret behind the pilot, turned forward here and firing over the pilot's head.
 */
const POST = 9.95, LE = 2.3, Y = -0.46, RISE = 0.055, TZ = 5.2;
const EARTH = '#75634a', GREEN = '#47563e', SKY = '#aebda4', CODE = '#a9aca4';
const earth = 0x7b6950, green = 0x4d5c44, sky = 0xb4c2aa;
const body = sections([
  oval(0, 0.34, 0.34, -0.38, 0), oval(0.8, 0.42, 0.43, -0.56, 0, 2.3), oval(2.2, 0.49, 0.55, -0.72, 0, 2.3, 2.5), oval(3.3, 0.54, 0.76, -0.76, 0.02, 2.1, 2.5), oval(4.6, 0.58, 0.84, -0.72, 0.03, 2.2, 2.4), oval(6.0, 0.53, 0.78, -0.62, 0.05, 2.1, 2.3),
  oval(7.8, 0.3, 0.62, -0.34, 0.1), oval(9.2, 0.13, 0.48, -0.08, 0.16), oval(POST, 0.05, 0.4, 0.04, 0.2),
]);
const W = tapered({ root: 2.65, tipChord: 1.25, tip: 6.0, last: 5.2, sweep: 0.07, round: 0.42 });

export const DEFIANT: Airframe = {
  key: 'defiant', insignia: 'rafB', scale: 0.94, offset: V(0, 1.24, -3.8), body, post: POST, metal: [0, 0.06], girth: 1.3, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.16, camber: 0.013, spars: [0.27, 0.66], ribs: ribsAt(0, 5.2, 0.42), taut: true,
    aileron: { x0: 3.5, x1: 5.2, chord: 0.42 }, top: { x: 4.1, f: 0.5, r: 0.66 }, under: { x: 4.1, f: 0.5, r: 0.6, kind: 'rafA' }, sheet: 2048,
  }],
  cockpit: { z: 3.6, half: 0.42, width: 0.3, depth: 0.8 },
  canopy: {
    frame: green, frames: [3.08, 3.28, 3.62, 3.96],
    keys: [
      { z: 2.74, w: 0.17, top: 0.7, mid: 0.56, bot: 0.5, kt: 2.8, kb: 2 }, { z: 3.08, w: 0.32, top: 1.1, mid: 0.58, bot: 0.5, kt: 2.8, kb: 2 },
      { z: 3.6, w: 0.36, top: 1.24, mid: 0.62, bot: 0.54, kt: 2.3, kb: 2 }, { z: 4.15, w: 0.36, top: 1.2, mid: 0.66, bot: 0.58, kt: 2.1, kb: 2 }, { z: 4.55, w: 0.3, top: 1.04, mid: 0.72, bot: 0.62, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 9.2, y: 0.36, rudderY: 0.22,
    stab: [[0.03, 8.0, 1], [1.0, 8.12], [1.75, 8.4], [1.98, 8.8], [2.0, 9.188, 1], [0.03, 9.188, 1]],
    elev: [[0.05, 9.212, 1], [2.0, 9.212, 1], [1.9, 9.58], [1.35, 9.74], [0.5, 9.8], [0.12, 9.66, 1]],
    fin: [[8.1, 0.56, 1], [8.8, 0.95], [9.2, 1.36], [9.55, 1.56], [POST - 0.012, 1.6, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.06, 1], [POST + 0.012, 1.6, 1], [POST + 0.34, 1.52], [POST + 0.68, 1.12], [POST + 0.8, 0.6], [POST + 0.64, 0.12], [POST + 0.25, -0.06]],
  },
  retract: { x: 1.5, y: -1.5, z: 2.5, r: 0.38, top: -0.55, door: sky, third: { y: -0.42, z: 9.0, r: 0.15, top: -0.02 } },
  muzzles: [V(-0.28, 1.5, 3.5), V(0.28, 1.5, 3.5), V(-0.28, 1.36, 3.5), V(0.28, 1.36, 3.5)],
  prop: { radius: 1.7, z: -0.2, blades: 3, tip: 0xc9a227 },
  side: { z: 7.0, y: 0.12, r: 0.42, kind: 'rafA1' },
  paint: {
    seed: 264, tape: [GREEN, SKY],
    top: (r) => camo(r, [GREEN, EARTH], 1.6, 0.6, 2), under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      camo(r, [GREEN, EARTH], 1.6, 0.6, 2); belly(r, body, SKY, 0.28);
      panels(r, [0.4, 1.7, 2.7, 4.5, 6.2, 8.3], [-0.12]);
      r.text('PS', 5.9, 0.02, 0.52, CODE); r.text('A', 7.75, 0.08, 0.48, CODE);
      r.stain(1.6, 0.14, 2.0, -0.05, 0.13, '26,22,16', 0.5);
    },
    metal: (r) => r.base({ c: '#26272a', r: 0.4 }),
    vert: (r) => { camo(r, [GREEN, EARTH], 1.2, 0.5, 1.4); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(9.18 + i * 0.18, 0.6, 9.36 + i * 0.18, 1.3, { c })); },
    horiz: (r) => camo(r, [GREEN, EARTH], 1.2, 0.5),
  },
  low: {
    hull: [[0, earth], [0.8, green], [2.2, earth], [3.3, green], [4.6, earth], [6.0, green], [7.8, earth], [9.2, green]], belly: sky,
    wing: [green, earth], under: sky, tailplane: green, fin: green, rudder: [earth],
  },
  fit: (b) => {
    b.turned(spinner(0.34, 0.62, 0.2), 0x26272a, 0, b.props[0]);
    exhausts(b, 0.7, 6, 0.2, (z) => 0.4 + z * 0.03, 0.16);
    b.fairing([oval(4.0, 0.3, -0.58, -1.02, -0.78, 5), oval(4.6, 0.33, -0.56, -1.05, -0.78, 5), oval(5.6, 0.22, -0.46, -0.78, -0.62, 4)], sky); // radiator
    b.box(0.54, 0.38, 0.02, 'inside', 0, -0.82, 3.995);
    b.fairing([oval(1.3, 0.12, -0.52, -0.74, -0.62, 3), oval(1.8, 0.15, -0.56, -0.86, -0.7, 3), oval(2.7, 0.05, -0.62, -0.76, -0.7)], sky); // carburettor intake
    // ---- the turret: a drum in the back of the fuselage, a glass dome, and two pairs of Brownings
    b.rod(0.55, 0.2, green, 'y', 0, 0.88, TZ);
    b.blob(0.5, 0.54, 0.52, 'glass', 0, 1.06, TZ);
    b.rod(0.5, 0.05, 0x2b2e31, 'y', 0, 1.0, TZ);
    for (const a of [-0.6, 0, 0.6]) b.strut(V(Math.sin(a) * 0.5, 1.0, TZ - Math.cos(a) * 0.5), V(Math.sin(a) * 0.26, 1.52, TZ - Math.cos(a) * 0.26), 0.02, 0x3b4238);
    b.strut(V(0, 1.6, TZ - 0.05), V(0, 1.02, TZ + 0.52), 0.022, 0x3b4238);
    b.blob(0.13, 0.15, 0.14, 0x5a3820, 0, 1.22, TZ + 0.05); // the gunner
    for (const s of [-1, 1] as const) {
      b.box(0.12, 0.3, 0.42, 0x3b4238, s * 0.28, 1.3, TZ - 0.42);
      for (const y of [1.22, 1.36]) b.strut(V(s * 0.28, y, TZ - 0.4), V(s * 0.28, y + 0.14, TZ - 1.6), 0.028, 'gun');
    }
    b.fairing([oval(5.72, 0.36, 1.18, 0.7, 0.8, 2.2), oval(6.3, 0.32, 1.08, 0.66, 0.76, 2.2), oval(7.8, 0.08, 0.66, 0.5, 0.56)], green); // folds down to let the guns swing round
    b.strut(V(0, -0.6, 6.4), V(0, -1.0, 6.5), 0.02, sky, 2); b.wire(V(0, -0.98, 6.5), V(0, -0.1, 9.6)); // the wireless hangs underneath
    for (const s of [-1, 1] as const) {
      b.on(s);
      b.blob(0.1, 0.07, 0.03, 'glass', s * 3.3, Y + 3.3 * RISE, LE + 0.26);
      const p = b.at(0, s, 5.6, 0.2, true); b.blob(0.05, 0.04, 0.09, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
