import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { merlinPod, oval, pane, seams, spinner, tapered } from './parts';

/**
 * Petlyakov Pe-2 (1941): 17.16 m span, 12.66 m long. The Pawn: drawn in prison as
 * a high-flying fighter and made a dive bomber in weeks. Thin body, two fins on
 * a tilted tailplane, brakes like fences under the wings.
 */
const POST = 11.7, ENG = 2.45, LE = 3.55, Y = -0.22, RISE = 0.06, FIN = 2.3;
const GREEN = '#4f6340', DARK = '#33402f', BLUE = '#93b3c4', RED = '#b22a20', WHITE = '#ece9df';
const green = 0x586c48, dark = 0x3b4837, blue = 0x93b3c4, red = 0xb22a20, GLASS = 0xa9c4cf;
const body = sections([
  oval(0, 0.1, -0.02, -0.26), oval(0.35, 0.34, 0.22, -0.5, -0.12), oval(1.2, 0.5, 0.48, -0.66, -0.06), oval(2.6, 0.55, 0.62, -0.66, 0), oval(4.4, 0.55, 0.66, -0.6, 0.03), oval(6.4, 0.48, 0.6, -0.5, 0.05), oval(9.2, 0.3, 0.46, -0.24, 0.11), oval(POST, 0.12, 0.34, 0.0, 0.17),
]);
const W = tapered({ root: 3.35, tipChord: 1.3, tip: 8.58, last: 7.7, sweep: 0.1, round: 0.42 });
const podY = Y + ENG * RISE - 0.02, podZ = 1.75;

export const PE2: Airframe = {
  key: 'pe2', insignia: 'soviet', scale: 0.78, offset: V(0, 1.18, -3.9), body, post: POST, metal: [0, 1.2], girth: 1.3, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.27, 0.66], ribs: ribsAt(0, 7.7, 0.56), taut: true, cuts: [ENG],
    aileron: { x0: 4.6, x1: 7.6, chord: 0.46 }, under: { x: 6.0, f: 0.47, r: 0.75 }, sheet: 2048,
  }],
  cockpit: { z: 2.75, half: 0.44, width: 0.32, depth: 0.8 },
  crew: [{ z: 3.9, half: 0.36, width: 0.3, depth: 0.75 }],
  canopy: {
    frame: green, frames: [2.2, 2.42, 3.1, 3.55, 4.2],
    keys: [
      oval(1.75, 0.22, 0.6, 0.36, 0.44, 2.8, 2), oval(2.2, 0.38, 1.0, 0.4, 0.5, 2.7, 2), oval(2.8, 0.42, 1.16, 0.42, 0.52, 2.4, 2), oval(3.8, 0.4, 1.14, 0.44, 0.54, 2.3, 2), oval(4.35, 0.32, 1.02, 0.46, 0.55, 2.2, 2), oval(4.7, 0.18, 0.78, 0.5, 0.58, 2, 2),
    ],
  },
  tail: {
    hingeZ: 11.0, y: 0.3, rudderY: 0.5, post: 11.15, twin: FIN, thick: 0.1,
    stab: [[0.05, 9.95, 1], [2.2, 10.15, 1], [2.28, 10.3], [2.28, 10.98, 1], [0.05, 10.98, 1]],
    elev: [[0.1, 11.02, 1], [2.2, 11.02, 1], [2.18, 11.4], [1.9, 11.52], [0.5, 11.62, 1]],
    fin: [[10.0, 0.3, 1], [10.12, 0.86], [10.5, 1.2], [10.9, 1.32], [11.13, 1.34, 1], [11.13, 0.3, 1]],
    keel: [[10.0, 0.3, 1], [11.13, 0.3, 1], [11.13, -0.52, 1], [10.8, -0.48], [10.3, -0.18]],
    rudder: [[11.17, -0.52, 1], [11.17, 1.34, 1], [11.5, 1.24], [11.78, 0.9], [11.86, 0.42], [11.76, -0.12], [11.48, -0.46]],
  },
  side: { z: 7.8, y: 0.06, r: 0.42 },
  rudderMark: { z: 11.0, y: 0.45, r: 0.42 },
  retract: { x: ENG, y: -1.75, z: 4.1, r: 0.45, top: -0.4, door: blue, leg: 0.07, third: { y: -0.65, z: 10.2, r: 0.18, top: 0 } },
  muzzles: [V(-0.24, 0.2, 0.1), V(0.24, 0.2, 0.1)],
  prop: { radius: 1.5, z: podZ - 0.15, x: ENG, y: podY, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 1941, tape: [GREEN, BLUE],
    top: (r) => camo(r, [GREEN, DARK], 1.9, 0.7, 2), under: (r) => r.base({ c: BLUE, r: 0.58 }),
    flank: (r) => {
      camo(r, [GREEN, DARK], 1.9, 0.7, 2); belly(r, body, BLUE, 0.2); seams(r, [4.9, 6.4, 9.1], [0.32]);
      r.text('14', 6.5, 0.02, 0.62, WHITE);
      r.line((c) => { c.moveTo(1.2, -0.1); c.lineTo(5.4, 0.06); }, 0.07, { c: RED });
    },
    metal: (r) => { r.base({ c: DARK, r: 0.55 }); belly(r, body, BLUE, 0.1); },
    vert: (r) => camo(r, [GREEN, DARK], 1.4, 0.5, 2), horiz: (r) => camo(r, [GREEN, DARK], 1.4, 0.5, 2),
  },
  low: {
    hull: [[0, green], [1.2, dark], [2.6, green], [4.4, dark], [6.4, green], [9.2, dark]], belly: blue,
    wing: [green, dark], under: blue, tailplane: green, fin: dark, rudder: [green],
  },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.33, 0.58, 0.16), red, 0, p);
    b.facets([...pane(body, 0.35, 0.95, 2.0, 2.5), ...pane(body, 0.35, 0.95, 2.58, 3.08), ...pane(body, 1.02, 1.7, 2.0, 2.5), ...pane(body, 1.02, 1.7, 2.58, 3.08), ...pane(body, 0.95, 1.35, 1.35, 1.8)], GLASS); // the navigator looks down
    b.strut(V(0, 0.92, 4.5), V(0, 1.18, 5.4), 0.03, 'gun');
    b.strut(V(0, -0.52, 6.6), V(0, -0.72, 7.5), 0.028, 'gun'); b.blob(0.18, 0.1, 0.3, 'glass', 0, -0.52, 6.5);
    b.strut(V(0, 0.62, 5.0), V(0, 1.2, 5.05), 0.02, 'steel');
    for (const s of [-1, 1] as const) {
      b.wire(V(0, 1.18, 5.05), V(s * FIN, 1.3, 11.0));
      b.rod(0.03, 0.5, 'gun', 'z', s * 0.24, 0.2, 0.4);
      b.on(s);
      merlinPod(b, s * ENG, podY, podZ, 5.9, green);
      const slat = (x: number, z: number) => { const p = b.at(0, s, x, z, false); return V(p.x, p.y - 0.2, p.z); };
      b.strut(slat(3.4, 0.3), slat(5.4, 0.3), 0.02, red, 1); b.strut(slat(3.4, 0.36), slat(5.4, 0.36), 0.02, red, 1); // dive brakes
      for (const x of [3.4, 4.4, 5.4]) b.strut(b.at(0, s, x, 0.3, false), slat(x, 0.33), 0.02, blue);
      for (const x of [0.95, 1.35]) { // four bombs under the inner wing
        const p = b.at(0, s, x, 0.4, false); b.blob(0.13, 0.13, 0.55, 0x4a5148, p.x, p.y - 0.18, p.z); b.box(0.26, 0.02, 0.2, 0x4a5148, p.x, p.y - 0.18, p.z + 0.52); b.box(0.02, 0.26, 0.2, 0x4a5148, p.x, p.y - 0.18, p.z + 0.52);
      }
      const p = b.at(0, s, 8.1, 0.2, true); b.blob(0.07, 0.05, 0.13, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
