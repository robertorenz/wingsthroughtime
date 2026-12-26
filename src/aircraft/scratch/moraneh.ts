import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';

/**
 * Morane-Saulnier H (1913): 9.1 m span, 5.8 m long. A slip of a monoplane with
 * a rotary in front, no fin at all, and wings that twist. Fokker's Eindecker
 * grew out of it.
 */
const POST = 5.35;
const LINEN = '#e6d9b4', linen = 0xe6d9b4, shade = 0xd4c69c;
const sq = (z: number, w: number, top: number, bot: number, k = 7) => oval(z, w, top, bot, (top + bot) / 2, k);
const body = sections([sq(0.3, 0.46, 0.46, -0.46, 2.1), sq(0.8, 0.41, 0.42, -0.44, 3.5), sq(1.6, 0.38, 0.4, -0.42), sq(2.6, 0.33, 0.35, -0.35), sq(4, 0.2, 0.24, -0.2), sq(POST, 0.05, 0.14, -0.04)]);

export const MORANEH: Airframe = {
  key: 'moraneh', insignia: 'french', scale: 1.16, offset: V(0, 1.42, -2.2), body, post: POST, metal: [0.3, 1.05], girth: 0.95,
  wings: [{
    ...straight(1.72, 4.3, 4.56, 0.1, 0.42), y: 0.2, le: 0.72, ribs: ribsAt(0.38, 4.3, 0.33), rise: 0.022, thick: 0.035, camber: 0.04, spars: [0.14, 0.66], sheet: 2048,
  }],
  cockpit: { z: 2.1, half: 0.4, width: 0.26, depth: 0.65 },
  tail: {
    hingeZ: 4.95, y: 0.12, rudderY: 0.1,
    elev: [[0.07, 4.72, 1], [0.6, 4.6], [1.15, 4.68], [1.35, 4.95], [1.32, 5.35], [1.05, 5.5], [0.35, 5.5, 1], [0.07, 5.15, 1]],
    rudder: [[POST + 0.01, -0.1, 1], [POST - 0.2, 0.2], [POST - 0.12, 0.62], [POST + 0.12, 0.78], [POST + 0.4, 0.62], [POST + 0.49, 0.25], [POST + 0.4, -0.12], [POST + 0.18, -0.24]],
  },
  gear: { y: -1.28, z: 1.15, track: 0.78, r: 0.32, legs: [V(0.33, -0.4, 0.75), V(0.33, -0.38, 1.75)], leg: 'steel', cover: linen },
  muzzles: [V(-0.6, 0.2, 0.5), V(0.6, 0.2, 0.5)],
  prop: { radius: 1.22, z: 0.18, rotary: 0.41 },
  paint: {
    seed: 1913, tape: ['#f2e8cb', '#ece0be'],
    top: (r) => r.base({ c: LINEN, r: 0.5 }), under: (r) => r.base({ c: '#dacca2', r: 0.55 }),
    flank: (r) => { r.base({ c: LINEN, r: 0.5 }); for (const z of [1.7, 2.6, 3.3, 3.95, 4.55]) r.rect(z - 0.014, -1, z + 0.014, 1, { c: '#94794a', a: 0.45 }); r.text('MORANE-SAULNIER', 3.35, 0.02, 0.13, '#2a241c'); },
    metal: (r) => { r.base({ c: '#c4c5c1', r: 0.3, m: 0.7 }); r.swirls(0.08); r.screws(1.0, -0.9, 1.0, 0.9); },
    vert: (r) => r.base({ c: LINEN, r: 0.5 }), horiz: (r) => r.base({ c: LINEN, r: 0.5 }),
  },
  low: { hull: [[0.3, 0xb9bab5], [1.05, linen], [2.6, shade], [4, linen]], wing: [linen, shade], under: shade, tailplane: linen, fin: linen, rudder: [linen] },
  fit: (b) => {
    b.turned([[0.4, 0.34], [0.44, -0.02], [0.49, -0.1], [0.51, 0.0], [0.5, 0.5]], 'alu', 0.75);
    const king = V(0, 1.12, 1.5), foot = V(0, -1.22, 1.55);
    for (const s of [-1, 1] as const) {
      for (const z of [1.2, 1.75]) b.strut(V(s * 0.3, 0.38, z), king, 0.017, 'steel', 1.8);
      b.strut(V(s * 0.3, -0.4, 1.75), foot, 0.02, 'steel', 1.8);
      for (const x of [1.6, 3.4]) for (const f of [0.14, 0.66]) { b.wire(king, b.at(0, s, x, f, true)); b.wire(f < 0.5 ? V(s * 0.5, -1.24, 1.15) : foot, b.at(0, s, x, f, false)); }
    }
    b.strut(V(0, -0.1, 4.6), V(0, -0.5, 5.0), 0.022, 'ash', 1.5); b.strut(V(0, -0.02, 5.1), V(0, -0.5, 5.0), 0.016, 'steel');
  },
};
