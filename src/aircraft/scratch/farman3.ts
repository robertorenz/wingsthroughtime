import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, straight } from './parts';
import { NONE, airman, girder, plane } from './frames';

/**
 * Farman III (1909): 10 m span, 12 m long. The aircraft everybody copied: an
 * elevator on poles in front, a tail on poles behind, a Gnome rotary pushing,
 * and skids with four wheels held on by rubber cord.
 */
const LE = 4.1, HIGH = 1.12, LOW = -0.88, FLOOR = -1.98;
const LINEN = '#e2d6b6', linen = 0xe2d6b6, shade = 0xd1c49e;
const wing = { ...straight(2.0, 4.85, 5.0, 0.05, 0.06), le: LE, ribs: ribsAt(0, 4.85, 0.36), thick: 0.03, camber: 0.05, spars: [0.05, 0.72], sheet: 2048, aileron: { x0: 3.0, x1: 4.8, chord: 0.5 } };

export const FARMAN3: Airframe = {
  key: 'farman3', insignia: 'french', scale: 0.88, offset: V(0, 1.45, -5.2), body: sections(NONE), post: 11.1, metal: [0, 1], faceted: true,
  wings: [{ ...wing, y: HIGH }, { ...wing, y: LOW }],
  cockpit: { z: 4.2, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 0.75, y: 0.35, rudderY: 0.1, post: 11.12, twin: 1.05, fore: true,
    elev: [[0.02, 0.05, 1], [2.05, 0.05, 1], [2.05, 1.05, 1], [0.02, 1.05, 1]],
    rudder: [[11.14, -0.62, 1], [11.14, 0.72, 1], [11.95, 0.72, 1], [11.95, -0.62, 1]],
  },
  muzzles: [V(-0.6, -0.2, 3.2), V(0.6, -0.2, 3.2)],
  prop: { radius: 1.3, z: 6.6 },
  paint: {
    seed: 1910, tape: ['#eee4c8', '#eadfc0'],
    top: (r) => r.base({ c: LINEN, r: 0.7 }), under: (r) => r.base({ c: '#d5c8a4', r: 0.72 }), flank: (r) => r.base({ c: LINEN }), metal: (r) => r.base({ c: LINEN }),
    vert: (r) => r.base({ c: LINEN, r: 0.7 }), horiz: (r) => r.base({ c: LINEN, r: 0.7 }),
  },
  low: { hull: [[0, linen]], wing: [linen, shade], under: shade, tailplane: linen, fin: linen, rudder: [linen] },
  fit: (b) => {
    for (const y of [-0.66, 0.76]) plane(b, -1.35, 1.35, y, 11.0, 1.75, linen); // two-decker tail
    for (const s of [-1, 1] as const) {
      bays(b, s, [0.75, 2.1, 3.45, 4.75], 0.026, 'ash', [0.05, 0.72]);
      // ---- poles forward to the elevator, and back to the tail
      const nose = V(s * 0.72, 0.35, 0.65);
      b.strut(b.at(0, s, 0.75, 0.05, false), nose, 0.024, 'ash'); b.strut(b.at(1, s, 0.75, 0.05, true), nose, 0.024, 'ash');
      const p = b.at(0, s, 0.75, 0.05, false).lerp(nose, 0.45), q = b.at(1, s, 0.75, 0.05, true).lerp(nose, 0.45);
      b.strut(p, q, 0.018, 'ash', 1.8); b.wire(b.at(0, s, 0.75, 0.05, false), q); b.wire(b.at(1, s, 0.75, 0.05, true), p);
      girder(b, [b.at(0, s, 1.05, 0.74, false), V(s * 1.05, 0.76, 10.3)], [b.at(1, s, 1.05, 0.74, true), V(s * 1.05, -0.66, 10.3)], 4, 0.026, 'ash');
      for (const z of [10.3, 11.1]) b.strut(V(s * 1.05, -0.66, z), V(s * 1.05, 0.76, z), 0.022, 'ash', 1.8);
      // ---- skids, two wheels to each
      const x = s * 0.95;
      b.strut(V(x, FLOOR - 0.1, 6.2), V(x, FLOOR - 0.1, 3.7), 0.036, 'ash', 1.4); b.strut(V(x, FLOOR - 0.1, 3.7), V(x, FLOOR + 0.22, 3.0), 0.036, 'ash', 1.4);
      for (const f of [0.05, 0.72]) { b.strut(b.at(1, s, 0.75, f, false), V(x, FLOOR - 0.08, LE + 2 * f), 0.028, 'ash', 1.8); }
      b.strut(b.at(1, s, 0.75, 0.05, false), V(x, FLOOR - 0.08, 5.3), 0.02, 'ash');
      for (const d of [-0.24, 0.24]) b.wheel(x + d, FLOOR, 4.85, 0.32, 0xd8cba4);
      b.strut(V(x - 0.28, FLOOR, 4.85), V(x + 0.28, FLOOR, 4.85), 0.022, 'steel');
      b.strut(V(s * 1.05, -0.68, 10.9), V(s * 1.05, -1.1, 11.3), 0.022, 'ash');
    }
    // ---- a seat on the front edge, and the Gnome behind it
    b.box(0.5, 0.05, 0.42, 'leather', 0, -0.74, 4.2); b.box(0.48, 0.32, 0.04, 'leather', 0, -0.55, 4.44, 0.1);
    airman(b, 0, -0.7, 4.16, 0x43484f, 0x8a7a5c);
    b.strut(V(0.18, -1.0, 3.55), V(0.2, -0.42, 3.72), 0.02, 'steel'); b.strut(V(-0.3, -0.95, 3.45), V(0.3, -0.95, 3.45), 0.024, 'ash'); // stick and footbar
    for (const x of [-0.22, 0.22]) b.strut(V(x, -0.84, 3.3), V(x, -0.84, 6.0), 0.03, 'ash', 1.4);
    b.rod(0.2, 0.75, 0xb98d45, 'x', 0, -0.3, 5.0); // petrol
    for (const x of [-0.25, 0.25]) { b.strut(V(x, -0.84, 5.8), V(0, 0, 5.95), 0.024, 'steel'); }
    b.strut(V(0, 1.1, 5.55), V(0, 0, 5.95), 0.024, 'steel');
    b.radial(0.42, 7, 6.25); b.rod(0.06, 0.6, 'steel', 'z', 0, 0, 6.3);
  },
};
