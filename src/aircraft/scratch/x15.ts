import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp } from './parts';

/**
 * North American X-15 (1959): 6.8 m span, 15.1 m long. A rocket with a pilot:
 * black heat-proof Inconel, stub wings, side tunnels for the plumbing, wedge
 * fins above and below, and one engine that burned out in a minute and a half.
 */
const POST = 14.3, SIDE = 0.74;
const BLACK = { c: '#2b2d31', r: 0.42, m: 0.4 }, WHITE = '#ece9df', YELLOW = '#e0b52e';
const black = 0x303338, shade = 0x26282d, WINDOW = 0x8fb0bd;
const body = sections([
  { z: 0, w: 0.1, top: 0.1, mid: 0, bot: -0.1, kt: 2, kb: 2 },
  { z: 0.5, w: 0.22, top: 0.21, mid: 0, bot: -0.23, kt: 2, kb: 2 },
  { z: 1.6, w: 0.43, top: 0.42, mid: 0, bot: -0.46, kt: 2, kb: 2 },
  { z: 2.7, w: 0.6, top: 0.72, mid: 0, bot: -0.64, kt: 2, kb: 2 },
  { z: 3.4, w: 0.67, top: 0.86, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 4.6, w: 0.71, top: 0.74, mid: 0, bot: -0.71, kt: 2, kb: 2 },
  { z: 13.0, w: 0.71, top: 0.71, mid: 0, bot: -0.71, kt: 2, kb: 2 },
  { z: POST, w: 0.68, top: 0.68, mid: 0, bot: -0.68, kt: 2, kb: 2 },
]);
const W = cranked([[0.8, 7.7], [3.25, 9.55], [3.4, 9.75]], [[0.8, 11.05], [3.25, 10.75], [3.4, 10.65]], 0.4);

export const X15: Airframe = {
  key: 'x15', insignia: 'star47', scale: 0.95, offset: V(0, 1.1, -7.0), body, post: POST, metal: [0, 1.6], girth: 1.35, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, chord: 3.4, y: 0.02, thick: 0.055, camber: 0.002, spars: [0.25, 0.74], taut: true, split: true,
    top: { x: 2.2, f: 0.52, r: 0.36 }, sheet: 1024,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 13.6, y: 0.0, rudderY: 0.95, post: 14.0, thick: 0.24, droop: 0.26,
    elev: sharp([0.9, 12.2], [2.7, 14.0], [2.75, 14.85], [2.55, 14.9], [0.9, 14.35]),
    fin: sharp([11.6, 0.55], [12.0, 0.85], [13.0, 2.75], [13.98, 2.75], [13.98, 0.55]),
    keel: sharp([11.7, -0.55], [12.9, -1.85], [14.5, -1.85], [14.5, -0.55]),
    rudder: sharp([14.0, 0.9], [14.0, 2.75], [14.85, 2.75], [14.85, 0.9]),
  },
  retract: { x: 0.95, y: -1.95, z: 13.2, r: 0.12, top: -0.3, door: shade, third: { y: -1.75, z: 2.9, r: 0.22, top: -0.5 } },
  muzzles: [V(-0.4, -0.1, 1.2), V(0.4, -0.1, 1.2)],
  side: { z: 10.2, y: 0.47, r: 0.16 },
  paint: {
    seed: 15, tape: ['#2b2d31', '#2b2d31'],
    top: (r, _, side) => { r.base(BLACK); if (side > 0) r.text('USAF', 2.0, -2.55, 0.5, WHITE); }, under: (r) => r.base(BLACK),
    flank: (r) => {
      r.base(BLACK);
      seams(r, [2.5, 4.5, 6.4, 8.4, 11.4, 13.0], []);
      r.text('U.S. AIR FORCE', 5.4, 0.46, 0.3, WHITE);
      r.text('X-15', 2.55, -0.05, 0.36, WHITE);
      r.fill((c) => { c.moveTo(3.6, 0.5); c.lineTo(3.95, 0.5); c.lineTo(3.775, 0.2); }, { c: '#a8301f' }); // ejection seat warning
      // Frost where the liquid oxygen tank chilled the skin.
      for (let i = 0; i < 26; i++) r.stain(4.7 + i * 0.12, 0.95 - (i % 5) * 0.12, 0.05, -0.7, 0.07, '232,240,246', 0.14);
    },
    metal: (r) => { r.base({ c: '#36383d', r: 0.36, m: 0.5 }); seams(r, [0.5, 1.5], []); },
    vert: (r) => {
      r.base(BLACK);
      r.rect(11, 1.95, 16, 2.4, { c: YELLOW, r: 0.5, m: 0 });
      r.text('NASA', 13.5, 2.02, 0.34, '#1d1e20');
      r.text('66670', 13.05, 1.35, 0.32, WHITE);
    },
    horiz: (r) => r.base(BLACK),
  },
  low: {
    hull: [[0, 0x3a3d43], [0.5, black], [1.6, shade], [2.7, black], [3.4, shade], [4.6, black], [7, shade], [9, black], [11.4, shade]],
    wing: [black, shade], under: shade, tailplane: black, fin: black, rudder: [shade],
  },
  fit: (b) => {
    b.facets([...pane(body, 2.62, 3.12, 0.2, 0.86)], WINDOW);
    b.blob(0.105, 0.105, 0.12, 'alu', 0, 0, 0.02); // the ball nose that felt for the airflow
    for (const s of [-1, 1] as const) {
      b.fairing([ // side tunnel
        { z: 3.7, w: 0.05, top: 0.06, mid: 0, bot: -0.06, kt: 2, kb: 2 }, { z: 4.7, w: 0.26, top: 0.28, mid: 0, bot: -0.28, kt: 3.5, kb: 3.5 },
        { z: 12.5, w: 0.28, top: 0.3, mid: 0, bot: -0.3, kt: 3.5, kb: 3.5 }, { z: 14.5, w: 0.26, top: 0.28, mid: 0, bot: -0.28, kt: 3.5, kb: 3.5 },
      ], black, s * SIDE);
      b.box(0.46, 0.5, 0.02, 'inside', s * SIDE, 0, 14.5);
    }
    // XLR99.
    b.rod(0.66, 0.08, 'gun', 'z', 0, 0, POST + 0.02);
    b.rod(0.5, 0.85, 0x5d5a57, 'z', 0, 0, POST + 0.45, 0.3);
    b.rod(0.45, 0.02, 'inside', 'z', 0, 0, POST + 0.875);
    b.glow(0, 0, POST + 0.89, 0.38);
    b.flame(0, 0, POST + 0.9, 6.5, 0.36);
    b.flame(0, 0, POST + 0.9, 3.6, 0.24);
  },
};
