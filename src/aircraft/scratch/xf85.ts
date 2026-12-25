import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { centreFin, coat, cranked, nozzle, oval, seams, sharp } from './parts';

/**
 * McDonnell XF-85 Goblin (1948): 6.4 m span, 4.5 m long. A jet fighter small
 * enough to live in a bomber's bomb bay: all engine, folding wings, a bouquet
 * of little fins, and a hook to catch the trapeze on the way home.
 */
const POST = 4.3;
const METAL = { c: '#c4c9cb', r: 0.32, m: 0.65 }, metal = 0xc0c6c8, shade = 0xadb4b7, RED = 0xb5271e;
const body = sections([oval(0.02, 0.5, 0.42, -0.6, -0.08), oval(0.4, 0.62, 0.62, -0.76, -0.06), oval(1.2, 0.68, 0.84, -0.86, -0.04), oval(2.2, 0.68, 0.9, -0.84, 0), oval(3.2, 0.56, 0.72, -0.66, 0.02), oval(POST, 0.34, 0.38, -0.34, 0.02)]);
const W = cranked([[0.3, 1.3], [3.05, 3.05], [3.21, 3.25]], [[0.3, 3.0], [3.05, 3.75], [3.21, 3.72]], 0.28);

export const XF85: Airframe = {
  key: 'xf85', insignia: 'star47', scale: 1.36, offset: V(0, 1.15, -2.2), body, post: POST, metal: [0.02, 0.4], girth: 1.5, flex: true, modern: true,
  wings: [{ ...W, y: -0.05, rise: -0.07, thick: 0.09, camber: 0.004, spars: [0.25, 0.7], taut: true, split: true, aileron: { x0: 1.7, x1: 2.9, chord: 0.22 }, top: { x: 1.95, f: 0.5, r: 0.3 }, under: { x: 1.95, f: 0.5, r: 0.3 }, sheet: 1024 }],
  cockpit: { z: 1.75, half: 0.38, width: 0.26, depth: 0.7 },
  canopy: { frame: metal, blown: true, frames: [1.35, 2.15], keys: [oval(0.85, 0.12, 0.8, 0.68, 0.7), oval(1.35, 0.28, 1.28, 0.7, 0.8), oval(1.8, 0.32, 1.42, 0.72, 0.84), oval(2.3, 0.28, 1.3, 0.72, 0.84), oval(2.9, 0.08, 0.86, 0.72, 0.76)] },
  tail: {
    hingeZ: 3.9, y: 0.1, rudderY: 0.3, post: 4.1, twin: 0.3, cant: 0.95,
    fin: sharp([3.05, 0.25], [3.75, 1.45], [4.07, 1.45], [4.07, 0.25]), rudder: sharp([4.12, 0.28], [4.12, 1.45], [4.38, 1.4], [4.5, 0.32]),
  },
  retract: { x: 0.5, y: -1.05, z: 2.4, r: 0.1, top: -0.5, door: shade, third: { y: -1.05, z: 0.8, r: 0.1, top: -0.5 } },
  muzzles: [V(-0.6, 0.1, 0.1), V(0.6, 0.1, 0.1)],
  side: { z: 2.75, y: 0.1, r: 0.2 },
  paint: {
    seed: 85, tape: ['#c4c9cb', '#c4c9cb'], top: (r) => { r.base(METAL); seams(r, [1.5], []); }, under: (r) => r.base(METAL),
    flank: (r) => { r.base(METAL); seams(r, [1.05, 2.35, 3.3], [0.05]); r.text('U.S. AIR FORCE', 1.65, 0.45, 0.17, '#1d2f55'); r.text('6523', 1.4, -0.28, 0.24, '#1d2f55'); },
    metal: (r) => { r.base({ c: '#b5271e', r: 0.35 }); r.rect(0.16, -3, 1, 3, METAL); }, vert: (r) => r.base(METAL), horiz: coat('#c4c9cb'),
  },
  low: { hull: [[0.02, RED], [0.4, metal], [1.2, shade], [2.2, metal], [3.2, shade]], wing: [metal, shade], under: shade, tailplane: metal, fin: metal, rudder: [shade] },
  fit: (b) => {
    b.rod(0.44, 0.04, 'inside', 'z', 0, -0.09, 0.0); b.blob(0.16, 0.16, 0.22, 'alu', 0, -0.09, 0.02);
    centreFin(b, [[2.9, 0.75], [3.6, 1.75], [4.15, 1.75], [4.35, 0.35], [2.9, 0.5]], 0.03, metal);
    centreFin(b, [[3.0, -0.65], [3.7, -1.2], [4.1, -1.2], [4.3, -0.3], [3.0, -0.4]], 0.03, metal);
    nozzle(b, 0, 0.02, POST - 0.05, 0.3, 0.32, 0.26, 1.4);
    // ---- the hook, up and ready
    b.strut(V(0, 0.7, 0.75), V(0, 1.5, 0.35), 0.035, 'steel', 1.5); b.strut(V(0, 1.5, 0.35), V(0, 1.72, 0.5), 0.03, 'steel'); b.strut(V(0, 1.72, 0.5), V(0, 1.6, 0.7), 0.03, 'steel');
    b.box(0.16, 0.05, 1.7, 'steel', 0, -0.93, 1.7); // landing skid
    for (const s of [-1, 1] as const) {
      for (const y of [0.24, 0.08]) b.rod(0.03, 0.4, 'gun', 'z', s * 0.62, y, 0.32);
      b.on(s);
      const p = b.at(0, s, 3.12, 0.5, true); // the wingtip fins they added to steady it
      b.strut(V(p.x, p.y - 0.28, p.z), V(p.x, p.y + 0.34, p.z + 0.1), 0.022, metal, 13);
      b.on(0);
    }
  },
};
