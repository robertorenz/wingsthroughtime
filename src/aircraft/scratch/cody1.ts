import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, straight } from './parts';
import { NONE, airman, curtain, girder, hoop, plane, veeEight } from './frames';

/**
 * British Army Aeroplane No. 1 (1908): 15.9 m span, 11.7 m long. Samuel Cody,
 * who had ridden and roped on the stage, built the Army its first aeroplane out
 * of bamboo, and made the first flight in Britain with it. Drawn in its last form,
 * with the pilot out in front.
 */
const LE = 4.3, CHORD = 2.25, HIGH = 1.32, LOW = -1.22, PX = 1.75, FLOOR = -2.1;
const CANVAS = '#ddd0a8', canvas = 0xddd0a8, shade = 0xcabc90, bamboo = 0xb8904e;
const wing = { ...straight(CHORD, 7.6, 7.92, 0.1, 0.25), le: LE, ribs: ribsAt(0, 7.6, 0.42), thick: 0.035, camber: 0.055, spars: [0.05, 0.78], sheet: 2048 };

export const CODY1: Airframe = {
  key: 'cody1', insignia: 'rfc', scale: 0.7, offset: V(0, 1.35, -3.7), body: sections(NONE), post: 10.6, metal: [0, 1], faceted: true,
  wings: [{ ...wing, y: HIGH }, { ...wing, y: LOW }],
  cockpit: { z: 3.6, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 0.75, y: 0.75, rudderY: 0, post: 10.6, fore: true, thick: 0.05,
    elev: [[0.1, 0.05, 1], [3.3, 0.05, 1], [3.45, 0.7], [3.3, 1.35, 1], [0.1, 1.35, 1]],
    rudder: [[10.4, -1.05, 1], [11.65, -1.05, 1], [11.7, 0], [11.65, 1.05, 1], [10.4, 1.05, 1]],
  },
  muzzles: [V(-0.7, -0.4, 2.4), V(0.7, -0.4, 2.4)],
  prop: { radius: 1.25, z: 3.75, x: PX, y: 0 },
  paint: {
    seed: 1908, tape: ['#ece1bf', '#e4d8b2'],
    top: (r) => r.base({ c: CANVAS, r: 0.8 }), under: (r) => r.base({ c: '#cfc296', r: 0.82 }), flank: (r) => r.base({ c: CANVAS }), metal: (r) => r.base({ c: CANVAS }),
    vert: (r) => { r.base({ c: CANVAS, r: 0.8 }); r.text('CODY', 11.05, 0.1, 0.36, '#2a2620'); }, horiz: (r) => r.base({ c: CANVAS, r: 0.8 }),
  },
  low: { hull: [[0, canvas]], wing: [canvas, shade], under: shade, tailplane: canvas, fin: canvas, rudder: [canvas] },
  fit: (b) => {
    for (const s of [-1, 1] as const) {
      bays(b, s, [0.8, 3.1, 5.4, 7.5], 0.034, 'spruce', [0.05, 0.78]);
      plane(b, s * 5.6, s * 7.3, 0.05, LE + 0.05, 0.85, canvas); // ailerons on the front struts
      // ---- three sets of bamboo out to the elevators
      for (const x of [0.8, 2.9]) {
        const nose = V(s * (x < 1 ? 0.5 : 2.7), 0.75, 0.8);
        b.strut(b.at(0, s, x, 0.05, false), nose, 0.032, bamboo); b.strut(b.at(1, s, x, 0.05, true), nose, 0.032, bamboo);
        b.wire(b.at(0, s, x, 0.05, false).lerp(nose, 0.5), b.at(1, s, x, 0.05, true)); b.strut(b.at(0, s, x, 0.05, false).lerp(nose, 0.5), b.at(1, s, x, 0.05, true).lerp(nose, 0.5), 0.022, bamboo);
      }
      // ---- belts to the propellers
      const px = s * PX;
      b.rod(0.045, 1.0, 'steel', 'z', px, 0, 4.2); b.rod(0.3, 0.05, 'ash', 'z', px, 0, 4.5);
      for (const z of [4.4, 4.75]) { b.strut(V(px, 0, z), b.at(0, s, PX, 0.12, false), 0.022, 'steel'); b.strut(V(px, 0, z), b.at(1, s, PX, 0.12, true), 0.022, 'steel'); }
      for (const q of [-1, 1]) b.strut(V(px, q * 0.28, 4.5), V(0, -0.35 + q * 0.13, 4.5), 0.024, 'leather');
      b.box(0.1, 1.9, 0.42, 0xb98d45, s * 0.86, 0.05, LE - 0.12); // tall radiators
      // ---- body, wheels, and little wheels under the wingtips
      girder(b, [V(s * 0.32, -0.62, 3.0), V(s * 0.12, -0.3, 7.6)], [V(s * 0.32, -1.25, 3.0), V(s * 0.12, -0.8, 7.6)], 5, 0.03, 'spruce');
      b.wheel(s * 0.7, FLOOR, 4.4, 0.38, 0xd8cba4); b.strut(V(s * 0.32, -1.25, 3.7), V(s * 0.62, FLOOR, 4.4), 0.034, 'ash', 1.6); b.strut(V(s * 0.32, -1.22, 5.2), V(s * 0.62, FLOOR, 4.4), 0.034, 'ash', 1.6);
      b.wheel(s * 7.5, LOW - 0.35, LE + 0.2, 0.18, 0xd8cba4); b.strut(V(s * 7.42, LOW - 0.35, LE + 0.2), b.at(1, s, 7.45, 0.1, false), 0.022, 'steel');
      b.wire(b.at(0, s, 3.1, 0.78, false), V(0, 1.0, 10.5)); b.wire(b.at(1, s, 3.1, 0.78, true), V(0, -1.0, 10.5));
    }
    b.strut(V(-0.76, FLOOR, 4.4), V(0.76, FLOOR, 4.4), 0.03, 'steel');
    b.wheel(0, -1.75, 2.5, 0.25, 0xd8cba4); b.strut(V(0, -1.25, 3.0), V(0.08, -1.75, 2.5), 0.03, 'ash');
    girder(b, [b.at(0, 1, 0, 0.8, false), V(0, 1.02, 10.6)], [V(0, -0.5, 7.0), V(0, -1.02, 10.6)], 4, 0.032, bamboo);
    b.strut(V(0, -1.05, 10.6), V(0, 1.05, 10.6), 0.03, bamboo); b.strut(V(0, -0.8, 7.6), V(0, -1.75, 8.2), 0.034, 'ash', 1.5);
    curtain(b, V(0, 0.8, 1.0), V(0, 1.75, 1.0), 1.0, canvas); // small rudder over the elevator
    // ---- the Union Jack he flew from the tail
    const z = 8.6;
    curtain(b, V(0, -0.02, z), V(0, 0.68, z), 1.1, 0x24365f);
    for (const x of [-0.014, 0.014]) {
      for (const [w, c, d] of [[0.045, 0xe9e4d6, 0], [0.016, 0xa8301f, 0.004]] as const) for (const q of [-1, 1]) b.strut(V(x + Math.sign(x) * d, -0.0, z - q * 0.5), V(x + Math.sign(x) * d, 0.66, z + q * 0.5), w * 0.12, c, 8);
      for (const [w, c] of [[0.075, 0xe9e4d6], [0.04, 0xa8301f]] as const) { const d = Math.sign(x) * (0.004 + (c === 0xa8301f ? 0.012 : 0)); b.box(0.012, w * 2, 1.06, c, x + d, 0.33, z); b.box(0.012, 0.68, w * 2, c, x + d, 0.33, z); }
    }
    // ---- the engine, with the pilot out in front of it
    veeEight(b, 0, -0.38, 4.35, 1.05);
    b.rod(0.17, 0.9, 'copper', 'z', 0, 0.75, 5.0);
    b.box(0.5, 0.05, 0.42, 'leather', 0, -0.62, 3.35); b.box(0.46, 0.4, 0.04, 'leather', 0, -0.42, 3.58, 0.1);
    airman(b, 0, -0.58, 3.32, 0x4a4438, 0xd9cba0); b.rod(0.2, 0.014, 0xd9cba0, 'y', 0, 0.21, 3.3); // his cowboy hat
    b.strut(V(0, -1.2, 2.75), V(0, -0.28, 2.75), 0.022, 'steel'); hoop(b, V(0, -0.27, 2.77), 0.2, 'z');
  },
};
