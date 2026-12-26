import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, seams, tapered } from './parts';

/**
 * Northrop P-61 Black Widow (1944): 20.1 m span, 15.1 m long. The first American
 * plane made to hunt at night: gloss black from end to end, radar in the nose,
 * four cannon in the belly, a turret on the back and two long booms behind.
 */
const POST = 9.6, BOOM = 2.62, TAIL = 14.0, LE = 4.1, Y = 0.1, RISE = 0.055;
const BLACK = '#26282c', PLATE = '#34373c', RED = '#c03a2c', WHITE = '#e6e3d8';
const black = 0x2f3237, plate = 0x3b3f45, red = 0xc03a2c, WINDOW = 0x9db4bf;
const body = sections([
  oval(0, 0.08, 0.02, -0.18, -0.08), oval(0.4, 0.42, 0.34, -0.5, -0.08), oval(1.3, 0.62, 0.58, -0.76, -0.06), oval(2.4, 0.7, 0.72, -0.92, 0), oval(4.2, 0.72, 0.95, -0.98, 0, 2, 2.3),
  oval(6.6, 0.7, 0.96, -0.9, 0, 2, 2.3), oval(8.2, 0.52, 0.76, -0.6, 0.04), oval(POST, 0.16, 0.34, -0.12, 0.1),
]);
const boom = sections([
  oval(5.2, 0.44, 0.44, -0.62, -0.05), oval(6.6, 0.44, 0.46, -0.56, 0), oval(8.4, 0.35, 0.42, -0.36, 0.04), oval(11, 0.24, 0.36, -0.18, 0.1), oval(TAIL, 0.1, 0.28, 0.02, 0.15),
]);
const W = tapered({ root: 3.75, tipChord: 1.6, tip: 10.06, last: 9.2, sweep: 0.075, round: 0.4 });
const podY = Y + RISE * BOOM - 0.1, podZ = 2.35;

export const P61: Airframe = {
  key: 'p61', insignia: 'star43', scale: 0.66, offset: V(0, 1.25, -4.2), body, post: POST, metal: [0, 1.6], girth: 1.75, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 9.2, 0.6), taut: true, split: true, cuts: [2.0, 3.2],
    aileron: { x0: 8.0, x1: 9.1, chord: 0.4 }, top: { x: 6.9, f: 0.47, r: 0.72 }, under: { x: 6.9, f: 0.47, r: 0.0001 }, sheet: 2048,
  }],
  pod: { at: boom, z0: 5.2, z1: TAIL, x: BOOM, girth: 1.1 },
  cockpit: { z: 2.5, half: 0.5, width: 0.36, depth: 0.85 },
  crew: [{ z: 3.75, half: 0.42, width: 0.34, depth: 0.8 }],
  canopy: {
    frame: black, frames: [1.95, 2.4, 2.95, 3.3, 3.75, 4.3],
    keys: [
      oval(1.45, 0.24, 0.64, 0.46, 0.52, 2.8, 2), oval(1.95, 0.42, 1.12, 0.5, 0.58, 2.8, 2), oval(2.95, 0.47, 1.3, 0.56, 0.66, 2.5, 2),
      oval(3.3, 0.48, 1.6, 0.6, 0.72, 2.6, 2), oval(4.1, 0.46, 1.66, 0.66, 0.8, 2.5, 2), oval(4.75, 0.34, 1.3, 0.76, 0.86, 2.2, 2),
    ],
  },
  tail: {
    hingeZ: 13.55, y: 0.36, rudderY: 0.4, post: 14.0, twin: BOOM, thick: 0.16,
    stab: [[0, 12.1, 1], [2.5, 12.1, 1], [2.5, 13.53, 1], [0, 13.53, 1]],
    elev: [[0, 13.57, 1], [2.42, 13.57, 1], [2.42, 14.15, 1], [0, 14.15, 1]],
    fin: [[11.5, 0.2, 1], [12.4, 0.9], [13.0, 1.7], [13.5, 2.1], [13.97, 2.16, 1], [13.97, 0.2, 1]],
    keel: [[12.6, 0.2, 1], [13.97, 0.2, 1], [13.97, -0.3, 1], [13.3, -0.22]],
    rudder: [[14.03, -0.3, 1], [14.03, 2.16, 1], [14.5, 2.0], [14.95, 1.4], [15.08, 0.7], [14.9, 0.05], [14.5, -0.26]],
  },
  retract: { x: BOOM, y: -2.1, z: 5.2, r: 0.55, top: -0.4, door: plate, leg: 0.09, third: { y: -2.1, z: 1.7, r: 0.4, top: -0.6 } },
  muzzles: [V(-0.3, -1.02, 3.3), V(0.3, -1.02, 3.3), V(-0.12, 1.4, 4.2), V(0.12, 1.4, 4.2)],
  prop: { radius: 1.86, z: podZ - 0.3, x: BOOM, y: podY, blades: 4, tip: 0xd8b23c },
  paint: {
    seed: 61, tape: [BLACK, BLACK],
    top: (r) => { r.base({ c: BLACK, r: 0.24 }); seams(r, [3.4, 6.0], []); }, under: (r) => r.base({ c: BLACK, r: 0.24 }),
    flank: (r) => {
      r.base({ c: BLACK, r: 0.22 });
      const joint = { c: PLATE, r: 0.3 };
      for (const u of [1.7, 3.1, 5.0, 6.6, 7.9]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.03, joint);
      r.text('LADY IN THE', 2.7, 0.2, 0.2, RED); r.text('DARK', 2.7, -0.04, 0.22, RED);
      for (let i = 0; i < 2; i++) r.rect(1.86 + i * 0.26, -0.32, 2.06 + i * 0.26, -0.2, { c: WHITE });
    },
    metal: (r) => { r.base({ c: BLACK, r: 0.2 }); r.line((c) => { c.moveTo(1.15, -3); c.lineTo(1.15, 3); }, 0.04, { c: PLATE }); },
    pod: (r) => { r.base({ c: BLACK, r: 0.22 }); for (const u of [6.6, 8.4, 10.2, 12]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.03, { c: PLATE, r: 0.3 }); },
    vert: (r) => { r.base({ c: BLACK, r: 0.24 }); r.text('25598', 13.45, 0.72, 0.36, RED); r.rect(12, 1.82, 16, 2.0, { c: RED, r: 0.4 }); },
    horiz: (r) => r.base({ c: BLACK, r: 0.24 }),
  },
  low: {
    hull: [[0, plate], [0.4, black], [1.3, plate], [2.4, black], [4.2, plate], [6.6, black], [8.2, plate]], belly: black, pod: [[5.2, black], [6.6, plate], [8.4, black], [11, plate]],
    wing: [black, plate], under: black, tailplane: black, fin: black, rudder: [red],
  },
  fit: (b) => {
    b.facets([...pane(body, 8.4, 9.1, 0.2, 0.7, 2), ...pane(body, 8.4, 9.1, 0.8, 1.3, 2)], WINDOW); // the radar operator's tail window
    b.fairing([oval(2.7, 0.08, -0.84, -0.98), oval(3.2, 0.44, -0.8, -1.14, -0.95, 2.4), oval(5.6, 0.44, -0.8, -1.12, -0.95, 2.4), oval(7.0, 0.08, -0.7, -0.86)], black); // four 20 mm cannon
    b.fairing([oval(4.7, 0.3, 1.16, 0.8, 0.95), oval(5.0, 0.58, 1.42, 0.85, 0.98, 2.4), oval(6.0, 0.58, 1.42, 0.85, 0.98, 2.4), oval(6.6, 0.3, 1.14, 0.8, 0.95)], plate); // turret
    for (const x of [-0.3, -0.1, 0.1, 0.3]) b.rod(0.034, 0.9, 'gun', 'z', x, 1.2, 4.5);
    for (const x of [-0.33, -0.14, 0.14, 0.33]) b.rod(0.045, 0.7, 'gun', 'z', x, -1.0, 2.75);
    for (const s of [-1, 1] as const) {
      b.on(s);
      radialPod(b, s * BOOM, podY, podZ, 1.06, black, plate);
      for (const q of [-1, 1]) b.flame(s * BOOM + q * 0.74, podY - 0.2, podZ + 1.5, 0.5, 0.055);
      b.box(0.8, 0.12, 0.04, 'inside', s * 1.6, Y + 0.08, LE + 0.1); // oil coolers in the leading edge
      const p = b.at(0, s, 9.3, 0.2, true);
      b.blob(0.08, 0.06, 0.14, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
