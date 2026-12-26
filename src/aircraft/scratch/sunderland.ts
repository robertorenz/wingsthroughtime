import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, seams, tapered } from './parts';

/**
 * Short Sunderland (1938): 34.4 m span, 26 m long. A two-deck flying boat with
 * bunks and a galley, guns at each end, and Coastal Command white to hide it
 * from submarines against the cloud. It had no wheels of its own; on runways
 * the game lends it its beaching trolley.
 */
const POST = 24.6, LE = 6.3, HIGH = 2.3, RISE = 0.035, INNER = 4.75, OUTER = 9.5;
const WHITE = '#eceae1', GREY = '#79858c', INK = '#33404b', RED = '#a8342b';
const white = 0xeceae1, shade = 0xdcdbd2, grey = 0x7f8b92, WINDOW = 0x1b2329;
const body = sections([
  oval(0, 0.4, 0.9, -0.3, 0.3), oval(0.5, 0.82, 1.24, -1.1, 0.2, 2, 1.9), oval(1.8, 1.24, 1.7, -2.1, 0.1, 2.1, 1.8), oval(3.4, 1.48, 2.6, -2.6, 0.1, 2.3, 1.9), oval(4.8, 1.55, 3.05, -2.75, 0.1, 2.4, 2),
  oval(8, 1.58, 3.1, -2.85, 0.1, 2.5, 2), oval(13.0, 1.52, 2.95, -2.75, 0.1, 2.4, 2), oval(13.3, 1.5, 2.93, -2.3, 0.2, 2.4, 2.1), oval(17.5, 1.18, 2.7, -1.2, 0.6, 2.2, 2.1), oval(21.5, 0.78, 2.45, 0.1, 1.2), oval(POST, 0.42, 2.2, 1.0, 1.6),
]);
const W = tapered({ root: 6.0, tipChord: 2.1, tip: 17.2, last: 15.6, sweep: 0.07, round: 0.42 });
const noseOf = (x: number): number => LE + W.lead(x) - 1.75, wingY = (x: number): number => HIGH + RISE * x;

export const SUNDERLAND: Airframe = {
  key: 'sunderland', insignia: 'rafB', scale: 0.42, offset: V(0, 0.95, -5.2), body, post: POST, metal: [0, 0.8], girth: 4.2, flex: true, sealed: true,
  wings: [{
    ...W, y: HIGH, le: LE, rise: RISE, thick: 0.18, camber: 0.014, spars: [0.24, 0.68], ribs: ribsAt(0, 15.6, 1.1), taut: true,
    aileron: { x0: 9.8, x1: 15.4, chord: 0.8 }, top: { x: 13.0, f: 0.46, r: 1.15 }, under: { x: 13.0, f: 0.46, r: 0.0001 }, sheet: 2048,
  }],
  cockpit: { z: 4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 22.9, y: 2.3, rudderY: 2.3, post: 23.4, thick: 0.26,
    stab: [[0.05, 20.2, 1], [3.6, 20.7], [5.0, 21.2], [5.45, 21.9], [5.5, 22.86, 1], [0.05, 22.86, 1]],
    elev: [[0.3, 22.94, 1], [5.5, 22.94, 1], [5.2, 23.7], [3.6, 24.1], [0.7, 24.3, 1]],
    fin: [[17.8, 2.6, 1], [19.6, 3.2], [20.6, 4.8], [21.5, 6.5], [22.3, 7.2], [23.36, 7.3, 1], [23.36, 1.9, 1]],
    rudder: [[23.44, 1.9, 1], [23.44, 7.3, 1], [24.3, 6.9], [25.0, 5.6], [25.2, 4.0], [24.9, 2.6], [24.6, 2.0, 1]],
  },
  side: { z: 15.8, y: 0.8, r: 0.85 },
  retract: { x: 1.9, y: -2.9, z: 11.4, r: 0.5, top: -1.4, door: shade, leg: 0.16, third: { y: -2.95, z: 3.4, r: 0.44, top: -1.6 } },
  muzzles: [V(-0.25, 0.5, -0.8), V(0.25, 0.5, -0.8)],
  prop: { radius: 1.95, z: noseOf(INNER) - 0.35, x: INNER, y: wingY(INNER) + 0.05, outer: { x: OUTER, y: wingY(OUTER) + 0.05, z: noseOf(OUTER) - 0.35 }, blades: 3, tip: 0xd8b23c },
  paint: {
    seed: 230, tape: [GREY, WHITE],
    top: (r) => { r.base({ c: GREY, r: 0.6 }); seams(r, [2.4, 7.1, 11.6], []); }, under: (r) => r.base({ c: WHITE, r: 0.5 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.5 });
      r.rect(-1, 2.05, 30, 6, { c: GREY, r: 0.6 });
      seams(r, [3.2, 6.2, 9.4, 13.2, 17, 20.4], [1.6]);
      r.text('RB', 12.7, 0.0, 1.3, INK); r.text('T', 18.2, 0.65, 1.2, INK);
      r.text('ML778', 20.7, 0.4, 0.42, INK);
      r.line((c) => c.rect(5.0, -1.2, 0.95, 1.7), 0.05, { c: INK, a: 0.7 });
      r.line((c) => { c.moveTo(0.8, -1.35); c.lineTo(13.2, -1.65); c.lineTo(22, 0.0); }, 0.05, { c: INK, a: 0.4 }); // chine
    },
    metal: (r) => r.base({ c: WHITE, r: 0.5 }),
    vert: (r) => { r.base({ c: WHITE, r: 0.5 }); const fl = (z: number, c: string): void => r.rect(z, 3.3, z + 0.34, 4.5, { c, r: 0.55 }); fl(21.1, RED); fl(21.44, '#ece7d8'); fl(21.78, '#2f4a78'); },
    horiz: (r) => r.base({ c: GREY, r: 0.6 }),
  },
  low: {
    hull: [[0, white], [0.5, shade], [1.8, white], [3.4, shade], [4.8, white], [8, shade], [13.3, white], [17.5, shade], [21.5, white]], belly: shade,
    wing: [grey, 0x748087], under: white, tailplane: grey, fin: white, rudder: [shade],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.75, 3.7, 0.05, 0.42), ...pane(body, 2.8, 3.8, 0.48, 0.82), ...pane(body, 4.0, 4.7, 0.62, 0.86), ...pane(body, 4.95, 5.65, 0.62, 0.84),
      ...[4.2, 7.0, 8.6, 10.2].map((z) => pane(body, z, z + 0.42, 1.5, 1.66, 1)).flat(), ...pane(body, 13.9, 14.6, 0.86, 1.1),
    ], WINDOW);
    b.blob(0.66, 0.72, 0.62, 'glass', 0, 0.62, 0.25); // front turret
    b.fairing([oval(24.2, 0.5, 2.36, 1.0, 1.66), oval(24.9, 0.56, 2.44, 0.94, 1.66), oval(25.6, 0.42, 2.2, 1.1, 1.66), oval(25.8, 0.2, 1.9, 1.4, 1.66)], 'glass'); // tail turret
    b.blob(0.55, 0.42, 0.7, 'glass', 0.35, 2.95, 12.6); // upper turret
    b.strut(V(0, 3.05, 6.6), V(0, 4.1, 6.8), 0.05, white, 3); b.wire(V(0, 4.08, 6.8), V(0, 7.2, 22.8));
    for (const z of [15.2, 16.4, 17.6]) b.strut(V(0, 2.75, z), V(0, 3.7, z + 0.15), 0.035, white, 2.5); // radar masts that stick up like quills
    for (const s of [-1, 1] as const) {
      for (const y of [0.45, 0.72]) b.rod(0.03, 0.9, 'gun', 'z', s * 0.24, y, -0.5);
      for (const y of [1.5, 1.78]) b.rod(0.03, 0.9, 'gun', 'z', s * 0.2, y, 26.1);
      b.rod(0.026, 0.8, 'gun', 'z', 0.35 + s * 0.16, 3.2, 13.4);
      b.on(s);
      for (const x of [INNER, OUTER]) radialPod(b, s * x, wingY(x) + 0.05, noseOf(x), 0.98, grey, 0x5d4434);
      const x = 13.6, y = -0.55; // wingtip float
      b.fairing([oval(6.6, 0.06, y + 0.06, y - 0.06), oval(7.4, 0.44, y + 0.38, y - 0.46), oval(9.0, 0.5, y + 0.42, y - 0.52), oval(11.2, 0.05, y + 0.2, y + 0.08)], white, s * x);
      for (const z of [7.9, 9.3]) b.strut(V(s * x, y + 0.3, z), V(s * x, wingY(x) - 0.1, z), 0.05, white, 3);
      b.wire(V(s * x, y + 0.3, 8.4), V(s * (x - 1.8), wingY(x) - 0.2, 8.6)); b.wire(V(s * x, y + 0.3, 8.4), V(s * (x + 1.4), wingY(x) - 0.1, 8.6));
      const p = b.at(0, s, 16.4, 0.3, true);
      b.blob(0.12, 0.1, 0.22, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
