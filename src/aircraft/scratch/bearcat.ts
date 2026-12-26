import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, tapered } from './parts';

/**
 * Grumman F8F Bearcat (1945): 10.92 m span, 8.61 m long. The biggest engine Grumman had in
 * the smallest body that would hold it, on legs long enough for its great propeller. In
 * the blue and gold of the Blue Angels, who flew it from 1946.
 */
const POST = 7.75, LE = 1.75, Y = -0.36, TIP = 5.46;
const BLUE = { c: '#1d4482', r: 0.24, m: 0.1 }, GOLD = '#e3b02e';
const blue = 0x234d90, deep = 0x1a3c74, gold = 0xe3b02e;
const body = sections([
  oval(0.45, 0.62, 0.62, -0.66, 0), oval(1.2, 0.65, 0.68, -0.76, 0, 2, 2.2), oval(2.4, 0.62, 0.76, -0.8, 0, 2, 2.3), oval(3.6, 0.55, 0.84, -0.72, 0.02), oval(5.0, 0.4, 0.74, -0.46, 0.08), oval(6.5, 0.2, 0.52, -0.16, 0.16), oval(POST, 0.05, 0.42, 0.08, 0.24),
]);
const W = tapered({ root: 2.75, tipChord: 1.35, tip: TIP, last: 4.95, sweep: 0.09, round: 0.3 });

export const BEARCAT: Airframe = {
  key: 'bearcat', insignia: 'star43', scale: 1.04, offset: V(0, 1.32, -3.2), body, post: POST, metal: [0.45, 1.15], girth: 1.35, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: 0.095, thick: 0.15, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 4.95, 0.4), taut: true, split: true, cuts: [1.7],
    aileron: { x0: 3.0, x1: 4.85, chord: 0.38 }, top: { x: 3.9, f: 0.46, r: 0.42 }, under: { x: 3.9, f: 0.46, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 3.25, half: 0.42, width: 0.31, depth: 0.85 },
  canopy: {
    frame: blue, blown: true, frames: [2.74, 2.92],
    keys: [oval(2.3, 0.2, 0.84, 0.64, 0.7, 2.8, 2), oval(2.74, 0.36, 1.2, 0.66, 0.76, 2.5, 2), oval(3.25, 0.4, 1.37, 0.7, 0.82, 2.1, 2), oval(3.9, 0.36, 1.28, 0.68, 0.8, 2, 2), oval(4.8, 0.13, 0.88, 0.64, 0.74, 2, 2)],
  },
  tail: {
    hingeZ: 7.15, y: 0.44, rudderY: 0.3,
    stab: [[0.03, 6.1, 1], [1.5, 6.3], [2.2, 6.55], [2.36, 6.8], [2.38, 7.138, 1], [0.03, 7.138, 1]],
    elev: [[0.05, 7.162, 1], [2.38, 7.162, 1], [2.25, 7.45], [1.6, 7.62], [0.5, 7.66], [0.1, 7.5, 1]],
    fin: [[4.9, 0.76, 1], [6.1, 1.02], [6.8, 1.6], [7.2, 1.86], [POST - 0.012, 1.92, 1], [POST - 0.012, 0.18, 1]],
    rudder: [[POST + 0.012, 0.06, 1], [POST + 0.012, 1.92, 1], [POST + 0.3, 1.86], [POST + 0.62, 1.4], [POST + 0.74, 0.8], [POST + 0.62, 0.28], [POST + 0.3, 0.05]],
  },
  side: { z: 5.35, y: 0.06, r: 0.32 },
  retract: { x: 1.65, y: -1.72, z: 2.2, r: 0.39, top: -0.4, door: blue, leg: 0.06, third: { y: -0.34, z: 6.9, r: 0.13, top: 0.05 } },
  muzzles: [V(-1.95, -0.16, 1.7), V(1.95, -0.16, 1.7)],
  prop: { radius: 1.92, z: -0.02, blades: 4, tip: 0xe3b02e },
  paint: {
    seed: 1946, tape: ['#1d4482', '#1d4482'],
    top: (r) => { r.base(BLUE); r.rect(5.05, -9, 6, 2, { c: GOLD, r: 0.3 }); }, under: (r) => { r.base(BLUE); r.rect(5.05, -9, 6, 2, { c: GOLD, r: 0.3 }); },
    flank: (r) => {
      r.base(BLUE); panels(r, [1.7, 2.6, 4.0, 5.8, 6.7], [0.24], 'rgba(8,14,30,0.6)');
      r.text('Blue Angels', 2.2, 0.3, 0.32, GOLD); r.text('NAVY', 6.35, 0.14, 0.22, GOLD); r.text('1', 4.15, 0.02, 0.6, GOLD);
      r.stain(1.35, -0.3, 1.8, -0.02, 0.12, '16,14,14', 0.35);
    },
    metal: (r) => { r.base(BLUE); r.rect(0.3, -2, 0.6, 2, { c: GOLD, r: 0.3 }); panels(r, [1.1], [], 'rgba(8,14,30,0.6)'); },
    vert: (r) => { r.base(BLUE); r.rect(5, 1.62, 9, 1.8, { c: GOLD, r: 0.3 }); r.text('F8F', 7.05, 1.1, 0.22, GOLD); r.text('1', 7.95, 0.7, 0.55, GOLD); }, horiz: (r) => r.base(BLUE),
  },
  low: {
    hull: [[0.45, gold], [0.6, blue], [1.2, deep], [2.4, blue], [3.6, deep], [5.0, blue]], art: [{ z: [1.2, 2.4], pts: [[1.4, 0.36], [2.38, 0.38], [2.38, 0.26], [1.4, 0.24]], color: gold }],
    wing: [blue, deep], under: blue, tailplane: blue, fin: blue, rudder: [deep],
  },
  fit: (b) => {
    b.radial(0.54, 18, 0.32);
    b.turned([[0.46, 0.12], [0.52, 0.04], [0.58, 0.03], [0.63, 0.12], [0.655, 0.32], [0.65, 0.6]], gold);
    b.rod(0.58, 0.01, 'inside', 'z', 0, 0, 0.56); b.rod(0.18, 0.4, 'steel', 'z', 0, 0, 0.18);
    b.turned([[0.02, -0.34], [0.12, -0.28], [0.18, -0.12], [0.2, 0.12]], gold, 0, b.props[0]);
    b.strut(V(0, 0.76, 4.6), V(0, 1.3, 4.65), 0.018, blue, 2);
    b.strut(V(0, -0.1, 7.0), V(0, 0.12, 8.35), 0.025, 'steel'); // sting hook
    for (const s of [-1, 1] as const) {
      b.box(0.05, 0.5, 0.34, 0x3a3430, s * 0.63, -0.28, 1.42); b.flame(s * 0.68, -0.3, 1.62, 0.4, 0.05);
      b.on(s);
      b.strut(V(s * 0.75, Y + 0.05, LE + 0.02), V(s * 1.35, Y + 0.1, LE + 0.06), 0.09, 'inside', 1); // oil cooler mouths
      for (const x of [1.95, 2.2]) b.rod(0.032, 0.5, 'gun', 'z', s * x, Y + x * 0.095 + 0.02, LE + 0.1);
      const p = b.at(0, s, 5.2, 0.3, true); b.blob(0.05, 0.035, 0.09, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
