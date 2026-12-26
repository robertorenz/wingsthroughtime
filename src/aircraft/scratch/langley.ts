import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';
import { NONE, airman, curtain, girder } from './frames';

/**
 * Langley Aerodrome A (1903): 14.8 m span, 16 m long. Four silk wings in two
 * pairs, one behind the other like a dragonfly's, on a frame of steel tube. A
 * catapult threw it off a houseboat, twice, and twice it fell in the river.
 */
const FRONT = 2.2, BACK = 9.0, PX = 2.0, PZ = 7.55, WY = 0.35;
const SILK = '#ece4cd', silk = 0xece4cd, shade = 0xdbd1b4, tube = 0x59606a;
const wing = { ...tapered({ root: 3.3, tipChord: 3.3, tip: 7.38, last: 7.25, sweep: 0, round: 0.03 }), y: WY, ribs: ribsAt(0.42, 7.25, 0.4), rise: 0.13, thick: 0.016, camber: 0.055, spars: [0.02, 0.4, 0.72], sheet: 2048 };

export const LANGLEY: Airframe = {
  key: 'langley', insignia: 'star42', scale: 0.7, offset: V(0, 1.35, -5.4), body: sections(NONE), post: 13, metal: [0, 1], faceted: true,
  wings: [{ ...wing, le: FRONT }, { ...wing, le: BACK }],
  cockpit: { z: 5.6, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 13.4, y: 0.1, rudderY: 0.1, post: 13.4, thick: 0.05,
    elev: [[0.03, 12.7, 1], [1.45, 14.6, 1], [1.45, 15.2, 1], [0.03, 15.95, 1]],
    rudder: [[12.7, 0.1, 1], [14.6, 1.5, 1], [15.2, 1.5, 1], [15.95, 0.1, 1], [15.2, -1.3, 1], [14.6, -1.3, 1]],
  },
  muzzles: [V(-0.7, 0, 1.6), V(0.7, 0, 1.6)],
  prop: { radius: 1.3, z: PZ, x: PX, y: 0 },
  paint: {
    seed: 1903, tape: ['#f7f1de', '#f2ebd6'],
    top: (r) => r.base({ c: SILK, r: 0.55 }), under: (r) => r.base({ c: '#dfd5b9', r: 0.6 }), flank: (r) => r.base({ c: SILK }), metal: (r) => r.base({ c: SILK }),
    vert: (r) => { r.base({ c: SILK, r: 0.55 }); for (const v of [-0.55, 0.1, 0.8]) r.rect(12, v - 0.02, 16, v + 0.02, { c: '#a9905c', a: 0.6 }); }, horiz: (r) => r.base({ c: SILK, r: 0.55 }),
  },
  low: { hull: [[0, silk]], wing: [silk, shade], under: shade, tailplane: silk, fin: silk, rudder: [silk] },
  fit: (b) => {
    b.strut(V(0, 0.1, 0.1), V(0, 0.1, 14.6), 0.05, tube); // the backbone, with its bowsprit
    for (const s of [-1, 1] as const) {
      girder(b, [V(s * 0.42, 0.2, 2.2), V(s * 0.42, 0.2, 12.2)], [V(s * 0.42, -0.65, 3.0), V(s * 0.42, -0.65, 11.4)], 9, 0.03, tube);
      b.strut(V(s * 0.42, 0.2, 2.2), V(0, 0.1, 0.9), 0.026, tube); b.strut(V(s * 0.42, 0.2, 12.2), V(0, 0.1, 13.0), 0.026, tube); b.strut(V(s * 0.42, -0.65, 3.0), V(s * 0.42, 0.2, 2.2), 0.026, tube); b.strut(V(s * 0.42, -0.65, 11.4), V(s * 0.42, 0.2, 12.2), 0.026, tube);
      // ---- cross shafts out to the propellers
      const x = s * PX;
      b.strut(V(0, 0, 7.1), V(x, 0, 7.1), 0.045, 'steel'); b.blob(0.13, 0.13, 0.17, 'brass', x, 0, 7.1); b.strut(V(x, 0, 7.1), V(x, 0, PZ), 0.04, 'steel');
      for (const z of [6.3, 8.0]) { b.strut(V(s * 0.42, 0.2, z), V(x, 0.02, 7.1), 0.024, tube); b.strut(V(s * 0.42, -0.65, z), V(x, -0.02, 7.1), 0.024, tube); }
      // ---- wires from the masts to all four wings, and floats under them
      [[FRONT, 0], [BACK, 1]].forEach(([z, i]) => {
        const top = V(0, 2.0, z + 1.2), foot = V(0, -2.0, z + 1.2);
        for (const q of [2.4, 4.8, 7.0]) for (const f of [0.03, 0.4, 0.72]) { if (f !== 0.72 || q > 3) b.wire(top, b.at(i, s, q, f, true)); b.wire(foot, b.at(i, s, q, f, false)); }
        b.on(0);
      });
      for (const z of [3.4, 10.2]) { b.rod(0.17, 1.1, 0xb9bdb9, 'z', s * 0.62, -1.15, z); for (const d of [-0.55, 0.55]) b.blob(0.17, 0.17, 0.22, 0xb9bdb9, s * 0.62, -1.15, z + d); for (const d of [-0.3, 0.3]) b.strut(V(s * 0.62, -1.0, z + d), V(s * 0.42, -0.65, z + d), 0.022, tube); }
      b.wire(V(0, 0.95, 12.0), V(s * 1.3, 0.12, 14.6));
    }
    for (const z of [FRONT + 1.2, BACK + 1.2]) { b.strut(V(0, 0.1, z), V(0, 2.0, z), 0.03, tube); b.strut(V(0, -0.65, z), V(0, -2.0, z), 0.03, tube); for (const y of [0.2, -0.65]) b.strut(V(-0.42, y, z), V(0.42, y, z), 0.026, tube); }
    // ---- Manly's five-cylinder engine lies across the frame, the pilot's boat hangs in front of it
    b.radial(0.5, 5, 7.1); b.rod(0.34, 0.5, 'copper', 'z', 0, -0.25, 8.6); b.rod(0.16, 1.0, 'brass', 'z', 0, 0.42, 9.4);
    b.fairing([{ z: 4.4, w: 0.08, top: -0.6, mid: -0.75, bot: -0.95, kt: 3, kb: 2 }, { z: 5.2, w: 0.32, top: -0.5, mid: -0.8, bot: -1.25, kt: 6, kb: 2.4 }, { z: 6.2, w: 0.3, top: -0.5, mid: -0.8, bot: -1.2, kt: 6, kb: 2.4 }, { z: 6.7, w: 0.06, top: -0.6, mid: -0.75, bot: -0.95, kt: 3, kb: 2 }], silk);
    airman(b, 0, -0.62, 5.7, 0xe6ddc8, 0x8a7a5c, true); // Manly wore a cork-lined jacket
    curtain(b, V(0, -1.75, 11.0), V(0, -0.7, 11.0), 1.2, silk); b.strut(V(0, -1.8, 10.42), V(0, -0.6, 10.42), 0.024, tube); // rudder under the middle
  },
};
