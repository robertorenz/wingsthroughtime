import { type Airframe, type WingSpec } from './assemble';
import { V, ribsAt, sections } from './kit';
import { coat, oval, pane, straight } from './parts';

/**
 * Caproni Ca.60 Transaereo (1921): 30.5 m span, 22.6 m long. A houseboat for a
 * hundred passengers under three triplanes one behind another: nine wings,
 * eight Liberty engines, and just enough height to come down hard.
 */
const POST = 22, TIP = 15.25, CHORD = 2.75, SETS = [1.7, 10.0, 18.3], DECKS = [2.05, 4.45, 6.85], ENGINE = 5.6, MID = 4.3;
const cream = 0xe6dcc0, linen = 0xe2d3a8, wood = 0x8a5a2f, dark = 0x5d3b1f, WINDOW = 0x2a3338;
const body = sections([
  oval(0, 0.3, 1.0, -0.2, 0.4, 3), oval(0.9, 1.1, 1.5, -1.0, 0.3, 3.4), oval(2.6, 1.6, 1.85, -1.55, 0.3, 4), oval(6, 1.75, 1.95, -1.75, 0.3, 4.4), oval(12, 1.75, 1.95, -1.75, 0.3, 4.4), oval(17, 1.55, 1.9, -1.35, 0.3, 4), oval(20.5, 0.95, 1.75, -0.4, 0.6, 3.4), oval(POST, 0.35, 1.5, 0.5, 1, 3),
]);
const wing = (le: number, y: number): WingSpec => ({
  ...straight(CHORD, 14.6, TIP), y, le, rise: 0.012, thick: 0.075, camber: 0.05, spars: [0.14, 0.68], ribs: ribsAt(0, 14.6, 0.9), sheet: 1024,
  ...(le === SETS[1] ? {} : { aileron: { x0: 9.6, x1: 14.4, chord: 0.6 } }),
});

export const CA60: Airframe = {
  key: 'ca60', insignia: 'french', scale: 0.46, offset: V(0, 0.6, -5.2), body, post: POST, metal: [0, 0.9], girth: 3.6, civil: true, sealed: true,
  wings: SETS.flatMap((le) => DECKS.map((y) => wing(le, y))),
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  retract: { x: 1.9, y: -1.9, z: 11.0, r: 0.5, top: -0.4, door: wood, leg: 0.12, third: { y: -1.9, z: 3.2, r: 0.42, top: -1.0 } },
  muzzles: [V(-1.6, 0, 1.5), V(1.6, 0, 1.5)],
  prop: { radius: 1.65, z: SETS[0] - 1.0, x: ENGINE, y: MID, outer: { x: ENGINE, y: MID, z: SETS[2] + 3.9 }, more: [{ x: 0, y: MID, z: SETS[0] - 1.0 }, { x: 0, y: MID, z: SETS[0] + 4.0 }, { x: 0, y: MID, z: SETS[2] - 1.0 }, { x: 0, y: MID, z: SETS[2] + 3.9 }] },
  paint: {
    seed: 60, tape: ['#cfbd8c', '#c5b382'],
    top: coat('#e2d3a8', 0.7), under: coat('#d8c899', 0.75),
    flank: (r) => {
      r.base({ c: '#e6dcc0', r: 0.5 });
      r.rect(0, -6, 23, -0.75, { c: '#8a5a2f', r: 0.45 });
      r.rect(0, -0.75, 23, -0.62, { c: '#5d3b1f', r: 0.5 });
      r.text('TRANSAEREO', 11, -0.45, 0.6, '#5d3b1f');
      for (let z = 1; z < 22; z += 1.5) r.line((c) => { c.moveTo(z, -6); c.lineTo(z, -0.75); }, 0.03, { c: 'rgba(40,24,10,0.6)' });
    },
    metal: (r) => { r.base({ c: '#e6dcc0', r: 0.5 }); r.rect(-1, -6, 3, -0.75, { c: '#8a5a2f', r: 0.45 }); },
    vert: coat('#e2d3a8'), horiz: coat('#e2d3a8'),
  },
  low: { hull: [[0, cream], [0.9, 0xd9cfb2], [2.6, cream], [6, 0xd9cfb2], [12, cream], [17, 0xd9cfb2], [20.5, cream]], belly: wood, wing: [linen, 0xd3c395], under: 0xcdbd8e, tailplane: linen, fin: linen, rudder: [linen] },
  fit: (b) => {
    b.facets(Array.from({ length: 11 }, (_, i) => pane(body, 2.3 + i * 1.45, 3.45 + i * 1.45, 1.05, 1.5, 2)).flat(), WINDOW); // the panoramic cabin
    b.facets(pane(body, 0.75, 1.6, 0.1, 0.9), WINDOW);
    for (const le of SETS) {
      const front = le + CHORD * 0.14, rear = le + CHORD * 0.7;
      for (const s of [-1, 1]) for (const x of [1.5, 5.6, 9.8, 13.6]) for (const i of [0, 1]) {
        for (const z of [front, rear]) b.strut(V(s * x, DECKS[i], z), V(s * x, DECKS[i + 1] + 0.1, z), 0.06, wood, 2.2);
        if (x < 13) b.wire(V(s * x, DECKS[i], front), V(s * (x + 4), DECKS[i + 1], front));
        if (x < 13) b.wire(V(s * x, DECKS[i + 1], front), V(s * (x + 4), DECKS[i], front));
      }
    }
    for (const s of [-1, 1]) {
      for (const y of [MID - 0.5, MID + 0.5]) b.strut(V(s * ENGINE, y, SETS[0] + 2.6), V(s * ENGINE, y, SETS[2] + 0.4), 0.1, wood, 1); // the booms that tie the wings together
      for (let z = 5; z < 18; z += 2.6) b.strut(V(s * ENGINE, MID - 0.5, z), V(s * ENGINE, MID + 0.5, z + 1.3), 0.05, wood);
      // ---- steadying floats
      for (const z of [11, 14]) b.strut(V(s * 1.6, 0.6, z - 0.6), V(s * 4.6, -0.9, z - 0.6), 0.09, wood, 2);
      b.fairing([oval(8.6, 0.05, -0.8, -0.9), oval(10, 0.5, -0.55, -1.4, -0.9, 3), oval(14, 0.5, -0.55, -1.4, -0.9, 3), oval(16.4, 0.05, -0.75, -0.85)], wood, s * 4.6);
    }
    // ---- engines: tractors in front, pushers behind, and one of each on the centreline
    for (const [x, z] of [[-ENGINE, 0], [ENGINE, 0], [0, 0], [-ENGINE, 1], [ENGINE, 1], [0, 1]]) {
      const from = SETS[z * 2];
      b.fairing([oval(from - 0.85, 0.3, MID + 0.35, MID - 0.4), oval(from - 0.4, 0.42, MID + 0.5, MID - 0.5, MID, 3), oval(from + 2.8, 0.42, MID + 0.5, MID - 0.5, MID, 3), oval(from + 3.85, 0.24, MID + 0.3, MID - 0.3)], 0x6f7478, x);
      b.box(0.7, 0.8, 0.06, 0x3a3d40, x, MID + 0.05, from - 0.88);
      for (const q of [0, 1, 2, 3]) b.rod(0.05, 0.4, 'steel', 'x', x, MID + 0.45, from + 0.1 + q * 0.4);
    }
    // ---- rudders between the rear wings
    for (const x of [-8.2, -3.4, 3.4, 8.2]) b.facets([0, 1].map((i) => [V(0.03, DECKS[i] + 0.2, 20.9), V(0.03, DECKS[i + 1] - 0.05, 20.9), V(0.03, DECKS[i + 1] - 0.05, 22.5), V(0.03, DECKS[i] + 0.2, 22.5)]), linen, x);
    b.box(0.5, 0.3, 0.1, dark, 0, 1.6, 21.9);
  },
};
