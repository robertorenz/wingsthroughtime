import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, oval, ring, sharp } from './parts';

/**
 * Dassault Super Étendard (1978): 9.6 m span, 14.31 m long. A small French carrier jet with
 * one great missile. This one is Argentine, of the squadron that made the Exocet known to
 * all the world in 1982: dark grey over white, an Exocet under one wing, a tank under the other.
 */
const POST = 12.7, Y = -0.06, TIP = 4.8;
const SEA = '#4d5b66', WHITE = '#e6e8e4', INK = '#1d2226', BLUE = '#74acd6';
const sea = 0x566571, deep = 0x47545f, white = 0xe6e8e4, black = 0x25292c;
const body = sections([
  oval(0, 0.04, -0.06, -0.14), oval(0.6, 0.24, 0.16, -0.32, -0.08), oval(1.6, 0.42, 0.4, -0.54, -0.06), oval(3.0, 0.52, 0.62, -0.66, -0.02), oval(4.6, 0.56, 0.72, -0.68, 0, 2.2), oval(7.2, 0.6, 0.76, -0.66, 0.02, 2.2), oval(9.6, 0.54, 0.68, -0.54, 0.04), oval(11.6, 0.44, 0.56, -0.38, 0.08), oval(POST, 0.38, 0.48, -0.28, 0.1),
]);
const W = cranked([[0.5, 5.2], [3.5, 8.35], [3.56, 8.15], [4.6, 9.2], [TIP, 9.6]], [[0.5, 9.4], [1.5, 9.45], [4.6, 10.35], [TIP, 10.35]], 0.4);

export const SUPERETENDARD: Airframe = {
  key: 'superetendard', insignia: 'argentina', scale: 0.92, offset: V(0, 1.15, -6.6), body, post: POST, metal: [0, 1.5], girth: 1.35, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: -0.05, thick: 0.06, camber: 0.004, spars: [0.2, 0.72], taut: true,
    aileron: { x0: 2.6, x1: 4.5, chord: 0.4 }, top: { x: 2.9, f: 0.5, r: 0.36 }, sheet: 2048,
  }],
  cockpit: { z: 3.0, half: 0.5, width: 0.33, depth: 0.85 },
  canopy: {
    frame: sea, blown: true, frames: [2.42, 2.6],
    keys: [oval(1.95, 0.17, 0.52, 0.38, 0.44, 2.7, 2), oval(2.42, 0.35, 0.94, 0.42, 0.52, 2.4, 2), oval(3.0, 0.4, 1.13, 0.46, 0.58, 2.1, 2), oval(3.7, 0.37, 1.08, 0.52, 0.64, 2, 2), oval(4.9, 0.15, 0.84, 0.62, 0.72, 2, 2)],
  },
  tail: {
    hingeZ: 13.1, y: 1.12, rudderY: 0.65, post: 12.3, rake: 0.5, thick: 0.08,
    elev: sharp([0.08, 11.75], [1.62, 13.0], [1.72, 13.6], [0.08, 13.35]),
    fin: sharp([8.0, 0.68], [9.6, 0.95], [12.05, 2.95], [13.45, 2.95], [12.3, 0.66], [12.25, 0.4], [8.0, 0.4]),
    rudder: sharp([12.35, 0.7], [13.4, 2.65], [13.95, 2.65], [13.4, 0.7]),
  },
  side: { z: 8.9, y: 0.12, r: 0.28 },
  retract: { x: 1.6, y: -1.55, z: 7.9, r: 0.36, top: -0.2, door: white, leg: 0.06, third: { y: -1.6, z: 2.9, r: 0.26, top: -0.5 } },
  muzzles: [V(-0.5, -0.5, 4.0), V(0.5, -0.5, 4.0)],
  paint: {
    seed: 1982, tape: [SEA, WHITE],
    top: (r) => r.base({ c: SEA, r: 0.5 }), under: (r) => r.base({ c: WHITE, r: 0.5 }),
    flank: (r) => {
      r.base({ c: SEA, r: 0.5 }); r.rect(-1, -3, 14, -0.12, { c: WHITE, r: 0.5 }); panels(r, [2.2, 3.9, 5.6, 7.4, 9.4, 11.2], [0.38]);
      r.text('ARMADA', 10.4, 0.22, 0.3, WHITE);
      r.rect(12.2, -2, 13, 2, { c: '#6f6b65', r: 0.4, m: 0.6 });
    },
    metal: (r) => { r.base({ c: SEA, r: 0.5 }); r.rect(-1, -3, 3, -0.12, { c: WHITE, r: 0.5 }); r.rect(-1, -2, 0.75, 2, { c: INK, r: 0.6 }); panels(r, [1.44], []); },
    vert: (r) => { r.base({ c: SEA, r: 0.5 }); [BLUE, '#f1efe6', BLUE].forEach((c, i) => r.fill((k) => { const a = 12.35 + i * 0.2; k.moveTo(a + 0.45, 1.5); k.lineTo(a + 0.88, 2.3); k.lineTo(a + 1.1, 2.3); k.lineTo(a + 0.67, 1.5); }, { c })); r.text('202', 11.2, 1.35, 0.36, WHITE); },
    horiz: (r) => r.base({ c: SEA, r: 0.5 }),
  },
  low: {
    hull: [[0, black], [0.75, sea], [1.6, deep], [3.0, sea], [4.6, deep], [7.2, sea], [9.6, deep], [12.2, 0x6f6b65]], belly: white,
    wing: [sea, deep], under: white, tailplane: sea, fin: sea, rudder: [deep],
  },
  fit: (b) => {
    b.rod(0.02, 0.6, 'steel', 'z', 0, -0.1, -0.25);
    b.fairing([oval(4.4, 0.2, 0.92, 0.6), oval(6.4, 0.2, 0.9, 0.6), oval(9.6, 0.06, 0.78, 0.5)], sea);
    b.rod(0.33, 0.5, 0x5d5a57, 'z', 0, 0.1, POST + 0.2, 0.38); b.rod(0.29, 0.02, 'inside', 'z', 0, 0.1, POST + 0.46); b.glow(0, 0.1, POST + 0.48, 0.21); b.flame(0, 0.1, POST + 0.5, 1.5, 0.2);
    b.strut(V(0, -0.42, 10.6), V(0, -0.3, 12.5), 0.035, 'steel'); // arrester hook
    for (const s of [-1, 1] as const) {
      b.fairing([oval(3.72, 0.2, 0.36, -0.36, 0, 2.6), oval(4.3, 0.27, 0.42, -0.42, 0, 2.6), oval(6.2, 0.24, 0.4, -0.42, 0, 2.4), oval(8.0, 0.05, 0.2, -0.2, 0)], sea, s * 0.62); // cheeks of the intakes
      b.box(0.3, 0.6, 0.03, 'inside', s * 0.66, 0, 3.71);
      b.rod(0.035, 0.5, 'gun', 'z', s * 0.5, -0.46, 4.1);
      b.on(s);
      const f = b.at(0, s, 3.5, 0.05, true); b.box(0.03, 0.1, 1.2, deep, f.x, f.y + 0.03, f.z + 0.6);
      const p = b.at(0, s, 2.0, 0.35, false); b.box(0.07, 0.24, 1.2, white, p.x, p.y - 0.1, p.z);
      if (s > 0) missile(b, p.x, p.y - 0.42, p.z - 2.6, 4.7, 0.175, 0xd6d9d6); // the Exocet
      else b.fairing([ring(p.z - 2.4, 0.04, p.y - 0.5), ring(p.z - 1.2, 0.27, p.y - 0.5), ring(p.z + 0.8, 0.28, p.y - 0.5), ring(p.z + 2.4, 0.05, p.y - 0.5)], white, p.x); // and the tank that balances it
      const q = b.at(0, s, 4.7, 0.2, true); b.blob(0.05, 0.04, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, q.x, q.y, q.z);
      b.on(0);
    }
  },
};
