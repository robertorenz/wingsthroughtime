import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, oval, straight } from './parts';

/**
 * TNCA Serie C Microplano (1918): 8 m span, 6.6 m long. Mexico's own fighter of the First
 * World War: a flat-sided box round a Hispano-Suiza, square wings close in, and a rudder
 * like a dinner plate with the number 31.
 */
const POST = 5.75, HIGH = 1.0, LOW = -0.5;
const SILVER = '#cfd2cf', INK = '#1d1d1f', silver = 0xcfd2cf, shade = 0xb9bdba, tin = 0xaab0b2, black = 0x222326;
const body = sections([
  oval(0.3, 0.32, 0.26, -0.42, -0.06, 4), oval(0.8, 0.38, 0.38, -0.5, -0.04, 4.5, 6), oval(1.7, 0.4, 0.44, -0.52, -0.02, 4.5, 8), oval(2.6, 0.38, 0.44, -0.48, 0, 4, 8), oval(4.0, 0.22, 0.34, -0.24, 0.05, 5, 8), oval(POST, 0.03, 0.2, 0.02, 0.11, 4, 6),
]);
const ring = (r: Parameters<Airframe['paint']['flank']>[0], u: number, v: number, q: number): void => { r.line((c) => c.arc(u, v, q, 0, 7), 0.022, { c: INK }); r.line((c) => c.arc(u, v, q * 0.66, 0, 7), 0.014, { c: INK }); };
const TOP = straight(1.3, 3.8, 4.0, 0.16, 0.12); // with a notch over the cockpit, to see through
const wing = { ribs: ribsAt(0, 3.35, 0.3), thick: 0.07, camber: 0.04, spars: [0.13, 0.66], sheet: 2048 };

export const MICROPLANO: Airframe = {
  key: 'microplano', insignia: 'mexico', scale: 1.13, offset: V(0, 1.35, -2.2), body, post: POST, metal: [0.3, 1.5],
  wings: [
    { ...wing, ...TOP, trail: (x: number) => TOP.trail(x) - Math.max(0, 1 - x / 0.6) * 0.4, ribs: ribsAt(0, 3.8, 0.2), y: HIGH, le: 1.0, rise: 0.012, aileron: { x0: 2.5, x1: 3.75, chord: 0.32 }, top: { x: 3.1, f: 0.48, r: 0.4 } },
    { ...wing, ...straight(1.3, 3.25, 3.44, 0.16, 0.12), ribs: ribsAt(0, 3.25, 0.3), y: LOW, le: 1.0, rise: 0.02, under: { x: 2.6, f: 0.48, r: 0.4 } },
  ],
  cockpit: { z: 2.75, half: 0.38, width: 0.27 },
  tail: {
    hingeZ: 5.0, y: 0.2, rudderY: 0.3, post: POST,
    elev: [[0.06, 4.55, 1], [0.7, 4.6], [1.2, 4.9], [1.32, 5.3], [1.2, 5.62], [0.4, 5.66, 1], [0.06, 5.4, 1]],
    rudder: [[POST - 0.02, -0.04], [POST - 0.36, 0.2], [POST - 0.42, 0.55], [POST - 0.24, 0.9], [POST + 0.12, 1.06], [POST + 0.5, 0.94], [POST + 0.76, 0.6], [POST + 0.7, 0.22], [POST + 0.42, -0.04]],
  },
  gear: { y: -1.4, z: 1.2, track: 0.78, r: 0.35, legs: [V(0.36, -0.5, 0.85), V(0.38, -0.5, 2.0)], leg: black, cover: silver },
  guns: { x: 0, y: 0.52, z: 1.3 },
  prop: { radius: 1.2, z: 0.12 },
  paint: {
    seed: 31, tape: ['#dcdfdc', '#c6cac7'],
    top: (r) => r.base({ c: SILVER, r: 0.5, m: 0.15 }), under: (r) => r.base({ c: '#c0c4c1', r: 0.55, m: 0.12 }),
    flank: (r) => {
      r.base({ c: SILVER, r: 0.5, m: 0.15 }); r.text('SERIE', 2.14, 0.0, 0.2, INK); r.text('C', 2.85, 0.0, 0.46, INK);
      ring(r, 3.65, 0.02, 0.21); r.text('Nº1', 3.65, 0.02, 0.15, INK);
      r.line((c) => { c.moveTo(1.5, 0.38); c.lineTo(5.6, 0.12); }, 0.018, { c: INK }); r.line((c) => { c.moveTo(1.5, -0.44); c.lineTo(5.6, -0.08); }, 0.018, { c: INK });
    },
    metal: (r) => { r.base({ c: '#aeb4b6', r: 0.26, m: 0.75 }); r.swirls(0.1); for (let i = 0; i < 3; i++) r.rect(0.78 + i * 0.18, -0.18, 0.88 + i * 0.18, 0.18, { c: INK }); r.screws(1.44, -0.9, 1.44, 0.9); },
    vert: (r) => { r.base({ c: SILVER, r: 0.5, m: 0.15 }); r.line((c) => c.arc(POST + 0.17, 0.5, 0.52, 0, 7), 0.035, { c: INK }); r.text('Nº31', POST + 0.17, 0.5, 0.3, INK); },
    horiz: (r) => r.base({ c: SILVER, r: 0.5, m: 0.15 }),
  },
  low: { hull: [[0.3, tin], [0.8, tin], [1.5, silver], [2.6, shade], [3.4, silver], [4.4, shade]], art: [{ z: [1.5, 2.6], pts: [[2.0, -0.2], [2.4, -0.2], [2.4, 0.2], [2.0, 0.2]], color: black }], wing: [silver, shade], under: shade, tailplane: silver, fin: silver, rudder: [silver] },
  fit: (b) => {
    b.box(0.5, 0.5, 0.03, 'inside', 0, -0.06, 0.29); for (let i = 0; i < 5; i++) b.box(0.54, 0.02, 0.04, 'steel', 0, -0.26 + i * 0.1, 0.28); // radiator
    b.turned([[0.02, -0.12], [0.08, -0.1], [0.12, -0.02], [0.12, 0.12]], 'steel', 0, b.props[0]);
    for (const s of [-1, 1] as const) {
      bays(b, s, [2.55], 0.022, black, [0.13, 0.66], 0.42);
      for (const [z, f] of [[1.2, 0.13], [1.95, 0.66]]) b.strut(V(s * 0.36, 0.4, z), b.at(0, s, 0.55, f, false), 0.02, black, 2);
      b.strut(V(s * 0.38, 0.2, 0.75), V(s * 0.44, 0.16, 2.0), 0.035, 0x4a3c32); b.flame(s * 0.45, 0.15, 2.06, 0.35, 0.045);
      b.strut(V(s * 0.75, 0.18, 5.05), V(s * 0.05, -0.05, 5.15), 0.014, black, 1.5);
    }
    b.strut(V(0, -0.02, 5.1), V(0, -0.45, 5.55), 0.022, 'ash', 1.5);
  },
};
