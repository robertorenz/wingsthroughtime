import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, seams, spinner, tapered } from './parts';

/**
 * Martin B-26 Marauder (1943): 21.6 m span, 17.8 m long. A body like a cigar,
 * two huge engines hung under a high wing, and here the bands painted on for
 * D-Day. New crews feared it; it ended the war with the lowest losses of all.
 */
const POST = 16.4, ENG = 3.0, LE = 5.5, Y = 0.72, RISE = 0.022;
const OD = '#5f654a', GREY = '#8f9698', YELLOW = '#d8b23c', WHITE = '#e6e3d8', INK = '#1d1f20';
const olive = 0x666c50, shade = 0x5b6146, grey = 0x969d9f, white = 0xe6e3d8, yellow = 0xd8b23c, WINDOW = 0x1b2329;
const body = sections([
  oval(0, 0.22, 0.12, -0.32), oval(0.35, 0.52, 0.42, -0.62), oval(1.2, 0.82, 0.76, -0.88), oval(2.4, 1.0, 1.0, -1.04), oval(4, 1.08, 1.12, -1.12), oval(9, 1.08, 1.12, -1.1),
  oval(12.4, 0.82, 1.02, -0.72, 0.15), oval(15, 0.5, 0.9, -0.16, 0.36), oval(POST, 0.36, 0.78, 0.06, 0.42),
]);
const W = tapered({ root: 3.85, tipChord: 1.75, tip: 10.82, last: 10.0, sweep: 0.075, round: 0.36 });
const podY = Y + RISE * ENG - 0.5, podZ = 3.4;

export const B26: Airframe = {
  key: 'b26', insignia: 'star43', scale: 0.6, offset: V(0, 1.2, -4.6), body, post: POST, metal: [0, 1.0], girth: 2.0, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.16, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 10.0, 0.7), taut: true, split: true,
    aileron: { x0: 6.6, x1: 9.9, chord: 0.5 }, top: { x: 8.6, f: 0.46, r: 0.72 }, under: { x: 8.6, f: 0.46, r: 0.72 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 16.0, y: 0.72, rudderY: 0.9, post: 16.3, thick: 0.18, droop: -0.13,
    stab: [[0.2, 13.9, 1], [2.7, 14.5], [4.0, 14.95], [4.25, 15.3], [4.27, 15.97, 1], [0.2, 15.97, 1]],
    elev: [[0.4, 16.03, 1], [4.27, 16.03, 1], [4.1, 16.5], [3.0, 16.8], [0.6, 16.95, 1]],
    fin: [[11.6, 0.95, 1], [13.6, 1.5], [14.7, 3.1], [15.3, 3.9], [15.8, 4.12], [16.27, 4.14, 1], [16.27, 0.7, 1]],
    rudder: [[16.33, 0.9, 1], [16.33, 4.14, 1], [16.9, 3.9], [17.35, 3.1], [17.45, 2.0], [17.3, 1.2], [17.0, 0.9, 1]],
  },
  side: { z: 10.9, y: 0.12, r: 0.5 },
  retract: { x: ENG, y: -2.1, z: 6.1, r: 0.56, top: -0.2, door: grey, leg: 0.1, third: { y: -2.1, z: 1.9, r: 0.4, top: -0.7 } },
  muzzles: [V(-0.98, -0.62, 2.4), V(0.98, -0.62, 2.4), V(0, -0.1, -0.4)],
  prop: { radius: 2.06, z: podZ - 0.28, x: ENG, y: podY, blades: 4, tip: 0xd8b23c },
  paint: {
    seed: 26, tape: [OD, GREY],
    top: (r) => { r.base({ c: OD, r: 0.66 }); for (let i = 0; i < 5; i++) r.rect(4.55 + i * 0.5, -9, 5.05 + i * 0.5, 2, { c: i % 2 ? INK : WHITE }); },
    under: (r) => { r.base({ c: GREY, r: 0.62 }); for (let i = 0; i < 5; i++) r.rect(4.55 + i * 0.5, -9, 5.05 + i * 0.5, 2, { c: i % 2 ? INK : WHITE }); },
    flank: (r) => {
      r.base({ c: OD, r: 0.66 });
      belly(r, body, GREY, 0.4);
      seams(r, [2.3, 4.6, 6.4, 8.6, 11.9], [0.55]);
      for (let i = 0; i < 5; i++) r.rect(12.2 + i * 0.44, -2, 12.64 + i * 0.44, 3, { c: i % 2 ? INK : WHITE }); // for the landings
      r.text('FW', 7.2, -0.22, 0.8, WHITE); r.text('K', 9.7, -0.22, 0.8, WHITE);
      r.text('MARAUDER', 3.35, 0.08, 0.32, YELLOW);
      for (let i = 0; i < 27; i++) r.fill((c) => c.ellipse(2.5 + (i % 9) * 0.19, -0.3 - Math.floor(i / 9) * 0.19, 0.045, 0.08, 0, 0, 7), { c: YELLOW });
    },
    metal: (r) => { // the bomb-aimer's glass nose
      r.base({ c: '#88a6b2', r: 0.12, m: 0.2 });
      const bar = { c: OD, r: 0.6 };
      for (const v of [-0.7, -0.32, 0.06, 0.44]) r.line((c) => { c.moveTo(0, v * 0.4); c.lineTo(0.5, v); c.lineTo(1.1, v * 1.15); }, 0.045, bar);
      for (const u of [0.28, 0.66]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.045, bar);
      r.rect(0.92, -3, 1.4, 3, bar);
    },
    vert: (r) => { r.base({ c: OD, r: 0.66 }); r.rect(13, 3.1, 19, 3.55, { c: YELLOW, r: 0.55 }); r.text('296142', 15.5, 2.1, 0.44, YELLOW); },
    horiz: (r) => { r.base({ c: OD, r: 0.66 }); seams(r, [1.9], []); },
  },
  low: {
    hull: [[0, 0x88a6b2], [0.35, 0x93b0bb], [1.2, olive], [2.4, shade], [4, olive], [9, shade], [12.4, white], [15, olive]],
    belly: grey, wing: [olive, shade], under: grey, tailplane: olive, fin: olive, rudder: [shade],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.35, 3.05, 0.04, 0.42), ...pane(body, 2.4, 3.1, 0.48, 0.86), ...pane(body, 3.2, 3.85, 0.5, 0.86), ...pane(body, 3.95, 4.4, 0.5, 0.8),
      ...pane(body, 11.8, 12.1, 1.3, 1.6, 2),
    ], WINDOW);
    b.blob(0.5, 0.5, 0.56, 'glass', 0, 1.2, 10.3); // top turret
    b.rod(0.56, 0.2, olive, 'y', 0, 1.02, 10.3);
    b.rod(0.04, 0.8, 'gun', 'z', 0, -0.1, -0.2);
    b.blob(0.36, 0.38, 0.55, 'glass', 0, 0.42, 16.75); // tail gunner
    b.strut(V(0, 1.1, 5.0), V(0, 1.75, 5.15), 0.035, olive, 2); b.wire(V(0, 1.72, 5.15), V(0, 4.1, 15.9));
    for (const p of b.props) b.turned(spinner(0.4, 0.66, 0.2), olive, 0, p);
    for (const s of [-1, 1] as const) {
      b.rod(0.035, 1.0, 'gun', 'z', s * 0.16, 1.36, 11.0);
      b.rod(0.035, 0.9, 'gun', 'z', s * 0.12, 0.42, 17.5);
      for (const [y, z] of [[-0.42, 2.9], [-0.7, 3.2]]) { b.fairing([oval(z, 0.07, y + 0.08, y - 0.08), oval(z + 0.3, 0.15, y + 0.15, y - 0.15), oval(z + 1.5, 0.04, y + 0.05, y - 0.05)], olive, s * 1.0); b.rod(0.035, 0.6, 'gun', 'z', s * 1.05, y, z - 0.15); } // package guns
      b.on(s);
      radialPod(b, s * ENG, podY, podZ, 1.24, olive, yellow);
      for (const q of [-1, 1]) { b.blob(0.2, 0.24, 0.7, olive, s * ENG + q * 0.62, podY + 0.66, podZ + 0.7); b.box(0.24, 0.3, 0.03, 'inside', s * ENG + q * 0.62, podY + 0.66, podZ + 0.12); b.flame(s * ENG + q * 0.92, podY - 0.1, podZ + 1.9, 0.55, 0.06); } // "big ears"
      const p = b.at(0, s, 10.2, 0.2, true);
      b.blob(0.09, 0.07, 0.15, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
