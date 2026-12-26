import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, centreFin, gunRing, oval, straight } from './parts';

/**
 * Caproni Ca.3 (1916): 22.7 m span, 11 m long. Two slim bodies with an engine in
 * the nose of each, and between them an open car with a gunner in front, two
 * pilots side by side and the third engine pushing at the back.
 */
const POST = 4.2, BOOM = 2.25, TAIL = 10.2, LE = 1.7, HIGH = 1.95, LOW = -0.75;
const CLOTH = '#ddd2ae', INK = '#1c1b19', RED = '#a8301f', GREEN = '#3e6b45', WHITE = '#ece8da';
const cloth = 0xddd2ae, shade = 0xcbbf99, wood = 0x8a653c, grey = 0x7b817f;
const body = sections([
  oval(0, 0.36, 0.3, -0.36, -0.05, 2.6), oval(0.4, 0.58, 0.45, -0.62, -0.05, 2.8, 4), oval(1.6, 0.68, 0.5, -0.74, -0.05, 3, 6), oval(3.2, 0.62, 0.46, -0.7, -0.08, 3, 6), oval(POST, 0.38, 0.28, -0.44, -0.08, 3, 4),
]);
const boom = sections([
  oval(0.7, 0.32, 0.36, -0.34, 0, 5), oval(1.2, 0.36, 0.42, -0.4, 0, 4, 6), oval(3.6, 0.36, 0.4, -0.4, 0, 3.6, 8), oval(7, 0.24, 0.34, -0.2, 0.06, 4, 8), oval(TAIL, 0.05, 0.3, 0.04, 0.18, 4, 7),
]);
const wing = { ...straight(2.35, 10.8, 11.37, 0.18, 0.2), ribs: ribsAt(0, 10.8, 0.5), le: LE, thick: 0.05, camber: 0.04, spars: [0.13, 0.64], sheet: 2048, aileron: { x0: 7.6, x1: 10.7, chord: 0.6 } };

export const CA3: Airframe = {
  key: 'ca3', insignia: 'savoia', scale: 0.64, offset: V(0, 1.4, -3.6), body, post: POST, metal: [0, 0.35], girth: 1.35,
  wings: [
    { ...wing, y: HIGH, rise: 0.012, top: { x: 9.2, f: 0.5, r: 0.8 } },
    { ...wing, y: LOW, rise: 0.012 },
  ],
  pod: { at: boom, z0: 0.7, z1: TAIL, x: BOOM, girth: 0.9 },
  cockpit: { z: 2.0, half: 0.42, width: 0.52, abreast: 0.26 },
  crew: [{ z: 0.85, half: 0.36, width: 0.32 }],
  tail: {
    hingeZ: 9.75, y: 0.5, rudderY: 0.6, post: TAIL, twin: BOOM, thick: 0.08,
    stab: [[0.05, 8.5, 1], [3.4, 8.55], [3.8, 8.8], [3.9, 9.73, 1], [0.05, 9.73, 1]],
    elev: [[0.08, 9.78, 1], [3.9, 9.78, 1], [3.8, 10.4], [3.4, 10.6], [0.08, 10.6, 1]],
    fin: [[8.7, 0.45, 1], [9.4, 1.35], [TAIL - 0.02, 1.6, 1], [TAIL - 0.02, 0.3, 1]],
    rudder: [[TAIL + 0.02, 0.1, 1], [TAIL + 0.02, 1.62, 1], [TAIL + 0.5, 1.6], [TAIL + 0.85, 1.2], [TAIL + 0.85, 0.5], [TAIL + 0.5, 0.05]],
  },
  muzzles: [V(-0.1, 0.9, -0.2), V(0.1, 0.9, -0.2)],
  prop: { radius: 1.3, z: 0.42, x: BOOM, y: 0, more: [{ x: 0, y: -0.05, z: POST + 0.62 }] },
  paint: {
    seed: 33, tape: ['#ece4cb', '#e6dcbd'],
    top: (r) => r.base({ c: CLOTH, r: 0.75 }),
    under: (r, _, side) => { r.base({ c: '#d2c7a5', r: 0.77 }); if (side) r.rect(5.4, -9, 12, 2, { c: side < 0 ? GREEN : RED }); },
    flank: (r) => { r.base({ c: CLOTH, r: 0.72 }); r.rect(-1, -3, 6, -0.38, { c: '#8a653c', r: 0.5 }); for (const z of [1.3, 2.7, 3.6]) r.screws(z, -1.2, z, 1.2, 0.12, 'rgba(20,20,18,0.4)'); r.text('Ca 11504', 3.15, -0.1, 0.24, INK); },
    metal: (r) => r.base({ c: '#8a653c', r: 0.5 }),
    pod: (r) => {
      r.base({ c: CLOTH, r: 0.74 }); r.rect(0, -2, 2.3, 2, { c: '#7b817f', r: 0.45, m: 0.3 }); r.screws(2.25, -1, 2.25, 1, 0.1);
      for (let i = 0; i < 6; i++) r.rect(1.0 + i * 0.13, -0.2, 1.06 + i * 0.13, 0.1, { c: '#26282a', h: 0.3 });
      for (const z of [3.6, 4.6, 5.6, 6.6, 7.6, 8.6, 9.5]) r.rect(z - 0.015, -1, z + 0.015, 1, { c: '#8a7446', a: 0.35, h: 0.58 });
      [GREEN, WHITE, RED].forEach((c, i) => r.rect(5.0 + i * 0.4, -2, 5.4 + i * 0.4, 2, { c }));
    },
    vert: (r) => { r.base({ c: CLOTH, r: 0.75 }); [GREEN, WHITE, RED].forEach((c, i) => r.rect(TAIL + 0.02 + i * 0.29, -1, TAIL + 0.32 + i * 0.29, 3, { c })); },
    horiz: (r) => r.base({ c: CLOTH, r: 0.75 }),
  },
  low: {
    hull: [[0, wood], [0.4, cloth], [1.6, shade], [2.8, cloth]], belly: wood, pod: [[0.7, grey], [2.3, cloth], [3.8, shade], [5.0, 0x3e6b45], [5.4, 0xece8da], [5.8, 0xa8301f], [6.2, cloth], [8, shade]],
    wing: [cloth, shade], under: shade, tailplane: cloth, fin: cloth, rudder: [0x3e6b45, 0xece8da, 0xa8301f],
  },
  fit: (b) => {
    b.blob(0.36, 0.34, 0.12, wood, 0, -0.03, 0.02);
    gunRing(b, 0.52, 0.85, 0.34, -1, 2);
    // ---- the cage over the middle engine, where the rear gunner stood
    for (const z of [3.35, 4.0]) for (const s of [-1, 1]) b.strut(V(s * 0.3, 0.2, z), V(s * 0.3, 1.25, z), 0.022, 'steel');
    gunRing(b, 1.25, 3.68, 0.42, 1, 2); gunRing(b, 0.95, 3.68, 0.42, 1, 0);
    centreFin(b, [[8.9, 0.5], [9.5, 1.4], [10.2, 1.65], [10.8, 1.6], [11.05, 1.1], [11.0, 0.5], [8.9, 0.45]], 0.045, cloth);
    // ---- the pusher: six cylinders standing in the open behind the pilots, a radiator each side
    b.box(0.42, 0.5, 1.2, 'steel', 0, 0.05, POST - 0.2); for (let i = 0; i < 6; i++) b.rod(0.08, 0.34, 'cylinder', 'y', 0, 0.45, POST - 0.7 + i * 0.2);
    b.rod(0.06, 0.5, 'steel', 'z', 0, -0.05, POST + 0.5);
    b.strut(V(0, 0.4, 3.2), V(0, HIGH, 3.3), 0.03, 'steel');
    for (const s of [-1, 1] as const) {
      const x = s * BOOM;
      b.box(0.1, 0.6, 0.5, 'brass', s * 0.62, 0.35, 3.2);
      b.box(0.62, 0.7, 0.06, 'brass', x, 0.01, 0.68); for (let i = 0; i < 6; i++) b.box(0.54, 0.025, 0.02, 'inside', x, -0.25 + i * 0.1, 0.64);
      b.rod(0.06, 0.35, 'steel', 'z', x, 0, 0.55);
      for (let i = 0; i < 6; i++) b.rod(0.075, 0.2, 'cylinder', 'y', x, 0.5, 1.0 + i * 0.19);
      b.strut(V(x + s * 0.3, 0.42, 1.1), V(x + s * 0.42, 0.55, 2.4), 0.045, 0x5b4636); b.flame(x + s * 0.42, 0.55, 2.45, 0.5, 0.055);
      bays(b, s, [BOOM + 0.45, 4.9, 7.4, 9.9], 0.036, 'spruce', [0.13, 0.64], 0.75);
      for (const f of [0.13, 0.64]) { const z = LE + 2.35 * f; b.strut(V(x, 0.36, z), V(x, HIGH, z), 0.036, 'spruce', 2.2); b.strut(V(x, -0.36, z), V(x, LOW, z), 0.036, 'spruce', 2.2); b.strut(V(s * 0.6, 0.35, z), b.at(0, s, 0.75, f, false), 0.032, 'spruce', 2.2); }
      // ---- wheels: two pairs under each boom, and one pair far forward to stop it going over
      for (const d of [-0.62, -0.4, 0.4, 0.62]) b.wheel(x + d, -1.78, LE + 1.35, 0.42, cloth);
      b.rod(0.045, 1.4, 'steel', 'x', x, -1.78, LE + 1.35);
      for (const d of [-0.2, 0.2]) for (const f of [0.13, 0.64]) b.strut(V(x + d, -1.74, LE + 1.35), V(x + d * 1.6, LOW, LE + 2.35 * f), 0.036, 'spruce', 2);
      b.wheel(s * 0.36, -1.55, 0.9, 0.36, cloth); b.strut(V(s * 0.3, -1.55, 0.9), V(s * 0.45, -0.6, 0.7), 0.032, 'spruce', 2); b.strut(V(s * 0.3, -1.55, 0.9), V(s * 0.45, -0.7, 1.9), 0.032, 'spruce', 2);
      b.strut(V(x, 0.05, 9.4), V(x, -0.55, 9.95), 0.04, 'ash', 1.5);
      b.wire(V(x, 0.3, 4.2), V(s * 0.6, 0.3, 3.8)); b.wire(V(x, 0.36, 8.0), V(0, 0.5, 8.8));
    }
    b.rod(0.04, 0.8, 'steel', 'x', 0, -1.55, 0.9);
  },
};
