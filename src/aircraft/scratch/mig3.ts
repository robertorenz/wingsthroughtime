import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, oval, spinner, tapered } from './parts';

/**
 * Mikoyan-Gurevich MiG-3 (1941): 10.2 m span, 8.25 m long. The first famous MiG: all
 * engine in front, the pilot almost at the tail, made for great heights. In the white
 * of the Moscow winter, with red wings to be found by in the snow.
 */
const POST = 7.5, LE = 2.35, Y = -0.4, TIP = 5.1;
const SNOW = '#e4e6e1', RED = '#b22a20', BLUE = '#9ab8c8';
const snow = 0xe4e6e1, shade = 0xd0d4d0, red = 0xb22a20, blue = 0x9ab8c8;
const body = sections([
  oval(0, 0.34, 0.34, -0.38), oval(0.6, 0.41, 0.46, -0.52), oval(1.8, 0.45, 0.54, -0.6, 0, 2.2), oval(3.2, 0.45, 0.56, -0.6, 0, 2.1, 2.3), oval(4.4, 0.42, 0.56, -0.56, 0.02), oval(5.6, 0.3, 0.52, -0.38, 0.07), oval(6.7, 0.17, 0.42, -0.16, 0.13), oval(POST, 0.05, 0.36, 0.06, 0.2),
]);
const W = tapered({ root: 2.3, tipChord: 1.05, tip: TIP, last: 4.45, sweep: 0.1, round: 0.42 });
const bend = (x: number): number => 0.1 * Math.max(0, x - 1.45);

export const MIG3: Airframe = {
  key: 'mig3', insignia: 'soviet', scale: 1.06, offset: V(0, 1.2, -3.3), body, post: POST, metal: [0, 1.0], girth: 1.15, flex: true,
  wings: [{
    ...W, y: Y, le: LE, bend, thick: 0.13, camber: 0.01, spars: [0.28, 0.68], ribs: ribsAt(0, 4.45, 0.36), taut: true, cuts: [1.45],
    aileron: { x0: 2.7, x1: 4.4, chord: 0.34 }, top: { x: 3.5, f: 0.5, r: 0.44 }, under: { x: 3.5, f: 0.5, r: 0.44 }, sheet: 2048,
  }],
  cockpit: { z: 4.7, half: 0.42, width: 0.28, depth: 0.8 },
  canopy: {
    frame: snow, frames: [4.12, 4.32, 4.98, 5.3],
    keys: [oval(3.72, 0.18, 0.6, 0.42, 0.48, 2.7, 2), oval(4.12, 0.31, 0.92, 0.42, 0.5, 2.5, 2), oval(4.7, 0.34, 1.04, 0.42, 0.52, 2.2, 2), oval(5.3, 0.29, 0.94, 0.42, 0.52, 2.1, 2), oval(6.1, 0.12, 0.6, 0.42, 0.5, 2, 2)],
  },
  tail: {
    hingeZ: 7.0, y: 0.34, rudderY: 0.24,
    stab: [[0.03, 6.15, 1], [0.9, 6.28], [1.45, 6.55], [1.55, 6.8], [1.56, 6.988, 1], [0.03, 6.988, 1]],
    elev: [[0.05, 7.012, 1], [1.56, 7.012, 1], [1.45, 7.32], [1.05, 7.44], [0.4, 7.46], [0.1, 7.3, 1]],
    fin: [[6.1, 0.42, 1], [6.55, 0.74], [6.95, 1.22], [7.2, 1.4], [POST - 0.012, 1.44, 1], [POST - 0.012, 0.14, 1]],
    rudder: [[POST + 0.012, 0.02, 1], [POST + 0.012, 1.44, 1], [POST + 0.28, 1.36], [POST + 0.58, 1.0], [POST + 0.68, 0.6], [POST + 0.58, 0.2], [POST + 0.28, 0.0]],
  },
  side: { z: 5.95, y: 0.08, r: 0.3 },
  rudderMark: { z: 7.42, y: 0.86, r: 0.26 },
  retract: { x: 1.4, y: -1.38, z: 2.75, r: 0.32, top: -0.45, door: blue, leg: 0.055, third: { y: -0.36, z: 6.8, r: 0.13, top: 0.05 } },
  muzzles: [V(-0.16, 0.5, 0.2), V(0.16, 0.5, 0.2)],
  prop: { radius: 1.5, z: -0.16, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 1940, tape: [SNOW, BLUE],
    top: (r) => { r.base({ c: SNOW, r: 0.6 }); r.rect(1.5, -9, 9, 2, { c: RED, r: 0.55 }); r.rect(3.0, -9, 4.0, 2, { c: SNOW, r: 0.6 }); }, under: (r) => r.base({ c: BLUE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: SNOW, r: 0.6 }); r.rect(0, -2, 9, -0.26, { c: BLUE, r: 0.6 }); panels(r, [1.9, 2.8, 3.9, 5.3, 6.4], [0.24]);
      r.text('28', 4.95, 0.0, 0.46, RED); r.fill((c) => { c.moveTo(1.0, 0.18); c.lineTo(3.7, 0.12); c.lineTo(1.0, 0.0); }, { c: RED });
      r.stain(1.9, -0.06, 2.4, 0, 0.16, '30,26,22', 0.45);
    },
    metal: (r) => { r.base({ c: SNOW, r: 0.5 }); r.rect(-1, -2, 2, -0.26, { c: BLUE, r: 0.5 }); r.rect(-1, 0.0, 2, 0.18, { c: RED, r: 0.5 }); panels(r, [0.95], []); },
    vert: (r) => { r.base({ c: SNOW, r: 0.6 }); r.rect(6, 1.24, 9, 1.6, { c: RED }); }, horiz: (r) => r.base({ c: SNOW, r: 0.6 }),
  },
  low: {
    hull: [[0, snow], [1.0, shade], [1.8, snow], [3.2, shade], [4.4, snow], [5.6, shade]], belly: blue, art: [{ z: [1.0, 1.8], pts: [[1.02, 0.16], [1.78, 0.14], [1.78, 0.04], [1.02, 0.02]], color: red }],
    wing: [snow, red], under: blue, tailplane: snow, fin: snow, rudder: [shade],
  },
  fit: (b) => {
    b.turned(spinner(0.34, 0.6, 0.16), red, 0, b.props[0]);
    exhausts(b, 0.75, 3, 0.32, (z) => 0.4 + z * 0.02, 0.12);
    b.fairing([oval(2.9, 0.16, -0.5, -0.72, -0.6, 2.6), oval(3.3, 0.33, -0.44, -0.92, -0.6, 3), oval(4.4, 0.33, -0.4, -0.9, -0.58, 3), oval(5.4, 0.08, -0.36, -0.5)], snow); b.box(0.52, 0.3, 0.03, 'inside', 0, -0.72, 3.16); // radiator below the pilot
    b.strut(V(0, 0.5, 5.7), V(0, 1.15, 5.75), 0.016, 'steel');
    b.wire(V(0, 1.13, 5.75), V(0, 1.42, 7.3));
    for (const s of [-1, 1] as const) {
      b.fairing([oval(0.7, 0.03, -0.1, -0.24), oval(1.0, 0.1, -0.04, -0.34, -0.19), oval(1.9, 0.09, -0.06, -0.32, -0.19), oval(2.4, 0.03, -0.12, -0.26)], snow, s * 0.43); // oil coolers on the cheeks
      b.rod(0.025, 0.7, 'gun', 'z', s * 0.16, 0.5, 0.6);
      b.on(s);
      for (const x of [2.1, 2.45]) { const p = b.at(0, s, x, 0.25, false); b.rod(0.04, 0.8, 0x59624c, 'z', p.x, p.y - 0.13, p.z); b.box(0.18, 0.012, 0.16, 0x59624c, p.x, p.y - 0.13, p.z + 0.32); b.box(0.012, 0.18, 0.16, 0x59624c, p.x, p.y - 0.13, p.z + 0.32); }
      const p = b.at(0, s, 4.7, 0.3, true); b.blob(0.05, 0.035, 0.09, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
