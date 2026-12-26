import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, straight } from './parts';
import { NONE, airman, girder, hoop, plane, veeEight } from './frames';

/**
 * Curtiss Model D "Headless Pusher" (1911): 11.7 m span. Everything sits behind
 * the pilot, who has nothing in front but a wheel. The aircraft on which Eugene
 * Ely first took off from a ship, and first landed on one.
 */
const LE = 2.2, HIGH = 0.76, LOW = -0.68, END = 7.4, FLOOR = -1.55;
const LINEN = '#e4d3a2', linen = 0xe4d3a2, shade = 0xd2c08c, bamboo = 0xb8904e;
const wing = { ...straight(1.4, 5.6, 5.83, 0.12, 0.3), le: LE, ribs: ribsAt(0, 5.6, 0.36), thick: 0.03, camber: 0.05, spars: [0.08, 0.78], sheet: 2048 };

export const CURTISSD: Airframe = {
  key: 'curtissd', insignia: 'star42', scale: 0.92, offset: V(0, 1.35, -3.4), body: sections(NONE), post: END, metal: [0, 1], faceted: true,
  wings: [{ ...wing, y: HIGH }, { ...wing, y: LOW }],
  cockpit: { z: 1.6, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 7.32, y: 0, rudderY: 0, post: END,
    stab: [[0.03, 6.2, 1], [1.5, 6.62], [2.0, 7.0], [2.0, 7.3, 1], [0.03, 7.3, 1]],
    elev: [[0.12, 7.35, 1], [2.0, 7.35, 1], [1.92, 7.85], [1.5, 7.98], [0.3, 7.98, 1]],
    fin: [[6.35, 0.03, 1], [END - 0.015, 0.62, 1], [END - 0.015, -0.62, 1], [6.35, -0.03, 1]],
    rudder: [[END + 0.015, -0.66, 1], [END + 0.015, 0.66, 1], [END + 0.62, 0.62], [END + 0.76, 0], [END + 0.62, -0.62]],
  },
  muzzles: [V(-0.45, -0.1, 0.9), V(0.45, -0.1, 0.9)],
  prop: { radius: 1.12, z: 4.3 },
  paint: {
    seed: 1911, tape: ['#f0e3ba', '#ecdeb2'],
    top: (r) => r.base({ c: LINEN, r: 0.6 }), under: (r) => r.base({ c: '#d8c690', r: 0.65 }), flank: (r) => r.base({ c: LINEN }), metal: (r) => r.base({ c: LINEN }),
    vert: (r) => { r.base({ c: LINEN, r: 0.6 }); r.text('CURTISS', END + 0.36, 0.34, 0.145, '#7c2a20'); }, horiz: (r) => r.base({ c: LINEN, r: 0.6 }),
  },
  low: { hull: [[0, linen]], wing: [linen, shade], under: shade, tailplane: linen, fin: linen, rudder: [linen] },
  fit: (b) => {
    const T = V(0, 0.42, END - 0.05), B = V(0, -0.42, END - 0.05);
    for (const s of [-1, 1] as const) {
      bays(b, s, [0.75, 2.3, 3.9, 5.4], 0.024, 'spruce', [0.08, 0.78]);
      girder(b, [b.at(0, s, 1.3, 0.8, false), T], [b.at(1, s, 1.3, 0.8, true), B], 3, 0.026, bamboo);
      plane(b, s * 4.0, s * 5.8, 0.03, LE + 1.35, 0.66, linen); // ailerons halfway up the gap
      // ---- the wheels and the poles that carry the pilot
      b.wheel(s * 0.8, FLOOR, 2.95, 0.29, 0xd8cba4);
      for (const f of [0.08, 0.78]) b.strut(b.at(1, s, 0.75, f, false), V(s * 0.74, FLOOR, 2.95), 0.026, 'ash', 1.6);
      b.strut(V(s * 0.06, FLOOR + 0.05, 0.5), V(s * 0.7, FLOOR, 2.95), 0.026, 'ash');
      b.strut(V(s * 0.06, FLOOR + 0.1, 0.45), V(s * 0.24, -0.42, 1.75), 0.024, bamboo); b.strut(V(s * 0.24, -0.42, 1.75), b.at(0, s, 0.4, 0.08, false), 0.024, bamboo);
      b.strut(V(s * 0.24, -0.42, 1.45), V(s * 0.24, -0.42, 3.9), 0.028, 'ash', 1.4); // engine bearers
      b.strut(V(s * 0.24, -0.42, 3.7), V(0, -0.1, 3.95), 0.022, 'steel');
      b.wire(V(s * 1.6, 0, 7.1), T); b.wire(V(s * 1.6, 0, 7.1), B);
    }
    b.wheel(0, FLOOR, 0.42, 0.29, 0xd8cba4);
    b.strut(V(-0.85, FLOOR, 2.95), V(0.85, FLOOR, 2.95), 0.024, 'steel');
    b.strut(T, B, 0.024, bamboo);
    b.box(0.46, 0.05, 0.4, 'leather', 0, -0.36, 1.68); b.box(0.44, 0.42, 0.04, 'leather', 0, -0.14, 1.92, 0.15);
    airman(b, 0, -0.32, 1.66, 0x4b3a2a, 0x6b5a42);
    b.strut(V(0, FLOOR + 0.2, 0.6), V(0, 0.0, 1.05), 0.02, bamboo); hoop(b, V(0, 0.0, 1.07), 0.2, 'z');
    b.box(0.46, 0.8, 0.1, 0xb98d45, 0, 0.06, 2.35); for (let i = 0; i < 6; i++) b.box(0.4, 0.03, 0.02, 'inside', 0, -0.24 + i * 0.12, 2.29); // radiator
    veeEight(b, 0, -0.1, 3.2, 0.95, 'cylinder');
    b.rod(0.045, 0.7, 'steel', 'z', 0, -0.02, 3.95);
    b.rod(0.13, 0.75, 'brass', 'z', 0, 0.6, 2.95); // petrol tank under the top wing
    b.strut(V(0, -0.42, END - 0.1), V(0, -0.72, END), 0.02, bamboo);
  },
};
