import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { lozenge, oval, ring, tapered } from './parts';

/**
 * Fokker D.VIII (1918): 8.4 m span, 5.9 m long. One thick wooden wing on struts
 * above the pilot's head and not a bracing wire anywhere. The fuselage wears
 * printed lozenge cloth, the tail the stripes of Jagdstaffel 6.
 */
const POST = 5.05, HIGH = 0.98, LE = 0.72;
const GREEN = '#4b563a', WHITE = '#e9e4d6', INK = '#1b1a1c', RED = '#a3301f';
const green = 0x525e40, dark = 0x465137, white = 0xe9e4d6, black = 0x1b1a1c;
const body = sections([
  ring(0.4, 0.46), oval(0.85, 0.44, 0.47, -0.48, 0, 2.2, 3), oval(1.4, 0.4, 0.47, -0.48, 0.06, 2.8, 8), oval(2.3, 0.37, 0.47, -0.45, 0.08, 2.6, 10), oval(3.4, 0.24, 0.35, -0.32, 0.08, 3, 10), oval(4.4, 0.12, 0.25, -0.18, 0.06, 4, 10), oval(POST, 0.025, 0.2, -0.05, 0.08, 6, 9),
]);
const stripes = (r: Parameters<Airframe['paint']['horiz']>[0]): void => { r.base({ c: WHITE, r: 0.7 }); for (let u = 0.2; u < 2; u += 0.4) r.rect(u, -20, u + 0.2, 20, { c: INK }); };

export const D8: Airframe = {
  key: 'd8', insignia: 'balken', scale: 1.12, offset: V(0, 1.22, -2.35), body, post: POST, metal: [0.4, 1.05],
  wings: [
    { ...tapered({ root: 1.55, tipChord: 1.1, tip: 4.2, last: 3.85, sweep: 0.05, round: 0.4 }), y: HIGH, le: LE, ribs: ribsAt(0, 3.85, 0.32), thick: 0.13, camber: 0.03, spars: [0.2, 0.62], taut: true, sheet: 2048, aileron: { x0: 2.7, x1: 3.85, chord: 0.3 }, top: { x: 3.0, f: 0.48, r: 0.5 }, under: { x: 3.0, f: 0.48, r: 0.46 } },
  ],
  cockpit: { z: 2.2, half: 0.34, width: 0.26 },
  tail: {
    hingeZ: 4.62, y: 0.2, rudderY: 0.12,
    stab: [[0.03, 3.85, 1], [0.2, 3.88], [0.8, 4.25], [1.2, 4.605, 1], [0.03, 4.605, 1]],
    elev: [[0.05, 4.635, 1], [1.2, 4.635, 1], [1.27, 4.45], [1.45, 4.48], [1.52, 4.72], [1.4, 4.95], [0.85, 5.04], [0.3, 5.02], [0.12, 4.88, 1]],
    fin: [[4.3, 0.26, 1], [4.7, 0.5], [POST - 0.2, 0.56, 1], [POST - 0.012, 0.5, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.01, -0.1, 1], [POST + 0.3, -0.06], [POST + 0.5, 0.18], [POST + 0.52, 0.5], [POST + 0.38, 0.78], [POST + 0.08, 0.88], [POST - 0.14, 0.78], [POST - 0.17, 0.62], [POST + 0.01, 0.52, 1]],
  },
  gear: { y: -1.22, z: 0.95, track: 0.84, r: 0.34, legs: [V(0.36, -0.46, 0.7), V(0.37, -0.47, 1.65)], leg: 0x8a9088, cover: green },
  guns: { x: 0.14, y: 0.6, z: 0.95 },
  prop: { radius: 1.27, z: 0.2, rotary: 0.42 },
  side: { z: 3.55, y: 0.02, r: 0.24 },
  rudderMark: { z: POST + 0.15, y: 0.38, r: 0.24 },
  paint: {
    seed: 1918, tape: ['#5c6849', '#7d8a94'],
    top: (r) => r.base({ c: GREEN, r: 0.55 }), under: (r) => r.base({ c: '#6d7f88', r: 0.6 }),
    flank: (r) => { lozenge(r); r.rect(1.05, -1, 1.55, 1, { c: GREEN, r: 0.5 }); for (const z of [2.75, 3.1, 4.0, 4.5]) r.rect(z - 0.01, -0.8, z + 0.01, 0.8, { c: '#8f978a', a: 0.3, h: 0.58 }); },
    metal: (r) => { r.base({ c: GREEN, r: 0.42, m: 0.1 }); r.rect(0, -2, 0.62, 2, { c: RED, r: 0.42 }); r.screws(1.0, -1, 1.0, 1, 0.07); },
    vert: (r) => r.base({ c: WHITE, r: 0.7 }), horiz: stripes,
  },
  low: {
    hull: [[0.4, 0xa3301f], [0.7, green], [1.55, 0x4a5f6e], [2.2, 0x556148], [2.9, 0x786a42], [3.6, 0x5f6f50], [4.3, 0x4a5f6e]],
    wing: [green, dark], under: 0x6d7f88, tailplane: white, fin: white, rudder: [white],
  },
  fit: (b) => {
    b.turned([[0.28, 0.12], [0.31, 0.05], [0.38, 0.02], [0.45, 0.06], [0.475, 0.18], [0.48, 0.4], [0.47, 0.66]], 'metal', 0.7);
    b.rod(0.43, 0.01, 'inside', 'z', 0, 0, 0.43);
    for (const s of [-1, 1] as const) {
      if (b.low) for (const x of [0.35, 0.85]) b.box(0.24, 0.045, 0.98, black, s * x, 0.2, 4.4);
      const front = b.at(0, s, 0.72, 0.2, false), rear = b.at(0, s, 0.72, 0.62, false);
      for (const p of [V(s * 0.38, 0.28, 0.8), V(s * 0.39, 0.25, 1.35), V(s * 0.4, -0.32, 0.95)]) b.strut(p, front, 0.018, 0x8a9088, 1.6);
      b.strut(V(s * 0.38, 0.3, 1.5), rear, 0.018, 0x8a9088, 1.6);
      b.strut(V(s * 0.75, 0.18, 4.45), V(s * 0.05, -0.1, 4.55), 0.012, 'steel', 1.6);
    }
    // ---- the little wing between the wheels
    b.box(1.5, 0.07, 0.62, green, 0, -1.22, 1.0); b.strut(V(-0.75, -1.22, 0.7), V(0.75, -1.22, 0.7), 0.05, green);
    b.strut(V(0, -0.14, 4.4), V(0, -0.5, 4.85), 0.022, 'ash', 1.4);
  },
};
