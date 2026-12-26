import { belly, speckle, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, seams, tapered } from './parts';

/**
 * Savoia-Marchetti SM.79 Sparviero (1936): 20.2 m span, 16.2 m long. Three engines
 * and a hump: a record-breaking passenger aircraft with a gunner's perch built on its
 * back, and a torpedo hung a little to one side.
 */
const POST = 15.0, ENG = 3.15, LE = 3.75, Y = -0.55, RISE = 0.045, HUNG = -0.42, FRONT = 2.55;
const SAND = '#b39a66', GREEN = '#54663b', BROWN = '#76563a', GREY = '#aeb6b6', WHITE = '#ece9df';
const sand = 0xbaa06b, green = 0x61724a, grey = 0xaeb6b6, white = 0xece9df, WINDOW = 0x9fbac4;
const body = sections([
  oval(0.85, 0.68, 0.68, -0.7), oval(1.8, 0.76, 0.86, -0.92, 0, 2.2, 2.6), oval(2.9, 0.8, 1.06, -1.0, 0, 2.3, 2.8), oval(3.5, 0.8, 1.5, -1.02, 0.02, 2.3, 3), oval(4.6, 0.8, 1.86, -1.02, 0.05, 2.1, 3), oval(6.2, 0.78, 1.8, -1.0, 0.05, 2.1, 3), oval(7.6, 0.72, 1.32, -0.92, 0.06, 2.1, 3),
  oval(10.5, 0.54, 1.0, -0.6, 0.12, 2, 2.6), oval(13.4, 0.28, 0.72, -0.14, 0.24), oval(POST, 0.08, 0.6, 0.12, 0.35),
]);
const W = tapered({ root: 4.15, tipChord: 1.75, tip: 10.1, last: 8.9, sweep: 0.1, round: 0.44 });
const mottle = (r: Parameters<typeof speckle>[0], n: number, v0: number, v1: number): void => { r.base({ c: SAND, r: 0.62 }); for (const q of [0.36, 0.28]) speckle(r, [GREEN, GREEN, BROWN], n, q, v0, v1); };

export const SM79: Airframe = {
  key: 'sm79', insignia: 'italy', scale: 0.67, offset: V(0, 1.3, -4.5), body, post: POST, metal: [0.85, 1.8], girth: 2.6, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.27, 0.66], ribs: ribsAt(0, 8.9, 0.62), taut: true, cuts: [ENG],
    aileron: { x0: 5.4, x1: 8.8, chord: 0.56 }, top: { x: 7.4, f: 0.46, r: 0.74 }, under: { x: 7.4, f: 0.46, r: 0.74 }, sheet: 2048,
  }],
  cockpit: { z: 3.4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 14.2, y: 0.5, rudderY: 0.45, thick: 0.13,
    stab: [[0.05, 12.7, 1], [1.8, 12.95], [2.7, 13.3], [2.95, 13.7], [3.0, 14.18, 1], [0.05, 14.18, 1]],
    elev: [[0.1, 14.22, 1], [3.0, 14.22, 1], [2.85, 14.7], [2.1, 14.95], [0.9, 15.05], [0.25, 14.8, 1]],
    fin: [[12.7, 0.75, 1], [13.4, 1.5], [14.0, 2.2], [14.6, 2.5], [POST - 0.02, 2.55, 1], [POST - 0.02, 0.35, 1]],
    rudder: [[POST + 0.02, 0.05, 1], [POST + 0.02, 2.55, 1], [POST + 0.45, 2.4], [POST + 0.85, 1.85], [POST + 1.02, 1.1], [POST + 0.85, 0.4], [POST + 0.4, 0.05]],
  },
  retract: { x: ENG, y: -2.35, z: 4.6, r: 0.6, top: -0.7, door: grey, leg: 0.1, third: { y: -0.75, z: 13.6, r: 0.22, top: 0 } },
  muzzles: [V(0.2, 1.98, 3.3), V(-0.2, 1.98, 3.3)],
  prop: { radius: 1.6, z: 0.0, blades: 3, tip: 0xc9a227, outer: { x: ENG, y: HUNG, z: FRONT - 0.3 } },
  paint: {
    seed: 79, tape: [SAND, GREY],
    top: (r) => mottle(r, 210, -4.5, 0.2), under: (r) => r.base({ c: GREY, r: 0.62 }),
    flank: (r) => {
      mottle(r, 260, -1.0, 2.4); belly(r, body, GREY, 0.2); seams(r, [3.3, 7.4, 9.0, 12.2], [0.5]);
      r.rect(10.6, -2, 11.7, 3, { c: WHITE, r: 0.6 });
      r.text('278', 12.75, 0.2, 0.5, '#a8301f');
    },
    metal: (r) => { mottle(r, 50, -0.8, 1); belly(r, body, GREY, 0.2); },
    vert: (r) => { mottle(r, 90, 0.2, 2.6); r.rect(POST, -0.5, 18, 3, { c: WHITE, r: 0.6 }); r.rect(POST, 1.0, 18, 1.5, { c: '#a8301f', r: 0.6 }); },
    horiz: (r) => mottle(r, 100, -15, -12.6),
  },
  low: {
    hull: [[0.85, sand], [1.8, green], [2.9, sand], [4.6, green], [6.2, sand], [7.6, green], [10.6, white], [11.7, sand], [13.4, green]], belly: grey,
    wing: [sand, green], under: grey, tailplane: green, fin: sand, rudder: [white],
  },
  fit: (b) => {
    b.radial(0.6, 9, 0.5);
    b.turned([[0.5, 0.26], [0.56, 0.16], [0.63, 0.13], [0.7, 0.22], [0.74, 0.44], [0.74, 0.85], [0.68, 1.05]], sand);
    b.rod(0.58, 0.01, 'inside', 'z', 0, 0, 0.72);
    for (const p of b.props) b.turned([[0.02, -0.24], [0.1, -0.2], [0.16, -0.08], [0.18, 0.1]], 'steel', 0, p);
    b.facets([
      ...pane(body, 2.95, 3.45, 0.05, 0.52), ...pane(body, 3.0, 3.5, 0.58, 0.98), ...pane(body, 3.62, 4.3, 0.75, 1.15), ...pane(body, 4.4, 4.95, 0.75, 1.1),
      ...[0, 1].flatMap((i) => pane(body, 6.4 + i * 1.3, 6.95 + i * 1.3, 1.15, 1.42)), ...pane(body, 8.6, 9.9, 1.12, 1.5),
    ], WINDOW);
    b.rod(0.035, 1.1, 'gun', 'z', 0, 1.92, 3.5); // fixed gun over the cockpit
    b.blob(0.42, 0.22, 0.8, 'glass', 0, 1.62, 6.7); b.strut(V(0, 1.78, 7.0), V(0, 2.1, 8.0), 0.035, 'gun'); // and one looking back from the hump
    b.fairing([oval(6.6, 0.1, -0.9, -1.1), oval(7.2, 0.36, -0.8, -1.42, -1.1, 2.4), oval(9.0, 0.36, -0.6, -1.3, -1.0, 2.4), oval(9.9, 0.08, -0.55, -0.8)], grey); // bomb-aimer's bath tub
    b.box(0.5, 0.36, 0.03, 'glass', 0, -1.12, 7.16);
    b.strut(V(0, -1.1, 9.4), V(0, -1.3, 10.3), 0.03, 'gun');
    const T = (z: number, r: number) => oval(z, r, -1.38 + r, -1.38 - r); // torpedo
    b.fairing([T(2.0, 0.06), T(2.25, 0.2), T(2.7, 0.23), T(6.2, 0.23), T(7.0, 0.08)], 0x7f8a8c, 0.42);
    b.strut(V(0, 1.1, 8.2), V(0, 2.0, 8.4), 0.025, 'steel'); b.wire(V(0, 1.98, 8.4), V(0, 2.5, 14.8));
    b.rod(0.07, 1.6, 0x4a3c32, 'z', -0.72, -0.5, 1.7); b.flame(-0.74, -0.5, 2.55, 0.5, 0.06);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.2, 0.45, 13.4), V(s * 1.9, 0.5, 13.6), 0.02, grey); b.strut(V(s * 0.18, 0.0, 13.4), V(s * 1.9, 0.44, 13.7), 0.03, grey, 2);
      b.on(s);
      radialPod(b, s * ENG, HUNG, FRONT, 1.05, sand);
      b.rod(0.075, 1.5, 0x4a3c32, 'z', s * (ENG + 0.7), HUNG - 0.3, 3.9); b.flame(s * (ENG + 0.7), HUNG - 0.3, 4.7, 0.5, 0.06);
      const p = b.at(0, s, 9.6, 0.25, true); b.blob(0.08, 0.05, 0.15, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
