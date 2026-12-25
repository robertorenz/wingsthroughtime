import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { coat, oval, spat } from './parts';

/**
 * Stipa-Caproni (1932): 14.3 m span, 6 m long. A flying barrel: the whole
 * fuselage is a tube with the engine and propeller inside it, and the crew of
 * two sit in a hump on top. A ducted fan, years before anybody had a use for it.
 */
const POST = 4.9, TIP = 7.15, BACK = 5.75;
const cream = 0xefe6cc, blue = 0x4f86b5, deep = 0x3f6f9a;
const body = sections([oval(0.75, 0.12, 1.36, 1.1, 1.2), oval(1.3, 0.34, 1.72, 0.9, 1.2), oval(2.2, 0.42, 1.92, 0.8, 1.2), oval(3.3, 0.4, 1.94, 0.8, 1.2), oval(4.2, 0.26, 1.66, 0.8, 1.15), oval(POST, 0.05, 1.18, 0.95, 1.05)]);
const oval2 = (x: number): number => Math.sqrt(Math.max(0, 1 - (x / TIP) ** 2.4));

export const STIPA: Airframe = {
  key: 'stipa', insignia: 'french', scale: 0.76, offset: V(0, 1.1, -2.3), body, post: POST, metal: [0.75, 1.3], girth: 1.4,
  wings: [{
    chord: 1.9, tip: TIP, le: 1.55, y: 0.05, rise: 0.045, lead: (x) => 0.55 * (1 - oval2(x)), trail: (x) => 0.58 + 1.35 * oval2(x), thick: 0.13, camber: 0.03, spars: [0.2, 0.66], ribs: ribsAt(1.15, 6.75, 0.4),
    aileron: { x0: 3.9, x1: 6.5, chord: 0.36 }, sheet: 2048,
  }],
  cockpit: { z: 2.15, half: 0.3, width: 0.25, depth: 0.7 }, crew: [{ z: 3.2, half: 0.3, width: 0.25, depth: 0.7 }],
  tail: {
    hingeZ: 5.75, y: 0.0, rudderY: 0.1, post: 5.8,
    stab: [[0.2, 5.1, 1], [0.95, 5.1], [2.0, 5.35], [2.15, 5.72, 1], [0.2, 5.72, 1]],
    elev: [[0.06, 5.78, 1], [2.15, 5.78, 1], [2.0, 6.15], [1.2, 6.3], [0.06, 6.3, 1]],
    fin: [[4.4, 0.95, 1], [5.1, 1.75], [5.76, 2.05, 1], [5.76, 0.8, 1]],
    rudder: [[5.8, -0.85, 1], [5.8, 2.05, 1], [6.2, 1.9], [6.4, 1.2], [6.35, 0], [6.15, -0.75]],
  },
  muzzles: [V(-0.5, 1.4, 0.4), V(0.5, 1.4, 0.4)],
  prop: { radius: 0.96, z: 0.32 },
  paint: {
    seed: 1932, tape: ['#d8cfb4', '#cfc6aa'],
    top: (r, w) => { r.base({ c: '#efe6cc', r: 0.45 }); r.fill((c) => { for (let x = 0; x <= TIP; x += 0.25) c.lineTo(x, 0.1 - w.lead(x)); for (let x = TIP; x >= 0; x -= 0.25) c.lineTo(x, -w.lead(x) - 0.42 * oval2(x)); }, { c: '#4f86b5', r: 0.42 }); },
    under: coat('#e6ddc2', 0.5),
    flank: coat('#efe6cc', 0.42), metal: coat('#4f86b5', 0.4),
    vert: (r) => { r.base({ c: '#efe6cc', r: 0.45 }); for (const [i, c] of [[0, '#2f7a4a'], [1, '#f3efe2'], [2, '#b3281f']] as const) r.rect(5.8 + i * 0.22, -2, 6.02 + i * 0.22, 3, { c, r: 0.45 }); },
    horiz: coat('#efe6cc', 0.45),
  },
  low: { hull: [[0.75, blue], [1.3, cream], [2.2, 0xe0d7bd], [3.3, cream], [4.2, 0xe0d7bd]], wing: [cream, 0xe0d7bd], under: 0xd8cfb5, tailplane: cream, fin: cream, rudder: [0x2f7a4a, 0xf3efe2, 0xb3281f] },
  fit: (b) => {
    // ---- the barrel, blue at the mouth and cream behind, with its lining
    b.turned([[1.03, 0.02], [1.13, 0.0], [1.2, 0.12], [1.27, 0.5], [1.29, 1.0]], blue);
    b.turned([[1.29, 1.0], [1.28, 2.0], [1.21, 3.4], [1.1, 4.6], [0.96, BACK]], cream);
    b.turned([[0.94, BACK], [1.0, 4.6], [1.0, 3.0], [0.98, 1.0], [1.03, 0.02]], 0xd9cfb4);
    b.turned([[0.96, BACK], [0.94, BACK]], deep);
    // ---- the Gipsy engine in the middle of the tube
    b.fairing([oval(0.5, 0.12, 0.12, -0.12), oval(0.8, 0.2, 0.2, -0.32), oval(2.4, 0.22, 0.22, -0.38), oval(3.4, 0.04, 0.05, -0.05)], 0x6f7478);
    for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.strut(V(x * 0.15, y * 0.15, 1.8), V(x * 1.0, y * 1.0, 1.8), 0.035, deep, 4);
    b.turned([[0.02, -0.32], [0.09, -0.22], [0.14, -0.05], [0.14, 0.1]], 'alu', 0, b.props[0]);
    for (const s of [-1, 1]) {
      b.strut(V(s * 0.62, -1.0, 1.4), V(s * 0.86, -1.36, 1.4), 0.05, cream, 3);
      b.wheel(s * 0.86, -1.5, 1.4, 0.27, blue);
      spat(b, s * 0.86, -1.46, 1.4, 0.3, blue);
    }
    b.strut(V(0, -1.0, 5.2), V(0, -1.35, 5.45), 0.03, 'steel');
    b.wheel(0, -1.4, 5.5, 0.1, 0x3c4147);
  },
};
