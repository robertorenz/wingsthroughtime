import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';

/**
 * Vickers Vimy (1919): 20.7 m span, 13.3 m long. Alcock and Brown's bomber,
 * with petrol where the bombs were: two men side by side in an open cockpit,
 * two Rolls-Royce Eagles, and the Atlantic underneath.
 */
const POST = 12.5, ENG = 2.75, HUB = 0.5, HIGH = 2.1, LOW = -0.86, LE = 3.0, TWIN = 1.55;
const CLOTH = '#ddd3b4', cloth = 0xddd3b4, shade = 0xc9be9c, wood = 0x8f673c, grey = 0x7b817f, INK = '#1c1b19';
const body = sections([
  oval(0, 0.42, 0.3, -0.42, -0.05, 2.6, 3), oval(0.45, 0.6, 0.56, -0.66, -0.05, 2.8, 4), oval(1.6, 0.64, 0.66, -0.78, -0.05, 3.2, 7), oval(5.6, 0.62, 0.66, -0.76, -0.05, 3.4, 8), oval(9, 0.42, 0.6, -0.42, 0.06, 3.4, 8), oval(POST, 0.08, 0.5, 0.06, 0.26, 3, 6),
]);
const wing = { ...straight(3.2, 9.6, 10.35, 0.6, 0.35), ribs: ribsAt(0, 9.6, 0.48), le: LE, rise: 0.045, thick: 0.055, camber: 0.038, spars: [0.13, 0.64], sheet: 2048 };
const POSTS = [ENG, 5.9, 9.0];

export const VIMY: Airframe = {
  key: 'vimy', insignia: 'rafA', scale: 0.66, offset: V(0, 1.2, -3.9), body, post: POST, metal: [0, 0.4], girth: 1.3,
  wings: [
    { ...wing, y: HIGH, aileron: { x0: 6.5, x1: 9.5, chord: 0.6 } },
    { ...wing, y: LOW, aileron: { x0: 6.5, x1: 9.5, chord: 0.6 } },
  ],
  cockpit: { z: 2.35, half: 0.42, width: 0.5, abreast: 0.25 },
  tail: {
    hingeZ: 11.95, y: 1.4, rudderY: 0.6, post: 12.1, twin: TWIN, thick: 0.08,
    stab: [[0.03, 10.5, 1], [2.3, 10.6], [2.45, 10.9], [2.45, 11.93, 1], [0.03, 11.93, 1]],
    elev: [[0.08, 11.97, 1], [2.45, 11.97, 1], [2.45, 12.5], [2.2, 12.75], [0.08, 12.75, 1]],
    rudder: [[11.35, -0.25, 1], [11.3, 0.4], [11.35, 1.3, 1], [12.75, 1.3, 1], [12.95, 0.7], [12.85, 0.0], [12.4, -0.32]],
  },
  muzzles: [V(-1, 0, 1.5), V(1, 0, 1.5)],
  prop: { radius: 1.6, z: LE - 0.42, x: ENG, y: HUB, blades: 4 },
  paint: {
    seed: 1907, tape: ['#ece4cb', '#e6dcbd'],
    top: (r) => r.base({ c: CLOTH, r: 0.75 }), under: (r) => r.base({ c: '#d2c7a5', r: 0.78 }),
    flank: (r) => {
      r.base({ c: CLOTH, r: 0.74 });
      r.rect(0, -2, 3.3, 2, { c: '#8f6a41', r: 0.5 });
      for (const z of [0.9, 1.9, 2.9]) r.screws(z, -1, z, 1, 0.12, 'rgba(20,20,18,0.4)');
      for (const z of [4.2, 5.2, 6.2, 7.2, 8.2, 9.2, 10.2, 11.2]) r.rect(z - 0.015, -1, z + 0.015, 1, { c: '#8a7446', a: 0.35, h: 0.58 });
      r.text('VICKERS VIMY', 7.6, 0.06, 0.34, INK); r.text('ROLLS-ROYCE', 7.6, -0.28, 0.2, INK);
    },
    metal: (r) => { r.base({ c: '#8f6a41', r: 0.5 }); r.screws(0.36, -1, 0.36, 1, 0.1); },
    vert: (r) => r.base({ c: CLOTH, r: 0.75 }), horiz: (r) => r.base({ c: CLOTH, r: 0.75 }),
  },
  low: { hull: [[0, 0x7d5c38], [0.45, wood], [1.6, 0x7d5c38], [3.3, cloth], [5.6, shade], [7.4, cloth], [9, shade], [10.6, cloth]], wing: [cloth, shade], under: shade, tailplane: cloth, fin: cloth, rudder: [cloth] },
  fit: (b) => {
    // ---- the lower half of the box tail
    b.facets([[V(0, 0.02, 10.6), V(2.4, 0.02, 10.75), V(2.45, 0.02, 12.7), V(0, 0.02, 12.7)], [V(0, -0.03, 10.6), V(2.4, -0.03, 10.75), V(2.45, -0.03, 12.7), V(0, -0.03, 12.7)]], cloth);
    b.strut(V(-2.4, 0, 10.68), V(2.4, 0, 10.68), 0.035, cloth); b.strut(V(-2.4, 0, 12.7), V(2.4, 0, 12.7), 0.03, cloth);
    b.strut(V(0.42, -0.72, 0.9), V(0.42, -1.55, 0.55), 0.04, 'ash'); b.strut(V(-0.42, -0.72, 0.9), V(-0.42, -1.55, 0.55), 0.04, 'ash'); // nose skid
    b.strut(V(-0.42, -1.55, 0.55), V(0.42, -1.55, 0.55), 0.05, 'ash');
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.fairing([
        { z: LE - 0.12, w: 0.4, top: HUB + 0.55, mid: HUB, bot: HUB - 0.5, kt: 5, kb: 5 }, { z: LE + 0.5, w: 0.42, top: HUB + 0.55, mid: HUB, bot: HUB - 0.5, kt: 4, kb: 4 },
        { z: LE + 2.1, w: 0.4, top: HUB + 0.46, mid: HUB, bot: HUB - 0.46, kt: 3, kb: 3 }, { z: LE + 3.5, w: 0.05, top: HUB + 0.08, mid: HUB, bot: HUB - 0.08, kt: 2, kb: 2 },
      ], grey, x);
      b.box(0.86, 1.12, 0.07, 'brass', x, HUB + 0.02, LE - 0.16); // radiator, square to the wind
      for (let i = 0; i < 9; i++) b.box(0.78, 0.02, 0.02, 'inside', x, HUB - 0.42 + i * 0.11, LE - 0.205);
      b.rod(0.07, 0.4, 'steel', 'z', x, HUB, LE - 0.3);
      for (const q of [-1, 1]) for (let i = 0; i < 6; i++) b.strut(V(x + q * 0.38, HUB + 0.3, LE + 0.3 + i * 0.22), V(x + q * 0.52, HUB + 0.34, LE + 0.36 + i * 0.22), 0.035, 0x5b4636);
      b.strut(V(x + s * 0.54, HUB + 0.34, LE + 0.3), V(x + s * 0.54, HUB + 0.34, LE + 2.5), 0.045, 0x5b4636);
      b.flame(x + s * 0.54, HUB + 0.34, LE + 2.55, 0.5, 0.055);
      const lo = (q: number, f: number) => b.at(1, s, q, f, true), hi = (q: number, f: number) => b.at(0, s, q, f, false);
      for (const f of [0.13, 0.64]) {
        b.strut(V(s * 0.5, 0.6, LE + 3.2 * f), hi(0.55, f), 0.034, 'spruce', 2);
        for (const d of [-0.44, 0.44]) { b.strut(lo(ENG + d, f), V(x + s * d, HUB - 0.35, LE + 3.2 * f), 0.038, 'spruce', 2.2); b.strut(V(x + s * d, HUB + 0.35, LE + 3.2 * f), hi(ENG + d, f), 0.038, 'spruce', 2.2); }
        for (const q of POSTS.slice(1)) b.strut(lo(q, f), hi(q, f), 0.04, 'spruce', 2.4);
        POSTS.forEach((q, i) => { const on = POSTS[i + 1]; if (on) { b.wire(lo(q, f), hi(on, f)); b.wire(hi(q, f), lo(on, f)); } });
        b.wire(V(s * 0.6, 0.55, LE + 3.2 * f), lo(ENG, f)); b.wire(V(s * 0.6, -0.7, LE + 3.2 * f), hi(ENG, f));
      }
      for (const q of POSTS.slice(1)) { b.wire(lo(q, 0.13), hi(q, 0.64)); b.wire(lo(q, 0.64), hi(q, 0.13)); }
      for (const d of [-0.42, 0.42]) {
        const hub = V(x + d * 0.4, -1.9, LE + 1.2);
        b.wheel(x + d * 1.3, -1.9, LE + 1.2, 0.5, cloth);
        b.strut(hub, lo(ENG + d, 0.13), 0.036, grey, 2); b.strut(hub, lo(ENG + d, 0.64), 0.036, grey, 2);
      }
      b.rod(0.04, 1.2, 'steel', 'x', x, -1.9, LE + 1.2);
      for (const z of [10.9, 11.9]) { b.strut(V(s * 2.2, 0.02, z), V(s * 2.2, 1.38, z), 0.026, 'spruce', 2); b.strut(V(s * 0.3, 0.5, z), V(s * 0.5, 1.38, z), 0.026, 'spruce', 2); }
      b.wire(V(s * 2.2, 0.02, 11), V(s * 0.5, 1.38, 11)); b.wire(V(s * 0.3, 0.3, 11), V(s * 2.2, 1.38, 11));
    }
    b.blob(0.41, 0.35, 0.22, wood, 0, -0.06, 0.02); // nose, faired over where the gunner used to sit
    b.strut(V(0, 0.1, 11.5), V(0, -0.5, 12.1), 0.05, 'ash', 1.5);
  },
};
