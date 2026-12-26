import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, oval, spinner, tapered } from './parts';

/**
 * Bell P-39N Airacobra (1943): 10.4 m span, 9.2 m long. The engine sits behind
 * the pilot, so that a 37 mm cannon can fire through the propeller hub; you get
 * in by a door like a car's. In the olive and red stars of the Soviet Guards.
 */
const POST = 8.4;
const OLIVE = '#5c6545', GREY = '#9aa3a4', WHITE = '#e9e6dc', RED = '#b3261d', INK = '#1c1d1a';
const olive = 0x646d4c, shade = 0x586142, grey = 0xa0a8a9, white = 0xe9e6dc, red = 0xb3261d;
const body = sections([
  oval(0, 0.29, 0.29, -0.29), oval(0.6, 0.37, 0.36, -0.4, 0), oval(1.7, 0.43, 0.45, -0.54, 0), oval(2.8, 0.46, 0.56, -0.62, 0, 2.1, 2.3), oval(4.2, 0.46, 0.66, -0.62, 0, 2, 2.3),
  oval(5.6, 0.36, 0.54, -0.5, 0.02), oval(7.1, 0.2, 0.36, -0.26, 0.06), oval(POST, 0.05, 0.22, -0.02, 0.1),
]);
const W = tapered({ root: 2.62, tipChord: 1.22, tip: 5.18, last: 4.5, sweep: 0.1, round: 0.42 });

export const P39: Airframe = {
  key: 'p39', insignia: 'soviet', scale: 1.02, offset: V(0, 1.2, -3.5), body, post: POST, metal: [0, 1.4], girth: 1.2, flex: true,
  wings: [{
    ...W, y: -0.42, le: 2.35, rise: 0.07, thick: 0.13, camber: 0.01, spars: [0.28, 0.68], ribs: ribsAt(0, 4.5, 0.42), taut: true,
    aileron: { x0: 2.9, x1: 4.5, chord: 0.36 }, top: { x: 3.75, f: 0.48, r: 0.0001 }, under: { x: 3.75, f: 0.48, r: 0.56 }, sheet: 2048,
  }],
  cockpit: { z: 3.15, half: 0.46, width: 0.3, depth: 0.85 },
  canopy: {
    frame: olive, frames: [2.55, 3.55, 4.05],
    keys: [
      oval(2.05, 0.2, 0.56, 0.42, 0.46, 2.6, 2), oval(2.55, 0.33, 0.98, 0.4, 0.46, 2.6, 2), oval(3.15, 0.36, 1.12, 0.42, 0.48, 2.4, 2),
      oval(3.75, 0.34, 1.1, 0.46, 0.54, 2.2, 2), oval(4.6, 0.2, 0.84, 0.56, 0.62, 2, 2),
    ],
  },
  tail: {
    hingeZ: 7.75, y: 0.2, rudderY: 0.2, thick: 0.07,
    stab: [[0.04, 6.9, 1], [1.0, 7.05], [1.7, 7.25], [1.94, 7.5], [1.98, 7.735, 1], [0.04, 7.735, 1]],
    elev: [[0.06, 7.765, 1], [1.98, 7.765, 1], [1.86, 8.02], [1.4, 8.16], [0.5, 8.2], [0.16, 8.05, 1]],
    fin: [[6.9, 0.36, 1], [7.4, 0.8], [7.8, 1.3], [8.12, 1.52], [POST - 0.012, 1.56, 1], [POST - 0.012, 0.06, 1]],
    rudder: [[POST + 0.012, 0.0, 1], [POST + 0.012, 1.56, 1], [POST + 0.28, 1.48], [POST + 0.56, 1.15], [POST + 0.62, 0.65], [POST + 0.48, 0.2], [POST + 0.2, 0.0]],
  },
  side: { z: 6.15, y: 0.03, r: 0.3 },
  retract: { x: 1.7, y: -1.42, z: 3.9, r: 0.33, top: -0.4, door: grey, leg: 0.05, third: { y: -1.46, z: 1.1, r: 0.25, top: -0.3 } },
  muzzles: [V(0, 0, -1.0), V(-0.14, 0.4, 0.5), V(0.14, 0.4, 0.5)],
  prop: { radius: 1.58, z: -0.2, blades: 3, tip: 0xd8b23c },
  paint: {
    seed: 39, tape: [OLIVE, GREY],
    top: (r) => r.base({ c: OLIVE, r: 0.62 }), under: (r) => r.base({ c: GREY, r: 0.6 }),
    flank: (r) => {
      r.base({ c: OLIVE, r: 0.62 });
      belly(r, body, GREY, 0.18);
      panels(r, [1.9, 4.6, 5.4, 6.7], [-0.2]);
      r.line((c) => c.roundRect(2.72, -0.42, 0.98, 0.98, 0.12), 0.016, { c: INK, a: 0.85 }); // the car door
      r.text('100', 5.05, -0.16, 0.44, WHITE);
      for (let i = 0; i < 24; i++) { // a star for each victory
        const u = 1.55 + (i % 8) * 0.15, v = 0.2 - Math.floor(i / 8) * 0.15;
        r.fill((c) => { for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.026 : 0.062; c.lineTo(u + q * Math.cos(a), v + q * Math.sin(a)); } }, { c: WHITE });
      }
    },
    metal: (r) => { r.base({ c: OLIVE, r: 0.55 }); belly(r, body, GREY, 0.18); panels(r, [0.06, 1.36], [0.12]); },
    vert: (r) => { r.base({ c: OLIVE, r: 0.62 }); r.rect(6, 1.22, 10, 2, { c: RED, r: 0.55 }); r.fill((c) => { for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.12 : 0.3; c.lineTo(8.34 + q * Math.cos(a), 0.74 + q * Math.sin(a)); } }, { c: RED }); },
    horiz: (r) => r.base({ c: OLIVE, r: 0.62 }),
  },
  low: {
    hull: [[0, olive], [1.7, shade], [2.8, olive], [4.2, shade], [5.6, olive], [7.1, shade]], belly: grey,
    wing: [olive, shade], under: grey, tailplane: olive, fin: olive, rudder: [red],
  },
  fit: (b) => {
    b.turned(spinner(0.3, 0.62, 0.2), white, 0, b.props[0]);
    b.rod(0.045, 0.6, 'gun', 'z', 0, 0, -0.72); // the cannon in the hub
    exhausts(b, 4.35, 6, 0.17, (z) => 0.46 - (z - 4.3) * 0.055, 0.2); // behind the cockpit
    b.fairing([oval(4.35, 0.13, 1.08, 0.72, 0.9, 2.4), oval(4.8, 0.13, 1.02, 0.6, 0.8), oval(5.9, 0.04, 0.6, 0.44, 0.52)], olive); // carburettor scoop
    b.box(0.2, 0.2, 0.02, 'inside', 0, 0.94, 4.345);
    b.strut(V(0, 0.98, 4.9), V(0, 1.4, 5.0), 0.018, 'steel'); b.wire(V(0, 1.38, 5.0), V(0, 1.52, 8.2));
    for (const s of [-1, 1] as const) {
      b.rod(0.026, 0.7, 'gun', 'z', s * 0.14, 0.38, 0.85);
      b.box(0.3, 0.15, 0.03, 'inside', s * 0.72, -0.38, 2.42); // radiator slots at the wing roots
      b.on(s);
      const p = b.at(0, s, 4.7, 0.2, true);
      b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
