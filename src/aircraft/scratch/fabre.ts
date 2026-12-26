import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, tapered } from './parts';
import { NONE, airman, plane } from './frames';

/**
 * Fabre Hydravion (1910): 14 m span, 8.5 m long. The first aircraft to take off
 * from water. It flies tail first, its cloth is hung like sails behind open
 * lattice beams, and the pilot sits astride the top one.
 */
const LE = 5.55, TOP = 0.2, BOT = -1.1;
const SAIL = '#e8dec4', sail = 0xe8dec4, shade = 0xd8cca8, ash = 0x9b6b3c, hullWood = 0xa9743f;

export const FABRE: Airframe = {
  key: 'fabre', insignia: 'french', scale: 0.76, offset: V(0, 1.35, -4.6), body: sections(NONE), post: 6.5, metal: [0, 1], faceted: true,
  wings: [{ ...tapered({ root: 1.65, tipChord: 1.05, tip: 7.0, last: 6.8, sweep: 0.0, round: 0.1 }), y: 0.0, le: LE, ribs: ribsAt(0, 6.8, 0.5), rise: 0.11, thick: 0.02, camber: 0.06, spars: [0.05, 0.6], sheet: 2048 }],
  cockpit: { z: 4.9, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 0.55, y: 0.72, rudderY: 0.4, post: 6.45, fore: true,
    elev: [[0.02, 0.5, 1], [1.45, 0.5, 1], [1.4, 1.1], [1.1, 1.2], [0.02, 1.25, 1]],
    keel: [[6.3, -0.12, 1], [7.1, -0.12, 1], [7.1, -1.05, 1], [6.3, -1.05, 1]],
    rudder: [[6.45, 0.35, 1], [6.45, 1.6, 1], [7.1, 1.6, 1], [7.1, 0.35, 1]],
  },
  muzzles: [V(-0.5, 0.2, 2.6), V(0.5, 0.2, 2.6)],
  prop: { radius: 1.25, z: 8.15 },
  paint: {
    seed: 1910, tape: ['#f3ebd4', '#efe6cc'],
    top: (r) => r.base({ c: SAIL, r: 0.75 }), under: (r) => r.base({ c: '#dacead', r: 0.78 }), flank: (r) => r.base({ c: SAIL }), metal: (r) => r.base({ c: SAIL }),
    vert: (r) => r.base({ c: SAIL, r: 0.75 }), horiz: (r) => r.base({ c: SAIL, r: 0.75 }),
  },
  low: { hull: [[0, sail]], wing: [sail, shade], under: shade, tailplane: sail, fin: sail, rudder: [sail] },
  fit: (b) => {
    /** Henri Fabre's beam: two thin rails with a zigzag between them. */
    const beam = (p: ReturnType<typeof V>, q: ReturnType<typeof V>, n: number, deep = 0.12) => {
      const at = (k: number, up: number) => p.clone().lerp(q, k).add(V(0, up * deep, 0));
      for (const u of [-1, 1]) b.strut(at(0, u), at(1, u), 0.022, ash, 1.7);
      for (let i = 0; i < n; i++) b.strut(at(i / n, i % 2 ? 1 : -1), at((i + 1) / n, i % 2 ? -1 : 1), 0.014, ash, 1.8);
    };
    beam(V(0, TOP, 0.45), V(0, TOP, 7.5), 22); beam(V(0, BOT, 0.75), V(0, BOT, 7.0), 20);
    for (const z of [0.95, 3.9, 6.3]) b.strut(V(0, BOT, z), V(0, TOP, z), 0.036, ash, 2.4);
    b.wire(V(0, TOP, 0.95), V(0, BOT, 3.9)); b.wire(V(0, BOT, 0.95), V(0, TOP, 3.9)); b.wire(V(0, TOP, 3.9), V(0, BOT, 6.3)); b.wire(V(0, BOT, 3.9), V(0, TOP, 6.3));
    // ---- foreplanes
    b.strut(V(0, TOP, 0.6), V(0, 0.75, 0.6), 0.03, ash, 1.8);
    plane(b, -1.15, 1.15, -0.45, 0.95, 0.7, sail, ash);
    beam(V(-1.45, 0.74, 0.48), V(1.45, 0.74, 0.48), 12, 0.08); beam(V(-1.15, -0.45, 0.6), V(1.15, -0.45, 0.6), 10, 0.08);
    const float = (x: number, z: number) => {
      b.fairing([oval(z, 0.42, -1.72, -1.82, -1.77, 3), oval(z + 0.4, 0.55, -1.52, -1.98, -1.8, 3, 4), oval(z + 1.4, 0.55, -1.58, -2.02, -1.82, 3, 5), oval(z + 2.0, 0.48, -1.92, -2.02, -1.97, 3)], hullWood, x);
      for (const q of [z + 0.45, z + 1.4]) b.strut(V(x - 0.5, -1.55, q), V(x + 0.5, -1.55, q), 0.024, ash);
    };
    float(0, 0.1); float(-2.1, 5.3); float(2.1, 5.3);
    for (const x of [-0.35, 0.35]) { b.strut(V(x, -1.56, 0.6), V(0, BOT, 0.95), 0.024, ash, 1.8); b.strut(V(x, -1.6, 1.5), V(0, BOT, 1.3), 0.02, ash, 1.8); }
    for (const s of [-1, 1] as const) {
      const root = b.at(0, s, 0.05, 0, true), tip = b.at(0, s, 6.85, 0, true);
      beam(root, tip, 22, 0.13);
      for (const [z, f] of [[5.75, 0.1], [6.7, 0.65]]) for (const d of [-0.35, 0.35]) b.strut(V(s * 2.1 + d, -1.56, z), b.at(0, s, 2.1 + s * d * 0.6, f, false), 0.024, ash, 1.8);
      b.strut(V(s * 1.7, -1.56, 5.8), V(0, BOT, 6.3), 0.024, ash, 1.8);
      // ---- wing posts and their wires
      const post = b.at(0, s, 4.0, 0, false), foot = post.clone().add(V(0, -1.0, 0));
      b.strut(post, foot, 0.024, ash, 2);
      b.wire(foot, V(s * 2.1, -1.5, 5.75)); b.wire(foot, b.at(0, s, 6.6, 0.05, false)); b.wire(foot, b.at(0, s, 2.2, 0.05, false));
      b.wire(V(0, 1.55, 6.45), b.at(0, s, 4.0, 0.05, true)); b.wire(V(0, 0.75, 0.6), V(s * 1.4, 0.74, 0.5));
    }
    b.strut(V(0, TOP, 6.45), V(0, 1.62, 6.45), 0.026, ash, 1.8);
    airman(b, 0, 0.3, 4.9, 0x3b4048, 0xe9e2cf); b.box(0.24, 0.05, 0.4, 'leather', 0, 0.32, 4.95);
    b.strut(V(0, TOP, 4.3), V(0, 0.68, 4.45), 0.02, 'steel');
    b.rod(0.17, 0.6, 'copper', 'z', 0, 0.55, 5.75);
    b.radial(0.42, 7, 7.75); b.rod(0.06, 0.7, 'steel', 'z', 0, 0, 7.8); b.rod(0.2, 0.04, 'steel', 'z', 0, 0.05, 7.45);
  },
};
