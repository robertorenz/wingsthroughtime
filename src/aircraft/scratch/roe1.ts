import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';
import { airman, plane } from './frames';

/**
 * Roe I Triplane (1909): 6.1 m span, 7 m long. Brown paper, sticks and a nine
 * horsepower motorcycle engine, built in a stable and flown from under a
 * railway arch: the first all-British aircraft to fly.
 */
const LE = 1.2, CHORD = 1.1, HIGH = 1.02, MID = -0.06, LOW = -1.14, POST = 6.1;
const PAPER = '#b48f5e', paper = 0xb48f5e, shade = 0x9d7a4c, wood = 0xb98a55;
const tri = (z: number, w: number, top: number, bot: number) => oval(z, w, top, bot, top - 0.05, 8, 1.05);
const body = sections([tri(1.0, 0.3, -0.08, -0.86), tri(3.2, 0.3, -0.08, -0.84), tri(POST, 0.2, -0.08, -0.5)]);
const wing = { ...straight(CHORD, 2.95, 3.05, 0.04, 0.06), le: LE, ribs: ribsAt(0, 2.95, 0.3), thick: 0.03, camber: 0.05, spars: [0.1, 0.82], sheet: 1024 };

export const ROE1: Airframe = {
  key: 'roe1', insignia: 'rfc', scale: 1.38, offset: V(0, 1.85, -3.6), body, post: POST, metal: [1.0, 1.3], sealed: true,
  wings: [{ ...wing, y: HIGH }, { ...wing, y: MID }, { ...wing, y: LOW }],
  cockpit: { z: 3.15, half: 0.45, width: 0.2, depth: 0.4 },
  tail: { hingeZ: 5.6, y: -0.06, rudderY: 0, post: 6.5, rudder: [[6.52, -0.5, 1], [6.52, 0.42, 1], [7.0, 0.42, 1], [7.0, -0.5, 1]] },
  muzzles: [V(-0.5, 0, 0.9), V(0.5, 0, 0.9)],
  prop: { radius: 1.0, z: 0.42, blades: 4, wood: true },
  paint: {
    seed: 1909, tape: ['#c9a877', '#c09c69'],
    top: (r) => r.base({ c: PAPER, r: 0.6 }), under: (r) => r.base({ c: '#a5824f', r: 0.65 }),
    flank: (r) => { r.base({ c: PAPER, r: 0.6 }); for (let z = 1.6; z < 6; z += 0.72) r.rect(z - 0.018, -1, z + 0.018, 1, { c: '#7d5b34', a: 0.6 }); r.text('BULLSEYE', 4.35, -0.24, 0.22, '#2a1f16'); },
    metal: (r) => r.base({ c: PAPER, r: 0.6 }), vert: (r) => r.base({ c: PAPER, r: 0.6 }), horiz: (r) => r.base({ c: PAPER, r: 0.6 }),
  },
  low: { hull: [[1.0, paper], [2.4, shade], [3.8, paper]], wing: [paper, shade], under: shade, tailplane: paper, fin: paper, rudder: [paper] },
  fit: (b) => {
    // ---- the little V-twin low in the nose, and the belt up to the propeller shaft
    b.rod(0.15, 0.16, 'cylinder', 'x', 0, -0.62, 0.95);
    for (const s of [-1, 1]) { b.strut(V(0, -0.55, 0.95), V(0, -0.28, 0.95 + s * 0.19), 0.07, 'cylinder'); b.strut(V(0, -0.36, 0.95 + s * 0.14), V(0, -0.24, 0.95 + s * 0.22), 0.08, 'gun'); }
    b.rod(0.09, 0.06, 'steel', 'z', 0.14, -0.62, 0.72); b.rod(0.24, 0.06, 'steel', 'z', 0, 0, 0.72);
    for (const d of [-1, 1]) b.strut(V(0.14 + d * 0.08, -0.62, 0.72), V(d * 0.23, 0, 0.72), 0.02, 'leather');
    b.rod(0.035, 0.95, 'steel', 'z', 0, 0, 0.85);
    b.strut(V(0, 0, 1.25), V(0, -0.1, 1.25), 0.03, 'steel');
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.26, -0.12, 0.6), V(s * 0.26, -0.12, 6.45), 0.026, wood, 1.4);
      b.strut(V(s * 0.26, -0.12, 0.6), V(0, -0.82, 1.0), 0.024, wood);
      for (const x of [0.32, 1.65, 2.85]) for (const f of [0.1, 0.82]) for (const i of [0, 1]) b.strut(b.at(i, s, x, f, false), b.at(i + 1, s, x, f, true), 0.018, wood, 1.8);
      for (const [p, q] of [[0.32, 1.65], [1.65, 2.85]]) for (const f of [0.1, 0.82]) for (const i of [0, 1]) { b.wire(b.at(i, s, p, f, false), b.at(i + 1, s, q, f, true)); b.wire(b.at(i, s, q, f, false), b.at(i + 1, s, p, f, true)); }
      // ---- wheels
      b.wheel(s * 0.62, -1.75, 1.75, 0.3, 0xcfc2a0);
      for (const z of [1.3, 2.3]) b.strut(V(s * 0.28, LOW + 0.02, z), V(s * 0.56, -1.75, 1.75), 0.024, wood, 1.5);
      for (const x of [0.4, 1.4]) for (const z of [5.35, 6.05]) for (const [p, q] of [[-0.82, -0.08], [-0.08, 0.66]]) b.strut(V(s * x, p, z), V(s * x, q, z), 0.016, wood, 1.8);
      b.wire(V(s * 1.4, 0.66, 5.4), V(s * 0.4, -0.08, 5.4)); b.wire(V(s * 1.4, -0.82, 5.4), V(s * 0.4, -0.08, 5.4));
      b.strut(V(s * 0.2, -0.12, 6.4), V(0, -0.4, 6.5), 0.018, wood);
    }
    b.strut(V(-0.66, -1.75, 1.75), V(0.66, -1.75, 1.75), 0.022, 'steel');
    // ---- the tail has three wings as well, and helps with the lifting
    for (const y of [-0.82, -0.08, 0.66]) { plane(b, -1.52, 1.52, y, 5.65, 0.92, paper, wood); b.strut(V(-1.52, y, 6.1), V(1.52, y, 6.1), 0.014, wood); }
    b.strut(V(0, -0.55, 6.5), V(0, 0.45, 6.5), 0.022, wood);
    b.wheel(0, -1.25, 5.3, 0.17, 0xcfc2a0); b.strut(V(-0.09, -0.5, 5.0), V(-0.09, -1.25, 5.3), 0.02, wood); b.strut(V(0.09, -0.5, 5.0), V(0.09, -1.25, 5.3), 0.02, wood);
    b.box(0.34, 0.03, 0.72, 'inside', 0, -0.075, 3.15); airman(b, 0, -0.42, 3.25, 0x43484f, 0x5a4a38, true);
  },
};
