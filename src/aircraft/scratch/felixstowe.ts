import { type Airframe } from './assemble';
import type { Region } from './paint';
import { V, ribsAt, sections } from './kit';
import { bays, gunRing, oval, pane, straight } from './parts';

/**
 * Felixstowe F.2A (1917): 29.1 m span, 14.1 m long. A flying boat that hunted
 * Zeppelins and submarines over the North Sea. Crews painted theirs in stripes
 * and zigzags, so that the others could find them if they came down on the water.
 */
const POST = 13.2, ENG = 2.35, HUB = 2.0, HIGH = 3.3, LOW = 0.95, LE = 3.9;
const WHITE = '#ece8da', BLACK = '#25272a', RED = '#a8301f', WOOD = '#8a653c', PC10 = '#5d5330', LINEN = '#d2c090';
const khaki = 0x675c36, brown = 0x5a502d, linen = 0xd2c090, white = 0xece8da, black = 0x25272a, red = 0xa8301f, wood = 0x8a653c;
const body = sections([
  oval(0, 0.18, 0.5, -0.1, 0.2, 2.4), oval(0.6, 0.62, 0.66, -0.75, -0.2, 2.4, 1.7), oval(1.8, 1.15, 0.72, -1.15, -0.45, 2.6, 1.8), oval(4, 1.5, 0.75, -1.35, -0.65, 1.7, 2), oval(6.6, 1.5, 0.74, -1.35, -0.65, 1.6, 2), oval(6.85, 1.35, 0.73, -1.0, -0.5, 1.7, 2), oval(8.8, 0.75, 0.68, -0.6, 0, 2.6, 2), oval(11, 0.4, 0.72, 0.0, 0.35, 3, 2), oval(POST, 0.08, 0.86, 0.45, 0.65, 3),
]);
const wing = (last: number, tip: number) => ({ ...straight(2.16, last, tip, 0.4, 0.2), ribs: ribsAt(0, last, 0.58), le: LE, thick: 0.055, camber: 0.04, spars: [0.12, 0.64], sheet: 2048 });
/** Zigzags along the hull, black and red on white. */
const dazzle = (r: Region): void => {
  r.base({ c: WHITE, r: 0.5 });
  const zig = (u: number, w: number, c: string) => r.fill((k) => { for (const [d, y] of [[0, 3], [0.9, 0.35], [0, -0.35], [0.9, -3]]) k.lineTo(u + d, y); for (const [d, y] of [[0.9, -3], [0, -0.35], [0.9, 0.35], [0, 3]]) k.lineTo(u + d + w, y); }, { c });
  for (let i = 0; i < 5; i++) zig(0.4 + i * 2.1, i % 2 ? 0.5 : 0.75, i % 2 ? RED : BLACK);
  r.fill((c) => { c.moveTo(-1, -1.45); c.lineTo(9, -1.45); c.lineTo(9, -5); c.lineTo(-1, -5); }, { c: WOOD, r: 0.45 });
};

export const FELIXSTOWE: Airframe = {
  key: 'felixstowe', insignia: 'rfc', scale: 0.52, offset: V(0, 0.7, -3.6), body, post: POST, metal: [0, 0.4], girth: 2.6, sealed: true,
  wings: [
    { ...wing(13.9, 14.55), y: HIGH, rise: 0.012, aileron: { x0: 9.6, x1: 13.8, chord: 0.66 }, top: { x: 11.8, f: 0.48, r: 0.92 } },
    { ...wing(9.9, 10.4), y: LOW, rise: 0.012, under: { x: 8.8, f: 0.48, r: 0.8 } },
  ],
  cockpit: { z: 2.7, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 12.85, y: 1.45, rudderY: 1.0, thick: 0.1,
    stab: [[0.05, 11.2, 1], [2.6, 11.4], [3.1, 11.8], [3.2, 12.8, 1], [0.05, 12.8, 1]],
    elev: [[0.1, 12.9, 1], [3.2, 12.9, 1], [3.1, 13.5], [2.7, 13.75], [0.7, 13.75], [0.2, 13.5, 1]],
    fin: [[10.2, 0.7, 1], [11.6, 1.5], [12.6, 2.45], [POST - 0.02, 2.6, 1], [POST - 0.02, 0.5, 1]],
    rudder: [[POST + 0.02, 0.35, 1], [POST + 0.02, 2.62, 1], [POST + 0.5, 2.6], [POST + 0.95, 2.1], [POST + 1.0, 1.2], [POST + 0.8, 0.55], [POST + 0.4, 0.3]],
  },
  retract: { x: 1.35, y: -1.55, z: 5.6, r: 0.42, top: -0.5, door: wood, leg: 0.09, third: { y: -1.5, z: 1.9, r: 0.32, top: -0.8 } },
  muzzles: [V(-0.1, 1.15, -0.3), V(0.1, 1.15, -0.3)],
  prop: { radius: 1.55, z: LE - 0.75, x: ENG, y: HUB, blades: 4, wood: true },
  side: { z: 9.6, y: 0.1, r: 0.36 },
  paint: {
    seed: 4545, tape: ['#776a40', '#e4d5ab'],
    top: (r) => r.base({ c: PC10, r: 0.62 }), under: (r) => r.base({ c: LINEN, r: 0.75 }),
    flank: (r) => { dazzle(r); r.text('N4545', 11.6, 0.12, 0.34, BLACK); },
    metal: (r) => r.base({ c: WHITE, r: 0.5 }),
    vert: (r) => { r.base({ c: WHITE, r: 0.7 }); for (let i = 0; i < 3; i++) r.fill((c) => { c.moveTo(10.2 + i * 1.0, 0); c.lineTo(11.0 + i * 1.0, 3); c.lineTo(11.4 + i * 1.0, 3); c.lineTo(10.6 + i * 1.0, 0); }, { c: i === 1 ? RED : BLACK }); ['#243a6b', WHITE, RED].forEach((c, i) => r.rect(POST + 0.34 * i, -1, POST + 0.34 * (i + 1) + 0.04, 3, { c })); },
    horiz: (r) => r.base({ c: PC10, r: 0.62 }),
  },
  low: {
    hull: [[0, white], [0.9, black], [1.6, white], [3.0, red], [3.6, white], [5.2, black], [5.9, white], [7.3, red], [7.9, white], [10.6, black], [11.2, white]], belly: wood,
    wing: [khaki, brown], under: linen, tailplane: khaki, fin: white, rudder: [0x243a6b, 0xe9e4d6, red],
  },
  fit: (b) => {
    // ---- the cabin, glazed all round, for two pilots
    const cab = [oval(1.75, 0.5, 0.75, 0.5, 0.65, 3), oval(2.35, 0.68, 1.22, 0.4, 0.7, 3), oval(3.4, 0.68, 1.26, 0.4, 0.7, 3), oval(4.3, 0.4, 0.8, 0.4, 0.6, 3)], at = sections(cab);
    b.fairing(cab, white);
    b.facets([...pane(at, 1.92, 2.32, 0.06, 0.75), ...pane(at, 2.45, 2.85, 0.95, 1.4), ...pane(at, 2.95, 3.35, 0.95, 1.4)], 0x7f98a3);
    gunRing(b, 0.74, 0.95, 0.38, -1, 2); gunRing(b, 0.8, 7.6, 0.4, 1);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.strut(V(s * 0.95, 0.35, 8.1), V(s * 1.75, 0.55, 8.5), 0.04, 'gun'); // waist gun
      b.fairing([oval(LE - 0.42, 0.36, HUB + 0.42, HUB - 0.42, HUB, 4), oval(LE + 0.2, 0.4, HUB + 0.44, HUB - 0.44, HUB, 3.4), oval(LE + 1.7, 0.36, HUB + 0.38, HUB - 0.4, HUB, 3), oval(LE + 2.9, 0.05, HUB + 0.08, HUB - 0.08, HUB, 2)], 0x7b817f, x);
      b.box(0.76, 0.9, 0.06, 'brass', x, HUB, LE - 0.46); for (let i = 0; i < 7; i++) b.box(0.68, 0.025, 0.02, 'inside', x, HUB - 0.34 + i * 0.11, LE - 0.5);
      b.rod(0.07, 0.4, 'steel', 'z', x, HUB, LE - 0.62);
      for (const q of [-1, 1]) { for (let i = 0; i < 6; i++) b.strut(V(x + q * 0.34, HUB + 0.24, LE + 0.2 + i * 0.2), V(x + q * 0.48, HUB + 0.28, LE + 0.26 + i * 0.2), 0.035, 0x5b4636); b.strut(V(x + q * 0.5, HUB + 0.28, LE + 0.2), V(x + q * 0.5, HUB + 0.28, LE + 1.9), 0.045, 0x5b4636); }
      b.flame(x + s * 0.5, HUB + 0.28, LE + 1.95, 0.5, 0.055);
      bays(b, s, [ENG + 0.95, 6.1, 9.0], 0.042, 'spruce', [0.12, 0.64], 0.8);
      for (const f of [0.12, 0.64]) {
        const z = LE + 2.16 * f;
        b.strut(V(s * 0.6, 0.6, z), b.at(1, s, 0.8, f, true), 0.04, 'spruce', 2.2); b.strut(b.at(1, s, 0.8, f, true), b.at(0, s, 0.8, f, false), 0.04, 'spruce', 2.2);
        for (const d of [-0.32, 0.32]) { b.strut(V(x + d, HUB - 0.38, z), b.at(1, s, ENG + s * d * 1.5, f, true), 0.038, 'spruce', 2.2); b.strut(V(x + d, HUB + 0.36, z), b.at(0, s, ENG + s * d * 1.3, f, false), 0.038, 'spruce', 2.2); }
        b.strut(V(s * 1.25, 0.0, z), b.at(1, s, 2.9, f, false), 0.045, 'spruce', 2.2);
        b.strut(b.at(1, s, 9.0, f, true), b.at(0, s, 12.0, f, false), 0.036, 'spruce', 2.2); // slanting struts out to the long upper tips
      }
      b.fairing([oval(LE - 0.5, 0.05, 0.5, 0.3), oval(LE + 0.1, 0.32, 0.68, 0.0, 0.35, 3), oval(LE + 1.7, 0.32, 0.68, 0.02, 0.35, 3), oval(LE + 2.6, 0.05, 0.6, 0.45)], white, s * 9.3);
      for (const z of [LE + 0.3, LE + 1.4]) b.strut(V(s * 9.3, 0.6, z), V(s * 9.3, LOW + 0.12, z), 0.04, 'spruce', 2);
      b.strut(V(s * 0.3, 0.45, 12.2), V(s * 2.2, 1.45, 12.2), 0.04, 'spruce', 2); b.wire(V(s * 2.6, 1.5, 12.2), V(0, 2.4, 12.7));
    }
  },
};
