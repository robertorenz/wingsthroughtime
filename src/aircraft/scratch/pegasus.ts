import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { centreFin, cranked, oval, seams, sharp, spat, tipLight } from './parts';

/**
 * Oaxaca Aerospace Pegasus PE-210A (2015): 8.9 m span, 7.4 m long. Flying backwards, it
 * seems: little wings on the nose, big swept ones behind with their tips turned up, and
 * the propeller at the very end. The back seat is raised to see over the front one.
 */
const POST = 6.35, TIP = 4.4, Y = -0.2;
const WHITE = '#eef0ee', SHADE = '#d8dcdb', INK = '#24282c', GREY = '#767f86', white = 0xeef0ee, shade = 0xd8dcdb, grey = 0x767f86;
const body = sections([
  oval(0, 0.04, -0.1, -0.2), oval(0.5, 0.2, 0.06, -0.36), oval(1.3, 0.36, 0.26, -0.5, -0.12, 2.2, 2.6), oval(2.6, 0.43, 0.46, -0.58, -0.06, 2.3, 3), oval(4.0, 0.46, 0.66, -0.56, 0, 2.3, 3), oval(5.4, 0.42, 0.6, -0.46, 0.04, 2.2, 2.6), oval(POST, 0.24, 0.3, -0.2, 0.05),
]);
const W = cranked([[0, 3.0], [1.05, 4.3], [4.2, 5.7], [TIP, 5.8]], [[0, 5.9], [1.05, 6.05], [4.2, 6.7], [TIP, 6.7]], 0.45);
const tipY = Y + TIP * 0.05;

export const PEGASUS: Airframe = {
  key: 'pegasus', insignia: 'mexico', scale: 1.08, offset: V(0, 1.15, -4.1), body, post: POST, metal: [0, 0.6], girth: 1.15, flex: true, modern: true,
  wings: [{ ...W, y: Y, rise: 0.05, thick: 0.11, camber: 0.008, spars: [0.26, 0.7], taut: true, aileron: { x0: 1.5, x1: 3.8, chord: 0.32 }, top: { x: 2.8, f: 0.5, r: 0.36 }, under: { x: 2.8, f: 0.5, r: 0.36 }, sheet: 2048 }],
  cockpit: { z: 2.1, half: 0.42, width: 0.28, depth: 0.75 },
  crew: [{ z: 3.2, half: 0.42, width: 0.29, depth: 0.7 }],
  canopy: { frame: white, blown: true, clear: true, frames: [2.65], keys: [oval(1.15, 0.16, 0.28, 0.12, 0.18, 2.6, 2), oval(1.7, 0.34, 0.76, 0.18, 0.3, 2.3, 2), oval(2.3, 0.39, 0.98, 0.28, 0.42, 2.1, 2), oval(3.2, 0.39, 1.24, 0.42, 0.54, 2.1, 2), oval(3.8, 0.32, 1.12, 0.52, 0.62, 2, 2), oval(4.5, 0.12, 0.8, 0.6, 0.66, 2, 2)] },
  tail: {
    hingeZ: 0.75, y: -0.08, rudderY: 0.5, post: 5.95, rake: 0.5, thick: 0.07, fore: true,
    elev: sharp([0.18, 0.5], [1.45, 0.85], [1.5, 0.95], [1.5, 1.3], [0.18, 1.25]),
    fin: sharp([4.0, 0.6], [4.8, 0.72], [6.05, 2.2], [6.98, 2.2], [5.93, 0.4]),
    rudder: sharp([5.97, 0.46], [6.95, 2.1], [7.32, 2.1], [6.55, 0.5]),
  },
  muzzles: [V(-0.5, -0.1, 3.0), V(0.5, -0.1, 3.0)],
  prop: { radius: 0.95, z: POST + 0.2, y: 0.05, blades: 3, tip: 0xb22a26 },
  paint: {
    seed: 210, tape: [WHITE, SHADE],
    top: (r) => { r.base({ c: WHITE, r: 0.34 }); seams(r, [1.2, 3.8], []); }, under: (r) => r.base({ c: SHADE, r: 0.4 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.34 }); r.rect(-1, -3, 6.4, -0.26, { c: GREY, r: 0.36, m: 0.3 }); seams(r, [1.4, 4.6], []); r.text('XB-NKI', 4.0, 0.14, 0.26, INK); r.text('PEGASUS', 5.35, 0.12, 0.19, '#1f6b44'); for (let i = 0; i < 4; i++) r.rect(5.2 + i * 0.12, 0.3, 5.26 + i * 0.12, 0.46, { c: INK }); },
    metal: (r) => { r.base({ c: WHITE, r: 0.34 }); r.rect(-1, -3, 6.4, -0.26, { c: GREY, r: 0.36, m: 0.3 }); },
    vert: (r) => { r.base({ c: WHITE, r: 0.34 }); ['#1f6b44', '#f7f7f4', '#b22a26'].forEach((c, i) => r.fill((k) => { const z = 5.98 + i * 0.17; k.moveTo(z, 0.8); k.lineTo(z + 0.17, 0.8); k.lineTo(z + 0.97, 2.2); k.lineTo(z + 0.8, 2.2); }, { c })); },
    horiz: (r) => { r.base({ c: WHITE, r: 0.34 }); },
  },
  low: { hull: [[0, white], [0.5, shade], [1.3, white], [2.6, shade], [4.0, white], [5.4, shade]], belly: grey, wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [0xb22a26] },
  fit: (b) => {
    b.turned([[0.22, -0.18], [0.22, 0.05], [0.14, 0.26], [0.02, 0.4]], white, 0, b.props[0]);
    for (const s of [-1, 1] as const) {
      b.fairing([oval(3.3, 0.2, 0.42, -0.22, 0.1, 2.8), oval(3.5, 0.24, 0.48, -0.28, 0.1, 2.8), oval(4.8, 0.2, 0.46, -0.26, 0.1, 2.4), oval(6.0, 0.03, 0.2, -0.06)], white, s * 0.48);
      b.fairing([oval(3.24, 0.02, 0.12, 0.08), oval(3.26, 0.16, 0.37, -0.17, 0.1, 2.8), oval(3.34, 0.16, 0.37, -0.17, 0.1, 2.8)], 'inside', s * 0.5); // air for an engine that sits behind the crew
      tipLight(b, s, 4.2);
      b.strut(V(s * 0.3, -0.4, 4.5), V(s * 0.9, -1.12, 4.7), 0.05, 'alu', 1.8); b.strut(V(s * 0.3, -0.4, 5.1), V(s * 0.9, -1.12, 4.76), 0.03, 'alu'); b.wheel(s * 0.94, -1.18, 4.75, 0.24, grey);
      b.strut(V(s * 0.3, -0.36, 5.9), V(s * 0.34, -0.42, 6.25), 0.045, 0x4a3c32); b.flame(s * 0.35, -0.43, 6.3, 0.35, 0.045);
    }
    for (const s of [-1, 1]) b.fairing([oval(5.7, 0.012, tipY + 0.03, tipY - 0.03), oval(6.1, 0.028, tipY + 0.24, tipY - 0.04), oval(6.6, 0.024, tipY + 0.72, tipY - 0.03), oval(6.78, 0.016, tipY + 0.74, tipY + 0.14), oval(6.9, 0.01, tipY + 0.74, tipY + 0.5)], grey, s * (TIP + 0.02)); // the tips turn up
    b.strut(V(0, -0.4, 0.95), V(0, -0.98, 0.72), 0.045, 'alu'); b.wheel(0, -1.16, 0.7, 0.2, grey); spat(b, 0, -1.12, 0.7, 0.22, grey);
    centreFin(b, [[5.0, -0.42], [5.7, -0.85], [6.1, -0.85], [6.2, -0.2], [5.0, -0.3]], 0.03, white);
  },
};
