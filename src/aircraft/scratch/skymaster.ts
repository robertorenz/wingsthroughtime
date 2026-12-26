import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, spinner, sweptFin, tipLight } from './parts';

/**
 * Cessna O-2A Skymaster (1967; the Skymaster first flew in 1961): 11.6 m span, 9.07 m long.
 * One propeller pulls and one pushes, on the same line, between two booms. After Cessna's
 * drawing and a photograph of an Air Force O-2 over the jungle.
 */
const POST = 5.75, BOOM = 1.62, TAIL = 8.3, HIGH = 0.34;
const GREEN = '#46532f', INK = '#1b1e17', ORANGE = '#d9582b';
const green = 0x46532f, dark = 0x37432a, black = 0x1b1e17, WINDOW = 0x2a363a;
const body = sections([
  oval(0, 0.25, 0.17, -0.28), oval(0.15, 0.4, 0.28, -0.43, -0.04, 2.3), oval(1.0, 0.53, 0.4, -0.62, -0.02, 2.5), oval(1.55, 0.6, 0.48, -0.68, 0, 2.6), oval(2.15, 0.63, 0.96, -0.7, 0.05, 2.6, 2.7), oval(3.4, 0.63, 1.06, -0.7, 0.1, 2.7, 2.7), oval(4.4, 0.57, 1.04, -0.52, 0.2, 2.6), oval(5.3, 0.43, 0.84, -0.14, 0.34, 2.4), oval(POST, 0.27, 0.62, 0.08, HIGH),
]);
const boom = sections([oval(2.95, 0.05, 1.02, 0.92), oval(3.6, 0.15, 1.12, 0.84), oval(5.4, 0.14, 1.1, 0.86), oval(7.4, 0.09, 1.06, 0.88), oval(TAIL, 0.05, 1.02, 0.9)]);
const W = cranked([[0, 2.75], [1.8, 2.75], [5.8, 3.1]], [[0, 4.62], [1.8, 4.62], [5.8, 4.25]], 0.45);
const F = sweptFin(8.12, 0.96, 0.3, [0.5, 2.1], [[6.85, 1.04], [7.35, 1.16], [8.0, 2.1]], [[8.74, 2.1], [8.36, 0.5]]);

export const SKYMASTER: Airframe = {
  key: 'skymaster', insignia: 'star43', scale: 0.92, offset: V(0, 0.95, -3.5), body, post: POST, metal: [0, 1.0], girth: 1.5, flex: true, sealed: true,
  wings: [{ ...W, y: 1.02, rise: 0.035, thick: 0.12, camber: 0.018, spars: [0.28, 0.7], taut: true, split: true, aileron: { x0: 3.5, x1: 5.6, chord: 0.3 }, top: { x: 4.5, f: 0.45, r: 0.34 }, under: { x: 4.5, f: 0.45, r: 0.34 }, sheet: 2048 }],
  pod: { at: boom, z0: 2.95, z1: TAIL, x: BOOM, girth: 0.6 },
  cockpit: { z: 2.4, half: 0.4, width: 0.3 },
  tail: {
    ...F, fin: [...F.fin, [7.6, 0.5, 1], [7.45, 0.9, 1]], hingeZ: 8.12, y: 0.96, twin: BOOM, thick: 0.08,
    stab: sharp([0, 7.5], [BOOM - 0.03, 7.5], [BOOM - 0.03, 8.105], [0, 8.105]), elev: sharp([0, 8.135], [BOOM - 0.09, 8.135], [BOOM - 0.09, 8.55], [0, 8.55]),
  },
  retract: { x: 1.15, y: -1.3, z: 3.55, r: 0.24, top: -0.5, door: green, leg: 0.05, third: { y: -1.32, z: 0.95, r: 0.2, top: -0.5 } },
  muzzles: [V(-2.6, 0.6, 2.4), V(2.6, 0.6, 2.4)],
  prop: { radius: 0.965, z: -0.1, blades: 2, tip: 0xe9e6dc, more: [{ x: 0, y: HIGH, z: POST + 0.2 }] },
  paint: {
    seed: 337, tape: [GREEN, GREEN],
    top: (r, _, side) => { r.base({ c: GREEN, r: 0.62 }); if (side > 0) r.text('USAF', 4.4, -0.75, 0.6, INK); }, under: (r, _, side) => { r.base({ c: GREEN, r: 0.62 }); if (side < 0) r.text('USAF', 4.4, -0.75, 0.6, INK); },
    flank: (r) => { r.base({ c: GREEN, r: 0.62 }); seams(r, [1.6, 2.95, 4.5], [-0.35]); r.stain(4.9, 0.1, 5.6, 0.1, 0.25, '30,30,24', 0.4); },
    metal: (r) => { r.base({ c: GREEN, r: 0.62 }); r.rect(0.12, 0.22, 2, 3, { c: INK, r: 0.85 }); },
    pod: (r) => { r.base({ c: GREEN, r: 0.62 }); for (const z of [5.4, 6.6]) r.rect(z, -2, z + 0.07, 2, { c: ORANGE, r: 0.6 }); },
    vert: (r) => { r.base({ c: GREEN, r: 0.62 }); r.text('USAF', 8.05, 1.6, 0.17, INK); r.text('97614', 7.98, 1.35, 0.2, INK); }, horiz: (r) => r.base({ c: GREEN, r: 0.62 }),
  },
  low: { hull: [[0, green], [0.15, green], [1.0, dark], [1.55, green], [2.15, green], [3.4, dark], [4.4, green], [5.3, dark]], pod: [[2.95, green], [3.6, dark], [5.4, green], [7.4, dark]], wing: [green, dark], under: dark, tailplane: green, fin: green, rudder: [dark] },
  fit: (b) => {
    b.turned(spinner(0.19, 0.34, 0.1), 'alu', 0, b.props[0]);
    b.turned([[0.2, -0.1], [0.19, 0.06], [0.14, 0.2], [0.07, 0.3], [0.01, 0.34]], 'alu', 0, b.props[b.props.length - 1]); // rear spinner points aft
    b.facets([...pane(body, 1.6, 2.12, 0.05, 0.95), ...pane(body, 2.2, 2.82, 0.76, 1.3), ...pane(body, 2.98, 3.5, 0.78, 1.26), ...pane(body, 3.66, 4.1, 0.8, 1.14), ...pane(body, 2.3, 2.75, 1.5, 1.95)], WINDOW); // and one low in the door, to see the ground
    b.box(0.26, 0.1, 0.03, 'inside', 0, -0.3, 0.11);
    b.fairing([oval(3.9, 0.17, 1.3, 1.0, 1.05, 3), oval(4.3, 0.2, 1.32, 0.98, 1.05, 3), oval(5.2, 0.08, 0.95, 0.75, 0.8, 2)], green); b.box(0.28, 0.16, 0.03, 'inside', 0, 1.18, 3.9); // air for the rear engine
    b.strut(V(0, 1.15, 2.7), V(0, 1.7, 3.05), 0.009, 'steel');
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.06, 0.05, 'inside', s * 0.24, 0.03, 0.11); b.box(0.03, 0.2, 0.42, 'inside', s * 0.5, 0.42, 4.95);
      b.on(s);
      b.strut(V(s * 0.58, -0.4, 3.1), b.at(0, s, 2.35, 0.32, false), 0.045, green, 2.3);
      for (const x of [2.5, 3.15]) {
        const p = b.at(0, s, x, 0.32, false);
        b.box(0.05, 0.18, 0.55, dark, p.x, p.y - 0.06, p.z);
        b.rod(0.13, 1.05, 0xd8d8cf, 'z', p.x, p.y - 0.28, p.z); b.blob(0.12, 0.12, 0.12, black, p.x, p.y - 0.28, p.z - 0.52);
      }
      b.on(0); tipLight(b, s, 5.74, 0.2);
    }
  },
};
