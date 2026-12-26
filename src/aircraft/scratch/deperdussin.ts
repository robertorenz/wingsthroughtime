import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { ring, straight } from './parts';

/**
 * Deperdussin Monocoque (1912): 6.65 m span, 6.1 m long. A shell of thin tulip
 * wood with nothing inside it, a spinner as wide as a barrel, and the first
 * aircraft to pass 200 km/h.
 */
const POST = 5.72;
const WOOD = '#b9793d', wood = 0xb9793d, dark = 0xa3672f, CLOTH = '#ddd2b0', cloth = 0xddd2b0, shade = 0xcbbf9a, INK = '#1c1a18';
const body = sections([ring(0.32, 0.5), ring(0.75, 0.52), ring(1.6, 0.5), ring(2.8, 0.43, 0.02), ring(4.2, 0.26, 0.06), { z: POST, w: 0.04, top: 0.2, mid: 0.1, bot: 0, kt: 2, kb: 2 }]);

export const DEPERDUSSIN: Airframe = {
  key: 'deperdussin', insignia: 'french', scale: 1.38, offset: V(0, 1.45, -2.5), body, post: POST, metal: [0.32, 0.95], girth: 0.95,
  wings: [{
    ...straight(1.5, 2.95, 3.33, 0.18, 0.3), y: 0.16, le: 1.05, ribs: ribsAt(0.42, 2.95, 0.28), rise: 0.02, thick: 0.035, camber: 0.035, spars: [0.14, 0.68], sheet: 2048,
  }],
  cockpit: { z: 2.72, half: 0.36, width: 0.25, depth: 0.7 },
  tail: {
    hingeZ: 5.35, y: 0.1, rudderY: 0.1,
    stab: [[0.03, 4.3, 1], [0.5, 4.45], [1.05, 5.05], [1.12, 5.34, 1], [0.03, 5.34, 1]],
    elev: [[0.05, 5.36, 1], [1.12, 5.36, 1], [1.05, 5.7], [0.7, 5.88], [0.12, 5.75, 1]],
    fin: [[4.45, 0.3, 1], [5.2, 0.62], [POST - 0.012, 0.72, 1], [POST - 0.012, 0.14, 1]],
    rudder: [[POST + 0.012, -0.16, 1], [POST + 0.012, 0.74, 1], [POST + 0.24, 0.7], [POST + 0.42, 0.4], [POST + 0.38, 0], [POST + 0.18, -0.18]],
  },
  muzzles: [V(-0.6, 0.2, 0.9), V(0.6, 0.2, 0.9)],
  prop: { radius: 1.15, z: 0.2, rotary: 0.42 },
  paint: {
    seed: 1912, tape: ['#ece3c8', '#e5dab8'],
    top: (r) => r.base({ c: CLOTH, r: 0.7 }), under: (r) => r.base({ c: '#d2c6a0', r: 0.72 }),
    flank: (r) => {
      r.plywood(0.9, -1, 6, 1, WOOD);
      r.fill((c) => c.arc(3.75, 0.02, 0.2, 0, 7), { c: '#efe8d4' });
      r.text('F1', 3.75, 0.01, 0.24, INK);
      r.text('DEPERDUSSIN', 2.3, -0.32, 0.12, '#efe8d4');
    },
    metal: (r) => { r.base({ c: '#c3bfb2', r: 0.32, m: 0.65 }); r.swirls(0.08); r.screws(0.9, -0.9, 0.9, 0.9); },
    vert: (r) => r.base({ c: CLOTH, r: 0.7 }), horiz: (r) => r.base({ c: CLOTH, r: 0.7 }),
  },
  low: { hull: [[0.32, 0xb9b6aa], [0.95, wood], [1.8, dark], [2.8, wood], [4.2, dark]], wing: [cloth, shade], under: shade, tailplane: cloth, fin: cloth, rudder: [cloth] },
  fit: (b) => {
    b.turned([[0.4, 0.36], [0.43, 0.02], [0.5, -0.02], [0.535, 0.06], [0.53, 0.34]], 'alu'); // cowl ring
    b.onProp(() => b.blob(0.36, 0.36, 0.4, 0xc9bfae, 0, 0, -0.42));
    b.rod(0.05, 0.9, 'brass', 'z', 0.28, 0.42, 1.5);
    const king = V(0, 0.98, 1.85);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.2, 0.44, 1.55), king, 0.018, 'steel', 1.8); b.strut(V(s * 0.2, 0.42, 2.25), king, 0.018, 'steel', 1.8);
      // ---- each side of the undercarriage is one bent plywood frame
      const heel = V(s * 0.52, -1.02, 1.35);
      b.strut(V(s * 0.3, -0.36, 0.85), heel, 0.045, 'ash', 2.4); b.strut(V(s * 0.3, -0.36, 1.95), heel, 0.045, 'ash', 2.4);
      b.strut(V(s * 0.52, -1.05, 1.05), V(s * 0.52, -1.05, 1.75), 0.03, 'ash', 1.8);
      b.wheel(s * 0.66, -1.02, 1.35, 0.3, cloth);
      for (const f of [0.14, 0.68]) for (const x of [1.35, 2.6]) { b.wire(king, b.at(0, s, x, f, true)); b.wire(V(s * 0.5, -0.98, 1.0 + f), b.at(0, s, x, f, false)); }
      b.wire(V(s * 0.8, 0.12, 5.3), V(0, 0.65, 5.6));
    }
    b.strut(V(-0.55, -1.02, 1.35), V(0.55, -1.02, 1.35), 0.026, 'steel', 1.8);
    b.fairing([{ z: 3.0, w: 0.17, top: 0.62, mid: 0.4, bot: 0.3, kt: 2, kb: 2 }, { z: 3.3, w: 0.15, top: 0.58, mid: 0.38, bot: 0.28, kt: 2, kb: 2 }, { z: 4.2, w: 0.03, top: 0.36, mid: 0.3, bot: 0.24, kt: 2, kb: 2 }], wood); // headrest
    b.strut(V(0, -0.1, 4.7), V(0, -0.45, 5.05), 0.022, 'ash', 1.4);
  },
};
