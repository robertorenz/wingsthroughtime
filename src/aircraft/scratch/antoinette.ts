import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, skinPoint, tapered } from './parts';
import { airman, hoop, veeEight } from './frames';

/**
 * Antoinette VII (1909): 12.8 m span, 11.5 m long. A racing boat with wings, by
 * a man who built engines for racing boats. Hubert Latham flew it to within
 * sight of Dover, two days after Blériot had got there.
 */
const POST = 10.55;
const CEDAR = '#a5642f', cedar = 0xa5642f, dark = 0x8b5226, CLOTH = '#e2d6b4', cloth = 0xe2d6b4, shade = 0xd0c39d;
const hull = (z: number, w: number, top: number, bot: number) => oval(z, w, top, bot, top - 0.12, 8, 1.15);
const body = sections([hull(0.45, 0.16, 0.2, -0.26), hull(1.2, 0.36, 0.26, -0.5), hull(3, 0.43, 0.3, -0.64), hull(5, 0.4, 0.3, -0.58), hull(8, 0.22, 0.22, -0.26), hull(POST, 0.05, 0.16, -0.04)]);

export const ANTOINETTE: Airframe = {
  key: 'antoinette', insignia: 'french', scale: 0.84, offset: V(0, 1.3, -3.9), body, post: POST, metal: [0.45, 1.0], sealed: true,
  wings: [{ ...tapered({ root: 3.3, tipChord: 2.3, tip: 6.4, last: 6.25, sweep: 0.13, round: 0.06 }), y: 0.1, le: 2.3, ribs: ribsAt(0.36, 6.25, 0.4), rise: 0.1, thick: 0.045, camber: 0.04, spars: [0.2, 0.62], sheet: 2048 }],
  cockpit: { z: 5.0, half: 0.5, width: 0.27, depth: 0.55 },
  tail: {
    hingeZ: 9.95, y: 0.1, rudderY: 0.1,
    stab: [[0.03, 7.3, 1], [1.5, 9.6, 1], [1.5, 9.93, 1], [0.03, 9.93, 1]],
    elev: [[0.16, 9.98, 1], [1.5, 9.98, 1], [0.3, 11.45, 1], [0.16, 11.45, 1]],
    fin: [[7.3, 0.2, 1], [9.9, 1.12, 1], [POST - 0.02, 1.16, 1], [POST - 0.02, 0.1, 1]],
    keel: [[8.4, -0.16, 1], [10.0, -0.62, 1], [POST - 0.02, -0.62, 1], [POST - 0.02, 0.06, 1]],
    rudder: [[POST + 0.02, 0.16, 1], [POST + 0.02, 1.16, 1], [11.5, 0.16, 1], [POST + 0.16, 0.05, 1], [11.2, -0.1, 1], [POST + 0.02, -0.62, 1]],
  },
  muzzles: [V(-0.7, 0.3, 1.9), V(0.7, 0.3, 1.9)],
  prop: { radius: 1.1, z: 0.0 },
  paint: {
    seed: 1909, tape: ['#efe5c8', '#eadfbf'],
    top: (r) => r.base({ c: CLOTH, r: 0.5 }), under: (r) => r.base({ c: '#d6c9a4', r: 0.55 }),
    flank: (r) => { r.base({ c: CLOTH, r: 0.6 }); r.plywood(0.9, -1.1, 6.1, 1.1, CEDAR); r.rect(6.06, -1.1, 6.14, 1.1, { c: '#6b4020' }); r.text('ANTOINETTE', 3.1, -0.2, 0.26, '#efe3c2'); },
    metal: (r) => r.plywood(0, -1.1, 1.2, 1.1, CEDAR),
    vert: (r) => r.base({ c: CLOTH, r: 0.6 }), horiz: (r) => r.base({ c: CLOTH, r: 0.6 }),
  },
  low: { hull: [[0.45, dark], [1.2, cedar], [3, dark], [5, cedar], [6.1, cloth], [8, shade]], wing: [cloth, shade], under: shade, tailplane: cloth, fin: cloth, rudder: [cloth] },
  fit: (b) => {
    b.rod(0.05, 0.6, 'steel', 'z', 0, 0, 0.3); b.rod(0.14, 0.05, 'brass', 'z', 0, 0, 0.08);
    veeEight(b, 0, 0.26, 1.35, 1.05);
    const top = V(0, 1.75, 3.35), foot = V(0, -1.35, 3.0);
    b.strut(V(0, 0.25, 3.35), top, 0.032, 'ash', 1.6); b.strut(V(0, -0.55, 3.0), foot, 0.045, 'ash', 1.8);
    for (const s of [-1, 1] as const) {
      // ---- posts through the middle of each wing, and the wires that hold it
      const up = b.at(0, s, 3.3, 0.36, true).add(V(0, 1.15, 0)), dn = b.at(0, s, 3.3, 0.36, false).add(V(0, -1.05, 0));
      b.strut(dn, up, 0.026, 'ash', 1.6);
      for (const f of [0.2, 0.62]) {
        for (const x of [1.7, 5.4]) { b.wire(up, b.at(0, s, x, f, true)); b.wire(dn, b.at(0, s, x, f, false)); }
        b.wire(top, b.at(0, s, 3.3, f, true)); b.wire(foot, b.at(0, s, 3.3, f, false));
      }
      b.wire(top, up); b.wire(foot, dn);
      // ---- the condenser: long tubes along the sides of the boat
      for (let i = 0; i < 5; i++) { const t = s * (1.72 + i * 0.1); b.strut(skinPoint(body, 3.2, t, 0.03), skinPoint(body, 4.6, t, 0.03), 0.018, 'copper'); b.strut(skinPoint(body, 4.6, t, 0.03), skinPoint(body, 6.0, t, 0.03), 0.018, 'copper'); }
      hoop(b, V(s * 0.5, 0.24, 4.85), 0.24, 'x'); b.rod(0.03, 0.14, 'brass', 'x', s * 0.45, 0.24, 4.85); // one wheel to climb, one to turn
      b.wheel(s * 0.45, -1.42, 3.0, 0.32, cloth); b.strut(foot, V(s * 0.38, -1.42, 3.0), 0.03, 'steel');
      b.strut(V(s * 0.3, -0.35, 2.4), V(s * 0.12, -1.35, 2.9), 0.024, 'ash', 1.6);
      b.wire(V(s * 1.2, 0.12, 9.7), V(0, 1.05, 10.2)); b.wire(V(s * 1.2, 0.08, 9.7), V(0, -0.55, 10.2));
    }
    b.strut(V(0, -1.35, 3.0), V(0, -1.5, 1.7), 0.04, 'ash', 1.6); b.strut(V(0, -1.5, 1.7), V(0, -1.2, 0.75), 0.04, 'ash', 1.6); // skid to save the propeller
    b.strut(V(0, -0.35, 1.3), V(0, -1.46, 1.6), 0.028, 'ash', 1.6);
    b.rod(0.29, 0.03, 'leather', 'y', 0, 0.3, 5.0); b.rod(0.24, 0.04, 'inside', 'y', 0, 0.305, 5.0); airman(b, 0, -0.1, 5.06, 0x4a4f57, 0x8a7a5c, true);
    b.strut(V(0, -0.2, 8.6), V(0, -0.85, 9.1), 0.026, 'ash', 1.5);
  },
};
