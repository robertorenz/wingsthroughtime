import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { coat, oval, pane, ring, seams } from './parts';

/**
 * Kalinin K-7 (1933): 53 m span, 28 m long. A wing thick enough to walk about
 * in, seven engines, two tail booms, and under it a pair of gondolas the size
 * of lorries for the wheels and the gunners.
 */
const POST = 13.4, TIP = 26.5, BOOM = 5.4, Y = 0.2, LE = 3.4, POD = 5.4, IN = 4.9, MID = 9.6, OUT = 14.4;
const green = 0x5e6f4e, shade = 0x52623f, pale = 0x9fb3ba, steel = 0x7b8285, WINDOW = 0x2a343a;
const body = sections([ring(0, 0.35, 0.2), oval(0.8, 1.0, 1.35, -0.8), oval(2.4, 1.35, 1.95, -1.1, 0.3), oval(4.6, 1.4, 2.15, -1.2, 0.3), oval(9, 1.4, 1.95, -1.1, 0.3), oval(12.4, 0.9, 1.3, -0.5, 0.4), oval(POST, 0.4, 0.95, 0.05)]);
const boom = sections([oval(11, 0.7, 1.0, -0.5, 0.25, 2.6), oval(15, 0.68, 1.1, -0.35, 0.4, 2.6), oval(22, 0.52, 1.15, 0.05, 0.6, 2.6), oval(27.4, 0.3, 1.1, 0.4, 0.75, 2.6)]);
const e = (x: number): number => Math.sqrt(Math.max(0, 1 - (x / TIP) ** 2.2));
const lead = (x: number): number => 3.6 * (1 - e(x)), trail = (x: number): number => 3.7 + 6.9 * e(x);

export const K7: Airframe = {
  key: 'k7', insignia: 'soviet', scale: 0.31, offset: V(0, 1.45, -3.2), body, post: POST, metal: [0, 0.8], girth: 2.9, sealed: true, flex: true,
  wings: [{
    chord: 10.6, tip: TIP, le: LE, y: Y, rise: 0.02, lead, trail, thick: 0.2, camber: 0.02, spars: [0.2, 0.66], ribs: ribsAt(0, 25.4, 1.4), taut: true,
    aileron: { x0: 15.5, x1: 25, chord: 1.4 }, top: { x: 19, f: 0.5, r: 1.6 }, under: { x: 19, f: 0.5, r: 1.6 }, sheet: 2048,
  }],
  pod: { at: boom, z0: 11, z1: 27.4, x: BOOM, girth: 1.7 },
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 26.0, y: 1.3, rudderY: 1.2, post: 26.4, twin: BOOM, thick: 0.3,
    stab: [[0.05, 23.0, 1], [6.4, 23.2], [8.6, 24.2], [8.9, 25.9, 1], [0.05, 25.9, 1]],
    elev: [[0.05, 26.1, 1], [8.9, 26.1, 1], [8.5, 27.6], [6, 28.0], [0.05, 28.0, 1]],
    fin: [[22.4, 1.2, 1], [23.3, 3.6], [24.8, 5.3], [26.3, 5.6, 1], [26.3, 1.0, 1]],
    rudder: [[26.45, 0.6, 1], [26.45, 5.6, 1], [27.6, 5.1], [28.3, 3.4], [28.2, 1.6], [27.5, 0.7]],
  },
  muzzles: [V(-POD, -4.2, 3.2), V(POD, -4.2, 3.2), V(0, 0.2, -0.2)],
  prop: { radius: 1.75, z: 2.2, x: IN, y: Y + 0.3, outer: { x: MID, y: Y + 0.4, z: 2.6 }, more: [{ x: OUT, y: Y + 0.5, z: 3.3 }, { x: 0, y: 1.9, z: 14.6 }], blades: 2 },
  paint: {
    seed: 7, tape: ['#52623f', '#9fb3ba'],
    top: (r) => { r.base({ c: '#5e6f4e', r: 0.6 }); for (let x = 3; x < 26; x += 3) r.line((c) => { c.moveTo(x, -lead(x)); c.lineTo(x, -trail(x)); }, 0.05, { c: 'rgba(20,24,16,0.4)' }); },
    under: coat('#9fb3ba', 0.6),
    flank: (r) => { r.base({ c: '#5e6f4e', r: 0.6 }); r.rect(0, -6, 16, -0.9, { c: '#9fb3ba', r: 0.6 }); seams(r, [2.4, 4.6, 9], []); },
    metal: coat('#5e6f4e', 0.55), pod: (r) => { r.base({ c: '#5e6f4e', r: 0.6 }); seams(r, [15, 18.5, 22], []); },
    vert: (r) => r.base({ c: '#5e6f4e', r: 0.6 }), horiz: coat('#5e6f4e', 0.6),
  },
  rudderMark: { z: 27.2, y: 3.2, r: 0.7 },
  low: { hull: [[0, steel], [0.8, green], [2.4, shade], [4.6, green], [9, shade], [12.4, green]], belly: pale, pod: [[11, shade], [15, green], [22, shade]], wing: [green, shade], under: pale, tailplane: green, fin: green, rudder: [shade] },
  fit: (b) => {
    b.facets([...pane(body, 0.5, 1.3, 0.2, 1.0), ...pane(body, 1.9, 2.8, 0.1, 0.75), ...[5.4, 6.8].flatMap((z) => pane(body, z, z + 0.6, 1.0, 1.3, 1))], WINDOW);
    // ---- cabin windows along the front of the wing
    for (const s of [-1, 1] as const) {
      for (const [x, z] of [[IN, 2.45], [MID, 2.85], [OUT, 3.55]]) {
        const y = Y + 0.3 + (x > 12 ? 0.2 : x > 8 ? 0.1 : 0);
        b.fairing([oval(z, 0.4, y + 0.45, y - 0.5), oval(z + 0.4, 0.58, y + 0.7, y - 0.8, y, 3), oval(z + 2.6, 0.62, y + 0.75, y - 0.8, y, 3), oval(z + 4.6, 0.3, y + 0.4, y - 0.3)], steel, s * x);
        b.box(0.8, 0.5, 0.06, 'inside', s * x, y - 0.35, z + 0.1);
        for (let i = 0; i < 6; i++) b.rod(0.06, 0.3, 0x4a3c32, 'x', s * x + 0.62, y + 0.25, z + 0.8 + i * 0.3);
      }
      // ---- gondola: wheels inside, guns at both ends
      const G = s * POD, z0 = 4.6;
      for (const [za, zb] of [[z0 + 0.6, 5.4], [z0 + 2.6, 7.6], [z0 + 5.2, 9.6]]) b.strut(V(G, Y - 0.8, zb), V(G, -3.0, za), 0.3, green, 2.4);
      b.strut(V(G, -3.0, z0 + 1), V(s * 1.0, -0.4, 6.2), 0.14, green, 2);
      b.fairing([oval(3.4, 0.45, -3.2, -4.4, -3.8, 2.4), oval(4.4, 1.0, -2.6, -4.9, -3.8, 2.8), oval(8, 1.15, -2.3, -5.1, -3.8, 3), oval(10.6, 0.95, -2.6, -4.8, -3.8, 2.8), oval(12, 0.35, -3.3, -4.2, -3.8)], green, G);
      for (const z of [5.0, 6.9, 8.8]) b.wheel(G, -4.75, z, 0.8, 0x3c4147);
      b.blob(0.5, 0.5, 0.45, 'glass', G, -3.7, 3.45);
      b.rod(0.05, 0.9, 'gun', 'z', G, -3.8, 2.8);
      b.blob(0.32, 0.4, 0.5, 'glass', s * BOOM, 0.8, 27.6);
      b.rod(0.05, 0.8, 'gun', 'z', s * BOOM, 0.8, 28.3);
      for (const x of [2.4, 3.3, 7.1, 8.0, 11.8, 12.7]) b.box(0.55, 0.32, 0.1, WINDOW, s * x, Y + 0.24, LE + lead(x) - 0.04);
    }
    // ---- the seventh engine, pushing
    b.fairing([oval(9.6, 0.2, 2.1, 1.6), oval(10.6, 0.55, 2.55, 1.2, 1.9, 3), oval(13.6, 0.55, 2.5, 1.3, 1.9, 3), oval(14.5, 0.25, 2.15, 1.65)], steel);
    b.wire(V(0, 2.2, 5), V(0, 1.5, 24)); b.wire(V(-BOOM, 1.2, 14), V(BOOM, 1.2, 24)); b.wire(V(BOOM, 1.2, 14), V(-BOOM, 1.2, 24));
  },
};
