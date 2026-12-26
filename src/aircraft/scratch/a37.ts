import { belly, camo, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, ring, seams, sharp, sweptFin } from './parts';

/**
 * Cessna A-37B Dragonfly (1967): 10.93 m span over the tip tanks, 8.62 m long without the
 * refuelling probe. A trainer with twice the thrust and eight pylons, its two pilots still
 * side by side. After photographs of one from Illinois and one from Vietnam.
 */
const POST = 7.85, Y = -0.22, TIP = 5.12;
const GREEN = '#3c4a36', TAN = '#a08a66', DEEP = '#2b3830', SKY = '#b9bfba', INK = '#dcdcd2';
const green = 0x41503a, tan = 0xa08a66, deep = 0x2c3931, sky = 0xb9bfba, black = 0x202421, GLASS = 0x9fbcc8;
const body = sections([
  oval(0, 0.1, -0.16, -0.34), oval(0.35, 0.34, 0.06, -0.52, -0.2), oval(1.1, 0.56, 0.28, -0.63, -0.12, 2.1, 2.4), oval(2.1, 0.7, 0.44, -0.66, -0.06, 2.2, 2.5), oval(3.5, 0.72, 0.56, -0.64, 0, 2.2, 2.5), oval(4.7, 0.58, 0.62, -0.54, 0.05, 2.1, 2.4), oval(6.2, 0.34, 0.54, -0.26, 0.13), oval(POST, 0.09, 0.46, 0.08, 0.27),
]);
const W = cranked([[0, 3.05], [TIP, 3.35]], [[0, 5.25], [TIP, 4.7]], 0.42);
const CAMO = [GREEN, TAN, DEEP];

export const A37: Airframe = {
  key: 'a37', insignia: 'star43', scale: 0.98, offset: V(0, 1.05, -3.7), body, post: POST, metal: [0, 1.1], girth: 1.5, flex: true, modern: true,
  wings: [{ ...W, y: Y, rise: 0.05, thick: 0.15, camber: 0.012, spars: [0.26, 0.7], taut: true, split: true, aileron: { x0: 3.0, x1: 4.9, chord: 0.36 }, top: { x: 3.7, f: 0.46, r: 0.3 }, under: { x: 3.7, f: 0.46, r: 0.3 }, sheet: 2048 }],
  cockpit: { z: 2.35, half: 0.5, width: 0.58, depth: 0.8, abreast: 0.3 },
  canopy: {
    frame: green, blown: true, frames: [1.62, 1.84],
    keys: [oval(1.0, 0.3, 0.28, 0.12, 0.18, 2.6, 2), oval(1.62, 0.56, 0.82, 0.2, 0.32, 2.3, 2), oval(2.3, 0.64, 1.1, 0.3, 0.42, 2.1, 2), oval(3.0, 0.62, 1.12, 0.36, 0.48, 2.1, 2), oval(3.7, 0.46, 0.92, 0.42, 0.52, 2, 2), oval(4.4, 0.16, 0.66, 0.5, 0.56, 2, 2)],
  },
  tail: {
    hingeZ: 7.72, y: 1.12, thick: 0.1, stab: sharp([0.05, 7.05], [2.05, 7.3], [2.1, 7.705], [0.05, 7.705]), elev: sharp([0.14, 7.735], [2.1, 7.735], [2.06, 8.0], [0.14, 8.12]),
    ...sweptFin(7.85, 0.4, 0.1, [0.1, 2.05], [[5.6, 0.56], [6.6, 0.74], [7.2, 2.05]], [[8.48, 2.05], [8.42, 0.14]]),
  },
  side: { z: 5.85, y: 0.02, r: 0.19 },
  retract: { x: 2.1, y: -1.2, z: 4.15, r: 0.32, top: -0.2, door: sky, leg: 0.06, third: { y: -1.24, z: 1.0, r: 0.24, top: -0.45 } },
  muzzles: [V(0.2, 0.02, 0.2)],
  paint: {
    seed: 37, tape: [GREEN, SKY],
    top: (r) => { camo(r, CAMO, 1.35, 0.7, 2); }, under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => { camo(r, CAMO, 1.35, 0.7, 2); belly(r, body, SKY, 0.16); seams(r, [2.2, 4.9], []); r.text('U.S. AIR FORCE', 1.75, -0.16, 0.12, INK); },
    metal: (r) => { camo(r, CAMO, 1.35, 0.7, 2); belly(r, body, SKY, 0.16); r.fill((c) => { c.moveTo(0, 0.02); c.lineTo(1.4, 0.2); c.lineTo(1.4, 3); c.lineTo(0, 3); }, { c: '#1d211e', r: 0.85 }); },
    vert: (r) => { camo(r, CAMO, 1.3, 0.6, 4); r.text('IL', 7.72, 1.62, 0.3, INK); r.text('066', 7.4, 0.8, 0.22, INK); }, horiz: (r) => camo(r, CAMO, 1.3, 0.6, 2),
  },
  low: { hull: [[0, black], [0.35, green], [1.1, tan], [2.1, green], [3.5, deep], [4.7, tan], [6.2, green]], belly: sky, wing: [green, tan, deep, green, tan, deep, green], under: sky, tailplane: green, fin: deep, rudder: [green] },
  fit: (b) => {
    b.rod(0.035, 1.15, 'gun', 'z', 0, -0.18, -0.5); b.blob(0.05, 0.05, 0.12, 'steel', 0, -0.18, -1.08); // refuelling probe
    b.strut(V(0, -0.18, 0), V(0.28, 0.08, 0.95), 0.03, deep);
    b.rod(0.05, 0.3, 'gun', 'z', 0.22, 0, 0.3); // the Minigun hides in the nose
    b.facets(pane(body, 3.78, 4.1, 0.7, 1.0), GLASS);
    b.strut(V(0, 0.6, 4.9), V(0, 1.0, 5.15), 0.02, green, 4); b.box(0.06, 0.14, 0.5, deep, 0, 0.62, 5.6);
    for (const s of [-1, 1] as const) {
      const n = (z: number, w: number, up: number, dn: number) => oval(z, w, Y + 0.02 + up, Y + 0.02 - dn, Y + 0.02, 2.5);
      b.fairing([n(2.75, 0.24, 0.2, 0.26), n(3.05, 0.32, 0.27, 0.32), n(4.2, 0.36, 0.31, 0.34), n(5.2, 0.31, 0.27, 0.28), n(5.75, 0.2, 0.18, 0.2)], green, s * 0.86); // engine in the wing root
      b.box(0.34, 0.32, 0.03, 'inside', s * 0.86, Y, 2.76);
      b.rod(0.17, 0.2, 0x5d5a57, 'z', s * 0.86, Y + 0.02, 5.8); b.rod(0.14, 0.02, 'inside', 'z', s * 0.86, Y + 0.02, 5.91); b.glow(s * 0.86, Y + 0.02, 5.93, 0.1); b.flame(s * 0.86, Y + 0.02, 5.94, 0.9, 0.1);
      b.on(s);
      const p = b.at(0, s, TIP, 0.4, true), y = p.y - 0.02;
      b.fairing([ring(2.05, 0.03, y), ring(2.5, 0.2, y), ring(3.2, 0.3, y), ring(4.2, 0.3, y), ring(5.2, 0.2, y), ring(5.8, 0.03, y)], deep, s * 5.165);
      [1.75, 2.45, 3.1, 3.75].forEach((x, i) => {
        const q = b.at(0, s, x, 0.38, false);
        b.box(0.05, 0.2, 0.6, sky, q.x, q.y - 0.06, q.z);
        if (i === 0) b.fairing([ring(q.z - 1.1, 0.03, q.y - 0.38), ring(q.z - 0.5, 0.2, q.y - 0.38), ring(q.z + 0.5, 0.2, q.y - 0.38), ring(q.z + 1.2, 0.03, q.y - 0.38)], sky, q.x);
        else if (i === 2) { b.rod(0.17, 1.2, 0xd8d8cf, 'z', q.x, q.y - 0.34, q.z); b.rod(0.14, 0.02, 'inside', 'z', q.x, q.y - 0.34, q.z - 0.61); }
        else { b.fairing([ring(q.z - 0.7, 0.03, q.y - 0.3), ring(q.z - 0.3, 0.13, q.y - 0.3), ring(q.z + 0.3, 0.13, q.y - 0.3), ring(q.z + 0.75, 0.04, q.y - 0.3)], 0x4b5138, q.x); b.box(0.32, 0.015, 0.2, 0x4b5138, q.x, q.y - 0.3, q.z + 0.68); b.box(0.015, 0.32, 0.2, 0x4b5138, q.x, q.y - 0.3, q.z + 0.68); }
      });
      b.on(0);
    }
  },
};
