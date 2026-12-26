import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, oval, ring, straight } from './parts';

/**
 * Sopwith Pup (1916): 8.1 m span, 5.9 m long. Small, light and gentle, with only
 * 80 horsepower. N6453 is the one Edwin Dunning set down on HMS Furious while
 * the ship was under way.
 */
const POST = 5.2, BAY = 2.55;
const PC10 = '#62562f', LINEN = '#d6c698', GREY = '#8b9190', WHITE = '#e9e4d6', INK = '#1c1b19';
const khaki = 0x6c6036, brown = 0x5f5530, linen = 0xd6c698, grey = 0x8f9594;
const body = sections([
  ring(0.4, 0.44), oval(0.85, 0.43, 0.46, -0.46, 0, 2.2, 3), oval(1.3, 0.38, 0.5, -0.45, 0.06, 2.3, 7), oval(2.1, 0.35, 0.52, -0.42, 0.08, 2.1, 9), oval(3.0, 0.27, 0.4, -0.32, 0.09, 2.3, 9), oval(4.2, 0.14, 0.27, -0.14, 0.09, 2.8, 9), oval(POST, 0.025, 0.18, 0, 0.09, 4, 8),
]);
const wing = { ...straight(1.57, 3.7, 4.04, 0.42, 0.3), ribs: ribsAt(0, 3.7, 0.31), rise: 0.052, thick: 0.058, camber: 0.045, spars: [0.12, 0.64], sheet: 2048, aileron: { x0: 2.2, x1: 3.7, chord: 0.34 } };

export const PUP: Airframe = {
  key: 'pup', insignia: 'rfc', scale: 1.14, offset: V(0, 1.2, -2.35), body, post: POST, metal: [0.4, 1.0],
  wings: [
    { ...wing, y: 0.98, le: 0.55, top: { x: 3.1, f: 0.5, r: 0.55 } },
    { ...wing, y: -0.4, le: 1.0, under: { x: 3.1, f: 0.5, r: 0.55 } },
  ],
  cockpit: { z: 2.12, half: 0.35, width: 0.26 },
  tail: {
    hingeZ: 4.72, y: 0.16, rudderY: 0.1,
    stab: [[0.03, 3.95, 1], [0.8, 4.0], [1.35, 4.25], [1.5, 4.7, 1], [0.03, 4.7, 1]],
    elev: [[0.05, 4.73, 1], [1.5, 4.73, 1], [1.45, 5.0], [1.1, 5.15], [0.4, 5.15], [0.12, 5.0, 1]],
    fin: [[4.35, 0.24, 1], [4.7, 0.52], [POST - 0.012, 0.66, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.16, 1], [POST + 0.012, 0.68, 1], [POST + 0.25, 0.74], [POST + 0.55, 0.56], [POST + 0.66, 0.24], [POST + 0.55, -0.06], [POST + 0.25, -0.2]],
  },
  gear: { y: -1.2, z: 0.95, track: 0.76, r: 0.33, legs: [V(0.32, -0.42, 0.72), V(0.33, -0.42, 1.5)], leg: 'spruce', cover: linen },
  guns: { x: 0, y: 0.6, z: 0.95 },
  prop: { radius: 1.25, z: 0.2, rotary: 0.4 },
  side: { z: 3.1, y: 0.03, r: 0.25 },
  paint: {
    seed: 1917, tape: ['#7b6e42', '#e6d8b2'],
    top: (r) => r.base({ c: PC10, r: 0.64 }), under: (r) => r.base({ c: LINEN, r: 0.75 }),
    flank: (r) => {
      r.base({ c: PC10, r: 0.64 }); belly(r, body, LINEN);
      r.rect(1.0, -1, 1.75, 1, { c: '#8f6a41', r: 0.5 }); // plywood round the cockpit front
      for (const z of [2.6, 3.0, 3.75, 4.25, 4.75]) r.rect(z - 0.01, -0.8, z + 0.01, 0.8, { c: '#8a7c4c', a: 0.4, h: 0.58 });
      r.text('N6453', 3.68, 0.03, 0.13, WHITE);
    },
    metal: (r) => { r.base({ c: GREY, r: 0.4, m: 0.5 }); r.screws(0.94, -1, 0.94, 1, 0.07); },
    vert: (r) => { r.base({ c: LINEN, r: 0.72 }); ['#243a6b', WHITE, '#a8301f'].forEach((c, i) => r.rect(POST + 0.22 * i, -0.4, POST + 0.22 * (i + 1) + 0.04, 1.1, { c })); r.text('N6453', POST + 0.33, 0.35, 0.09, INK); },
    horiz: (r) => r.base({ c: PC10, r: 0.64 }),
  },
  low: {
    hull: [[0.4, grey], [1.0, 0x8f6a41], [1.75, khaki], [2.6, brown], [3.75, khaki]], belly: linen,
    wing: [khaki, brown], under: linen, tailplane: khaki, fin: linen, rudder: [0x243a6b, 0xe9e4d6, 0xa8301f],
  },
  fit: (b) => {
    b.turned([[0.27, 0.12], [0.3, 0.05], [0.37, 0.02], [0.43, 0.06], [0.455, 0.18], [0.46, 0.4], [0.455, 0.62]], 'metal', 0.5);
    b.rod(0.42, 0.01, 'inside', 'z', 0, 0, 0.43);
    b.blob(0.17, 0.1, 0.1, 'leather', 0, 0.62, 1.42); // the padded end of the gun, in front of the pilot's face
    for (const s of [-1, 1] as const) {
      bays(b, s, [BAY], 0.02, 'spruce', [0.12, 0.64], 0.42);
      for (const f of [0.12, 0.64]) b.strut(V(s * 0.33, 0.34, 1.05 + f * 1.1), b.at(0, s, 0.5, f, false), 0.018, 'spruce', 2.2);
      b.wire(V(s * 0.9, 0.18, 4.6), V(0, 0.6, POST - 0.05)); b.wire(V(s * 0.9, 0.15, 4.6), V(0, 0, POST - 0.1));
    }
    b.box(1.3, 0.05, 0.13, 'spruce', 0, -1.2, 0.95);
    b.strut(V(0, -0.1, 4.5), V(0, -0.46, 4.95), 0.02, 'ash', 1.4);
  },
};
