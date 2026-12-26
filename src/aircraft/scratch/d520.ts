import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, oval, spinner, tapered } from './parts';

/**
 * Dewoitine D.520 (1940): 10.2 m span, 8.6 m long. A long pointed nose with a 20 mm
 * cannon through the spinner, the pilot far back behind a wall of fuel, and the
 * grey, green and brown the French fighters wore in 1940.
 */
const POST = 7.62, LE = 1.75, Y = -0.4, RISE = 0.055;
const GREY = '#6d7f88', KHAKI = '#5f6743', BROWN = '#6e543c', PALE = '#a9bcc6', WHITE = '#ece9df';
const grey = 0x73868f, khaki = 0x687049, brown = 0x775b42, pale = 0xa9bcc6;
const body = sections([
  oval(0, 0.33, 0.33, -0.34, 0), oval(0.7, 0.4, 0.44, -0.5, 0, 2.2), oval(1.9, 0.44, 0.52, -0.6, 0, 2.2), oval(3.4, 0.45, 0.6, -0.62, 0.02, 2, 2.3), oval(4.6, 0.41, 0.72, -0.54, 0.05, 2, 2.3),
  oval(5.8, 0.28, 0.66, -0.34, 0.1), oval(6.9, 0.14, 0.46, -0.12, 0.16), oval(POST, 0.04, 0.34, 0.02, 0.18),
]);
const W = tapered({ root: 2.2, tipChord: 1.05, tip: 5.1, last: 4.45, sweep: 0.075, round: 0.44 });

export const D520: Airframe = {
  key: 'd520', insignia: 'french', scale: 1.05, offset: V(0, 1.2, -3.2), body, post: POST, metal: [0, 1.9], girth: 1.2, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.26, 0.66], ribs: ribsAt(0, 4.45, 0.38), taut: true,
    aileron: { x0: 2.6, x1: 4.4, chord: 0.34 }, top: { x: 3.55, f: 0.46, r: 0.42 }, under: { x: 3.55, f: 0.46, r: 0.5 }, sheet: 2048,
  }],
  cockpit: { z: 4.35, half: 0.44, width: 0.28, depth: 0.78 },
  canopy: {
    frame: khaki, frames: [3.86, 4.06, 4.62],
    keys: [
      oval(3.5, 0.17, 0.64, 0.42, 0.5, 2.8, 2), oval(3.86, 0.29, 0.98, 0.42, 0.52, 2.6, 2), oval(4.3, 0.33, 1.12, 0.46, 0.56, 2.2, 2), oval(4.75, 0.31, 1.06, 0.5, 0.6, 2, 2), oval(5.35, 0.2, 0.84, 0.54, 0.62, 2, 2), oval(5.8, 0.06, 0.68, 0.56, 0.62, 2, 2),
    ],
  },
  tail: {
    hingeZ: 7.1, y: 0.34, rudderY: 0.2,
    stab: [[0.03, 6.25, 1], [0.8, 6.36], [1.35, 6.56], [1.58, 6.82], [1.62, 7.088, 1], [0.03, 7.088, 1]],
    elev: [[0.05, 7.112, 1], [1.62, 7.112, 1], [1.52, 7.4], [1.1, 7.54], [0.5, 7.58], [0.14, 7.46, 1]],
    fin: [[5.9, 0.6, 1], [6.5, 0.84], [6.95, 1.3], [7.3, 1.58], [POST - 0.012, 1.64, 1], [POST - 0.012, 0.12, 1]],
    rudder: [[POST + 0.012, -0.02, 1], [POST + 0.012, 1.64, 1], [POST + 0.22, 1.56], [POST + 0.4, 1.2], [POST + 0.46, 0.7], [POST + 0.4, 0.24], [POST + 0.2, 0]],
  },
  retract: { x: 1.35, y: -1.3, z: 2.0, r: 0.33, top: -0.42, door: pale, third: { y: -0.42, z: 6.9, r: 0.13, top: 0 } },
  muzzles: [V(0, 0, -0.75), V(-2.2, -0.28, 1.6), V(2.2, -0.28, 1.6)],
  prop: { radius: 1.5, z: -0.2, blades: 3, tip: 0xc9a227 },
  side: { z: 5.65, y: 0.02, r: 0.24 },
  paint: {
    seed: 520, tape: [KHAKI, PALE],
    top: (r) => camo(r, [GREY, KHAKI, BROWN], 1.05, 0.5, 2), under: (r) => r.base({ c: PALE, r: 0.55 }),
    flank: (r) => {
      camo(r, [GREY, KHAKI, BROWN], 1.05, 0.5, 2); belly(r, body, PALE, 0.24); panels(r, [2.6, 3.3, 5.1], [0.24]);
      r.line((c) => { c.moveTo(4.95, 0.02); c.lineTo(6.4, 0.08); }, 0.055, { c: WHITE }); // the white line of the 1940 campaign
      r.stain(1.9, 0.16, 1.8, 0, 0.12, '26,22,16', 0.5);
    },
    metal: (r) => { camo(r, [GREY, KHAKI, BROWN], 1.05, 0.5, 2, 0.5); belly(r, body, PALE, 0.24); panels(r, [0.6, 1.86], [0.26]); },
    vert: (r) => { camo(r, [GREY, KHAKI, BROWN], 0.9, 0.4, 2); ['#2f4f86', WHITE, '#a8301f'].forEach((c, i) => r.rect(POST + i * 0.155, -0.3, POST + (i + 1) * 0.155 + 0.01, 2, { c })); },
    horiz: (r) => camo(r, [GREY, KHAKI, BROWN], 0.95, 0.4, 2),
  },
  low: {
    hull: [[0, grey], [0.7, khaki], [1.9, grey], [3.4, brown], [4.6, grey], [5.8, khaki], [6.9, grey]], belly: pale,
    wing: [grey, khaki], under: pale, tailplane: khaki, fin: brown, rudder: [0x3b5c92],
  },
  fit: (b) => {
    b.turned(spinner(0.33, 0.6, 0.2), khaki, 0, b.props[0]);
    b.rod(0.045, 0.3, 'gun', 'z', 0, 0, -0.5);
    exhausts(b, 0.72, 6, 0.18, (z) => 0.38 + z * 0.03, 0.2);
    b.fairing([oval(2.75, 0.24, -0.5, -0.94, -0.7, 4), oval(3.3, 0.28, -0.48, -0.98, -0.7, 4), oval(4.7, 0.16, -0.4, -0.64, -0.5, 3)], pale); // radiator
    b.box(0.42, 0.34, 0.02, 'inside', 0, -0.73, 2.74);
    b.strut(V(0, 0.66, 5.5), V(0, 1.22, 5.6), 0.015, 'steel'); b.wire(V(0, 1.2, 5.6), V(0, 1.6, 7.5));
    for (const s of [-1, 1] as const) {
      b.fairing([oval(0.9, 0.05, -0.2, -0.36), oval(1.3, 0.1, -0.16, -0.42), oval(2.0, 0.03, -0.22, -0.34)], khaki, s * 0.42); // intakes on the cheeks
      b.on(s);
      for (const x of [2.1, 2.35]) { const p = b.at(0, s, x, 0.06, false); b.rod(0.02, 0.3, 'gun', 'z', p.x, p.y + 0.05, p.z - 0.18); }
      const p = b.at(0, s, 4.7, 0.25, true); b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
