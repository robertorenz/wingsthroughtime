import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, sharp, spinner, tapered } from './parts';

/**
 * Rutan Voyager (1986): 33.8 m span, 8.9 m long. A flying fuel tank sketched
 * on a napkin: three hulls, wings that bent like bows, a propeller at each
 * end, and once round the world without landing.
 */
const POST = 7.75, BOOM = 2.75, LE = 4.55, NOSE = 1.05;
const WHITE = { c: '#f0f1ee', r: 0.26 }, white = 0xf0f1ee, shade = 0xdadedd, NAVY = '#1e3a68', navy = 0x1e3a68, RED = '#b8302a', WINDOW = 0x24313b;
const body = sections([
  oval(0.25, 0.2, 0.2, -0.22, 0), oval(0.7, 0.4, 0.34, -0.42, 0, 2.4, 2.4), oval(2.0, 0.52, 0.48, -0.55, 0, 2.3, 2.6), oval(4.2, 0.54, 0.5, -0.55, 0, 2.3, 2.6), oval(6.2, 0.5, 0.46, -0.5, 0, 2.3, 2.5), oval(7.2, 0.4, 0.38, -0.4, 0, 2.2, 2.2), oval(POST, 0.22, 0.22, -0.22, 0),
]);
const boom = sections([oval(0.35, 0.03, 0.05, -0.05, 0), oval(1.0, 0.24, 0.24, -0.28, 0), oval(3.0, 0.32, 0.3, -0.38, 0), oval(5.6, 0.28, 0.26, -0.3, 0), oval(7.6, 0.14, 0.16, -0.12, 0.02), oval(9.0, 0.05, 0.1, -0.02, 0.04)]);
const W = tapered({ root: 1.4, tipChord: 0.55, tip: 16.9, last: 16.4, sweep: 0.03, round: 0.2 });

export const VOYAGER: Airframe = {
  key: 'voyager', insignia: 'star30', scale: 0.41, offset: V(0, 0.42, -4.7), body, post: POST, metal: [0.25, 1.2], girth: 1.05, civil: true, sealed: true, flex: true,
  wings: [
    { ...W, y: 0.28, le: LE, bend: (x) => 0.0042 * x * x, thick: 0.13, camber: 0.012, spars: [0.3, 0.7], ribs: ribsAt(0, 16.4, 0.7), taut: true, split: true, aileron: { x0: 9.5, x1: 15.5, chord: 0.16 }, sheet: 2048 },
    { ...tapered({ root: 0.72, tipChord: 0.5, tip: 5.08, last: 4.8, sweep: 0.02, round: 0.2 }), y: 0.12, le: NOSE, rise: 0.012, thick: 0.13, camber: 0.012, spars: [0.3, 0.7], ribs: ribsAt(0.4, 4.8, 0.5), taut: true, sheet: 1024 },
  ],
  pod: { at: boom, z0: 0.35, z1: 9.0, x: BOOM, girth: 0.6 },
  cockpit: { z: 2.4, half: 0.4, width: 0.28 },
  tail: {
    hingeZ: 8.8, y: 0.1, rudderY: 0.5, post: 8.75, twin: BOOM, thick: 0.08,
    fin: sharp([7.6, 0.08], [8.25, 1.55], [8.738, 1.55], [8.738, -0.6], [8.3, -0.6], [7.9, 0]), rudder: sharp([8.762, 0.1], [8.762, 1.55], [8.98, 1.55], [9.15, 0.1]),
  },
  retract: { x: BOOM, y: -1.3, z: 5.1, r: 0.24, top: -0.2, door: white, third: { y: -1.3, z: 1.6, r: 0.2, top: -0.3 } },
  muzzles: [V(-1, 0, 1), V(1, 0, 1)],
  prop: { radius: 0.95, z: 0.05, blades: 2, more: [{ x: 0, y: 0, z: POST + 0.18 }] },
  paint: {
    seed: 1986, tape: ['#f0f1ee', '#f0f1ee'],
    top: (r, w, side) => { r.base(WHITE); if (side > 0 && w.y > 0.2) r.text('N269VA', 6.6, -0.72, 0.6, NAVY); }, under: (r) => r.base(WHITE),
    flank: (r) => {
      r.base(WHITE);
      r.rect(1.1, -0.14, 7.6, -0.09, { c: RED, r: 0.3 }); r.rect(1.1, -0.23, 7.6, -0.17, { c: NAVY, r: 0.3 });
      r.text('VOYAGER', 4.5, 0.02, 0.32, NAVY);
    },
    metal: (r) => { r.base(WHITE); r.rect(0, -0.14, 2, -0.09, { c: RED, r: 0.3 }); r.rect(0, -0.23, 2, -0.17, { c: NAVY, r: 0.3 }); },
    pod: (r) => { r.base(WHITE); r.rect(0.8, -0.05, 8.6, -0.01, { c: NAVY, r: 0.3 }); },
    vert: (r) => { r.base(WHITE); r.rect(7, 1.05, 10, 1.2, { c: NAVY, r: 0.3 }); r.rect(7, 0.92, 10, 1.0, { c: RED, r: 0.3 }); }, horiz: (r) => r.base(WHITE),
  },
  low: { hull: [[0.25, shade], [0.7, white], [2.0, shade], [4.2, white], [6.2, shade]], pod: [[0.35, white], [3.0, shade], [5.6, white]], wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [navy] },
  fit: (b) => {
    b.fairing([oval(1.7, 0.03, 0.46, 0.38), oval(2.0, 0.24, 0.66, 0.36, 0.45, 2.2, 2), oval(2.7, 0.24, 0.68, 0.36, 0.46, 2.2, 2), oval(3.6, 0.05, 0.5, 0.36)], WINDOW, 0.16);
    b.facets(pane(body, 2.0, 2.5, 0.9, 1.2), WINDOW);
    b.turned(spinner(0.17, 0.3, 0.12), white, 0, b.props[0]);
    const aft = b.props[b.props.length - 1];
    if (aft !== b.props[0]) b.turned([[0.18, -0.1], [0.17, 0.02], [0.1, 0.22], [0.02, 0.3]], white, 0, aft);
    b.box(0.34, 0.1, 0.03, 'inside', 0, -0.26, 0.42);
    b.fairing([oval(6.2, 0.14, 0.62, 0.4), oval(6.6, 0.16, 0.6, 0.3), oval(7.3, 0.05, 0.42, 0.3)], shade); // air scoop of the back engine
    for (const s of [-1, 1] as const) {
      b.on(s);
      const p = b.at(0, s, 16.8, 0.3, true);
      b.blob(0.05, 0.05, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
