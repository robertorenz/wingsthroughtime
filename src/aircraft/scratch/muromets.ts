import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { centreFin, oval, pane, straight } from './parts';

/**
 * Sikorsky Ilya Muromets (1914): 29.8 m span, 17.5 m long. The first bomber with
 * four engines, and before that a passenger aircraft with a heated saloon: a
 * glass-fronted cabin, a very long upper wing and a promenade on the roof.
 */
const POST = 16.4, INNER = 2.75, OUTER = 5.5, HUB = 0.55, HIGH = 2.3, LOW = -0.55, LE = 2.9;
const CLOTH = '#d9cfae', WOOD = '#8a653c', WHITE = '#ece8da', BLUE = '#2b4a86', RED = '#a8301f', INK = '#1c1b19';
const cloth = 0xd9cfae, shade = 0xc7bc98, wood = 0x8a653c, deep = 0x775532, WINDOW = 0x9fb8c2;
const body = sections([
  oval(0, 0.5, 0.72, -0.72, 0, 4, 5), oval(0.35, 0.72, 0.98, -0.86, 0, 5, 7), oval(3.6, 0.76, 1.04, -0.88, 0, 5.5, 8), oval(5.2, 0.62, 0.84, -0.72, 0, 5, 8), oval(10, 0.42, 0.62, -0.4, 0.06, 4.5, 7), oval(14.2, 0.24, 0.48, -0.12, 0.14, 4, 6), oval(POST, 0.07, 0.38, 0.06, 0.2, 3, 5),
]);
const wing = (last: number, tip: number, chord: number) => ({ ...straight(chord, last, tip, 0.12, 0.3), ribs: ribsAt(0, last, 0.6), thick: 0.05, camber: 0.04, spars: [0.13, 0.64], sheet: 2048 });
const POSTS = [INNER, OUTER, 8.0, 10.3];

export const MUROMETS: Airframe = {
  key: 'muromets', insignia: 'imperial', scale: 0.47, offset: V(0, 1.15, -3.2), body, post: POST, metal: [0, 0.4], girth: 1.75, sealed: true,
  wings: [
    { ...wing(14.2, 14.9, 2.7), y: HIGH, le: LE, rise: 0.02, aileron: { x0: 9.6, x1: 14.0, chord: 0.75 }, top: { x: 12.0, f: 0.46, r: 0.95 } },
    { ...wing(10.5, 11.0, 2.4), y: LOW, le: LE + 0.1, rise: 0.03, under: { x: 9.2, f: 0.48, r: 0.85 } },
  ],
  cockpit: { z: 1.5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 15.6, y: 0.56, rudderY: 0.75, post: 15.75, twin: 1.75, thick: 0.1,
    stab: [[0.05, 13.4, 1], [2.6, 13.6], [3.7, 14.2], [3.8, 15.57, 1], [0.05, 15.57, 1]],
    elev: [[0.1, 15.63, 1], [3.8, 15.63, 1], [3.7, 16.4], [3.2, 16.75], [0.6, 16.75], [0.2, 16.5, 1]],
    rudder: [[15.1, 0.62, 1], [15.1, 1.7], [15.5, 2.15], [16.3, 2.15], [16.8, 1.7], [16.8, 0.62, 1]],
  },
  side: { z: 8.2, y: 0.1, r: 0.36 },
  muzzles: [V(-0.6, 1.4, 1.2), V(0.6, 1.4, 1.2)],
  prop: { radius: 1.3, z: LE - 0.75, x: INNER, y: HUB, outer: { x: OUTER, y: HUB, z: LE - 0.75 } },
  paint: {
    seed: 1914, tape: ['#e6dcbd', '#e2d8b8'],
    top: (r) => r.base({ c: CLOTH, r: 0.75 }), under: (r) => r.base({ c: '#cfc4a0', r: 0.77 }),
    flank: (r) => {
      r.base({ c: CLOTH, r: 0.74 });
      r.rect(0, -3, 5.0, 3, { c: WOOD, r: 0.5 });
      for (const z of [0.9, 1.9, 2.9, 3.9, 4.9]) r.screws(z, -1.6, z, 1.6, 0.16, 'rgba(20,20,18,0.4)');
      for (let z = 6; z < 16; z += 1.1) r.rect(z - 0.02, -1.6, z + 0.02, 1.6, { c: '#8a7446', a: 0.4, h: 0.58 });
      for (const [i, c] of [WHITE, BLUE, RED].entries()) r.fill((k) => { k.moveTo(9.4, 0.42 - i * 0.24); k.lineTo(12.4, 0.36 - i * 0.2); k.lineTo(12.4, 0.16 - i * 0.2); k.lineTo(9.4, 0.18 - i * 0.24); }, { c }); // the tricolour
      r.text('ИЛЬЯ МУРОМЕЦЪ', 2.3, -0.5, 0.32, WHITE);
      r.line((c) => c.rect(3.7, -0.75, 0.75, 1.5), 0.04, { c: INK, a: 0.7 }); // the cabin door
    },
    metal: (r) => { r.base({ c: WOOD, r: 0.5 }); r.screws(0.34, -1.6, 0.34, 1.6, 0.12); },
    vert: (r) => r.base({ c: CLOTH, r: 0.75 }), horiz: (r) => r.base({ c: CLOTH, r: 0.75 }),
  },
  low: {
    hull: [[0, deep], [0.35, wood], [1.8, deep], [3.6, wood], [5.2, cloth], [7.4, shade], [10, cloth], [12.2, shade], [14.2, cloth]],
    art: [[0xece8da, 0.44], [0x2b4a86, 0.24], [0xa8301f, 0.04]].map(([color, y]) => ({ z: [10, 12.2] as [number, number], pts: [[10.05, y - 0.16], [12.1, y - 0.12], [12.1, y + 0.03], [10.05, y + 0.03]] as [number, number][], color })),
    wing: [cloth, shade], under: shade, tailplane: cloth, fin: cloth, rudder: [cloth],
  },
  fit: (b) => {
    b.facets([ // the glass front and the saloon windows
      [V(0.02, 0.62, -0.02), V(0.44, 0.6, -0.02), V(0.46, -0.1, -0.02), V(0.02, -0.1, -0.02)],
      ...pane(body, 0.45, 1.05, 0.72, 1.45), ...pane(body, 1.2, 1.7, 0.78, 1.4), ...pane(body, 1.95, 2.4, 0.8, 1.35), ...pane(body, 2.7, 3.15, 0.8, 1.35),
    ], WINDOW);
    b.box(0.98, 1.42, 0.03, wood, 0, 0, 0.02);
    for (const y of [0.62, 0.26, -0.1]) b.box(1.0, 0.04, 0.05, 'ash', 0, y, -0.03);
    for (const x of [-0.46, 0, 0.46]) b.box(0.04, 0.74, 0.05, 'ash', x, 0.26, -0.03);
    // ---- the promenade on the roof, and its rail
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) b.strut(V(s * 0.45, 0.8, 5.8 + i * 0.7), V(s * 0.45, 1.45, 5.8 + i * 0.7), 0.018, 'steel');
      b.strut(V(s * 0.45, 1.45, 5.8), V(s * 0.45, 1.45, 9.3), 0.02, 'steel');
    }
    centreFin(b, [[13.9, 0.45], [14.6, 1.6], [15.2, 2.3], [16.2, 2.35], [16.8, 1.8], [16.8, 0.45], [13.9, 0.4]], 0.045, cloth);
    b.strut(V(0, 0.1, 15.3), V(0, -0.75, 16.1), 0.06, 'ash', 1.5);
    for (const s of [-1, 1] as const) {
      const hi = (x: number, f: number) => b.at(0, s, x, f, false), lo = (x: number, f: number) => b.at(1, s, x, f, true);
      for (const e of [INNER, OUTER]) { // Sunbeam engines between the wings, a radiator each side
        const x = s * e;
        b.fairing([oval(LE - 0.5, 0.14, HUB + 0.16, HUB - 0.2, HUB, 3), oval(LE - 0.2, 0.26, HUB + 0.3, HUB - 0.34, HUB, 4), oval(LE + 1.2, 0.26, HUB + 0.3, HUB - 0.34, HUB, 4), oval(LE + 1.7, 0.08, HUB + 0.1, HUB - 0.2, HUB, 3)], 0x6d7374, x);
        for (let i = 0; i < 4; i++) b.box(0.3, 0.16, 0.2, 'cylinder', x, HUB + 0.36, LE + i * 0.32);
        for (const q of [-1, 1]) b.box(0.07, 0.75, 0.6, 'brass', x + q * 0.4, HUB, LE + 0.5);
        b.rod(0.05, 0.5, 'steel', 'z', x, HUB, LE - 0.55);
        b.strut(V(x + 0.3, HUB + 0.35, LE + 0.2), V(x + 0.3, HUB + 0.4, LE + 1.9), 0.05, 0x5b4636);
        b.flame(x + 0.3, HUB + 0.4, LE + 1.95, 0.6, 0.07);
        for (const q of [-0.3, 0.3]) for (const f of [0.15, 0.6]) b.strut(lo(e + q, f), V(x + q * 0.7, HUB - 0.2, LE + 2.4 * f + 0.1), 0.035, 'spruce', 2);
      }
      for (const f of [0.13, 0.64]) {
        for (const x of POSTS) b.strut(lo(x, f), hi(x, f), 0.045, 'spruce', 2.4);
        b.strut(V(s * 0.6, 0.98, LE + 2.5 * f), hi(0.6, f), 0.04, 'spruce', 2.2);
        POSTS.forEach((x, i) => { const on = POSTS[i + 1]; if (on) { b.wire(lo(x, f), hi(on, f)); b.wire(hi(x, f), lo(on, f)); } });
        b.wire(lo(10.3, f), hi(13.4, f)); b.wire(V(s * 0.75, -0.7, LE + 2.4 * f), hi(INNER, f));
        b.strut(b.at(0, s, 10.3, f, true), V(s * 10.3, HIGH + 1.2, LE + 2.5 * f), 0.03, 'spruce'); // king posts for the overhang
        b.wire(V(s * 10.3, HIGH + 1.18, LE + 2.5 * f), b.at(0, s, 13.4, f, true)); b.wire(V(s * 10.3, HIGH + 1.18, LE + 2.5 * f), b.at(0, s, 8.0, f, true));
      }
      // ---- wheels in fours, with skids between them
      const y = -2.15, x = s * 2.0;
      for (const d of [-0.62, -0.42, 0.42, 0.62]) b.wheel(x + d, y, LE + 1.3, 0.5, cloth);
      b.rod(0.05, 1.4, 'steel', 'x', x, y, LE + 1.3);
      for (const d of [-0.2, 0.2]) {
        b.strut(V(x + d, y - 0.12, LE - 0.5), V(x + d, y - 0.12, LE + 2.9), 0.05, 'ash', 1.4);
        for (const f of [0.15, 0.7]) b.strut(V(x + d, y - 0.1, LE + 0.3 + f * 1.8), b.at(1, s, 2.0 + d, f, false), 0.045, 'spruce', 2);
      }
      b.strut(V(s * 0.24, 0.1, 14.2), V(s * 2.4, 0.5, 14.4), 0.04, 'spruce', 2);
      b.wire(V(s * 3.2, 0.6, 14.6), V(0, 2.2, 15.2));
    }
  },
};
