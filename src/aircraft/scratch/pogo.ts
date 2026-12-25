import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, cranked, oval, seams, sharp } from './parts';

/**
 * Convair XFY-1 Pogo (1954): 8.4 m span, 9.8 m long. A fighter that stood on
 * its tail on any small deck and went straight up on two propellers; coming
 * down, the pilot had to look back over a shoulder.
 */
const POST = 9.3;
const METAL = { c: '#bcc3c7', r: 0.34, m: 0.6 }, metal = 0xb8c0c4, shade = 0xa6aeb3, navy = 0x1f2f4c;
const body = sections([oval(1.0, 0.5, 0.5, -0.5), oval(1.6, 0.66, 0.7, -0.7), oval(3.0, 0.8, 0.95, -0.9), oval(5.0, 0.82, 1.0, -0.95), oval(7.2, 0.66, 0.74, -0.74), oval(POST, 0.4, 0.42, -0.42)]);
const W = cranked([[0.5, 3.1], [3.85, 7.4], [4.2, 8.0]], [[0.5, 9.1], [3.85, 9.1], [4.2, 9.0]], 0.4);

export const POGO: Airframe = {
  key: 'pogo', insignia: 'star47', scale: 0.95, offset: V(0, 1.0, -5.2), body, post: POST, metal: [1, 1.6], girth: 1.75, flex: true, modern: true,
  wings: [{ ...W, y: 0, thick: 0.075, camber: 0.001, spars: [0.2, 0.7], taut: true, split: true, aileron: { x0: 0.95, x1: 3.6, chord: 0.62 }, top: { x: 2.3, f: 0.58, r: 0.52 }, under: { x: 2.3, f: 0.58, r: 0.52 }, sheet: 2048 }],
  cockpit: { z: 3.0, half: 0.4, width: 0.28, depth: 0.7 },
  canopy: { frame: metal, blown: true, frames: [2.55, 3.4], keys: [oval(1.95, 0.14, 0.84, 0.74, 0.76), oval(2.55, 0.32, 1.42, 0.78, 0.9), oval(3.1, 0.36, 1.56, 0.8, 0.94), oval(3.7, 0.3, 1.42, 0.84, 0.96), oval(4.6, 0.08, 1.06, 0.94, 0.97)] },
  tail: {
    hingeZ: 9, y: 0, rudderY: 0.5, post: 8.5, thick: 0.14,
    fin: sharp([3.9, 0.85], [5.2, 1.3], [7.6, 3.4], [8.46, 3.4], [8.46, 0.3]), keel: sharp([4.4, -0.8], [7.4, -3.1], [9.1, -3.1], [9.1, -0.3]), rudder: sharp([8.54, 0.5], [8.54, 3.4], [9.1, 3.3], [9.2, 0.5]),
  },
  muzzles: [V(-4.1, 0, 7.6), V(4.1, 0, 7.6)],
  prop: { radius: 2.44, z: 0.45, blades: 3, tip: 0xd8b23c },
  side: { z: 6.2, y: 0.0, r: 0.36 },
  paint: {
    seed: 54, tape: ['#bcc3c7', '#bcc3c7'], top: (r, _w, side) => { r.base(METAL); seams(r, [1.6, 2.9], []); if (side > 0) r.text('NAVY', 2.35, -5.75, 0.55, '#1f2f4c'); }, under: (r, _w, side) => { r.base(METAL); if (side < 0) r.text('NAVY', 2.35, -5.75, 0.55, '#1f2f4c'); },
    flank: (r) => { r.base(METAL); seams(r, [2.2, 4.6, 7.4], [0]); r.text('NAVY', 7.9, 0.12, 0.34, '#1f2f4c'); }, metal: (r) => r.base(METAL),
    vert: (r) => { r.base(METAL); r.text('138649', 7.8, 2.2, 0.32, '#1f2f4c'); }, horiz: coat('#bcc3c7'),
  },
  low: { hull: [[1, shade], [1.6, metal], [3, shade], [5, metal], [7.2, shade]], wing: [metal, shade], under: shade, tailplane: metal, fin: metal, rudder: [shade] },
  fit: (b) => {
    // ---- two propellers on one axis
    b.turned([[0.03, -0.9], [0.2, -0.62], [0.36, -0.2], [0.44, 0.25], [0.46, 0.55]], navy, 0, b.props[0]);
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 + Math.PI / 3, at = (r: number): ReturnType<typeof V> => V(r * Math.sin(a), r * Math.cos(a), 0.4);
      b.onProp(() => { b.strut(at(0.4), at(2.2), 0.045, 'gun', 3.6); b.strut(at(2.2), at(2.42), 0.045, 0xd8b23c, 3.6); });
    }
    for (const s of [-1, 1] as const) {
      b.fairing([oval(2.7, 0.2, 0.36, -0.36, 0, 2.6), oval(3.3, 0.22, 0.36, -0.36, 0, 2.6), oval(5.4, 0.05, 0.1, -0.1)], metal, s * 0.76); // intake lips
      b.box(0.26, 0.6, 0.02, 'inside', s * 0.78, 0, 2.7);
    }
    // ---- four castors to stand on, with a gun pod at each wingtip
    for (const [x, y] of [[4.16, 0], [-4.16, 0], [0, 3.3], [0, -3.02]]) {
      if (x) b.fairing([oval(6.9, 0.04, 0.04, -0.04), oval(7.5, 0.17, 0.17, -0.17), oval(9.0, 0.17, 0.17, -0.17), oval(9.5, 0.08, 0.08, -0.08)], metal, x);
      b.rod(0.05, 1.1, 'steel', 'z', x, y, 9.3);
      b.rod(0.16, 0.09, 'rubber', 'x', x, y, 9.85);
    }
    b.rod(0.34, 0.3, 0x5d5a57, 'z', 0, 0, POST + 0.1, 0.38); b.rod(0.3, 0.02, 'inside', 'z', 0, 0, POST + 0.26); b.flame(0, 0, POST + 0.26, 0.9, 0.16);
  },
};
