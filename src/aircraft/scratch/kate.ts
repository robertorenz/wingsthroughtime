import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Nakajima B5N2 (1939), "Kate" to the other side: 15.52 m span, 10.3 m long. Three men under
 * one long greenhouse, and a torpedo slung to starboard of the keel. Flown only by the enemy.
 */
const POST = 9.5;
const GREEN = '#41543c', GREY = '#a9ada0', INK = '#d8d6c8', RED = '#a83226';
const green = 0x465a40, dark = 0x3c4e37, grey = 0xaeb2a5, black = 0x23262a;
const body = sections([
  { z: 1.0, w: 0.66, top: 0.66, mid: 0, bot: -0.68, kt: 2, kb: 2 },
  { z: 2.1, w: 0.62, top: 0.72, mid: 0, bot: -0.74, kt: 2, kb: 2.2 },
  { z: 4.0, w: 0.54, top: 0.74, mid: 0, bot: -0.68, kt: 2, kb: 2.3 },
  { z: 6.2, w: 0.42, top: 0.66, mid: 0.04, bot: -0.5, kt: 2, kb: 2.2 },
  { z: 8.0, w: 0.22, top: 0.5, mid: 0.12, bot: -0.2, kt: 2, kb: 2 },
  { z: POST, w: 0.05, top: 0.36, mid: 0.18, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 3.2, tipChord: 1.4, tip: 7.75, last: 6.6, sweep: 0.1, round: 0.42 });

export const KATE: Airframe = {
  key: 'kate', insignia: 'hinomaru', scale: 0.82, offset: V(0, 1.4, -4.0), body, post: POST, metal: [1.0, 1.6], girth: 1.35, flex: true,
  wings: [{
    ...W, y: -0.44, le: 2.1, rise: 0.1, thick: 0.135, camber: 0.012, spars: [0.28, 0.66], ribs: ribsAt(0, 6.6, 0.5), taut: true,
    aileron: { x0: 4.7, x1: 6.7, chord: 0.36 }, top: { x: 5.6, f: 0.46, r: 0.7 }, under: { x: 5.6, f: 0.46, r: 0.7 }, sheet: 2048,
  }],
  cockpit: { z: 3.2, half: 0.42, width: 0.3, depth: 0.8 },
  crew: [{ z: 4.5, half: 0.4, width: 0.28, depth: 0.8 }, { z: 5.8, half: 0.38, width: 0.26, depth: 0.75 }],
  canopy: {
    frame: green, frames: [2.8, 3.05, 3.6, 4.1, 4.6, 5.1, 5.6, 6.0],
    keys: [
      { z: 2.5, w: 0.22, top: 0.72, mid: 0.6, bot: 0.55, kt: 2.8, kb: 2 }, { z: 2.9, w: 0.33, top: 1.12, mid: 0.6, bot: 0.54, kt: 2.6, kb: 2 },
      { z: 3.5, w: 0.35, top: 1.18, mid: 0.58, bot: 0.52, kt: 2.4, kb: 2 }, { z: 5.6, w: 0.32, top: 1.06, mid: 0.56, bot: 0.48, kt: 2.3, kb: 2 }, { z: 6.4, w: 0.24, top: 0.8, mid: 0.54, bot: 0.46, kt: 2.2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 8.95, y: 0.34, rudderY: 0.2,
    stab: [[0.03, 7.6, 1], [1.4, 7.8], [2.3, 8.2], [2.6, 8.55], [2.62, 8.938, 1], [0.03, 8.938, 1]],
    elev: [[0.05, 8.962, 1], [2.62, 8.962, 1], [2.4, 9.3], [1.6, 9.5], [0.6, 9.55], [0.2, 9.4, 1]],
    fin: [[7.2, 0.52, 1], [8.0, 0.95], [8.6, 1.6], [9.0, 1.9], [9.25, 1.96], [POST - 0.012, 1.97, 1], [POST - 0.012, 0.08, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.97, 1], [POST + 0.32, 1.86], [POST + 0.62, 1.35], [POST + 0.7, 0.75], [POST + 0.58, 0.2], [POST + 0.3, 0]],
  },
  retract: { x: 1.6, y: -1.6, z: 2.4, r: 0.4, top: -0.45, door: grey, third: { y: -0.38, z: 8.8, r: 0.13, top: 0.1 } },
  prop: { radius: 1.6, z: 0.1, blades: 3, tip: 0xa83226 },
  side: { z: 6.95, y: 0.1, r: 0.36 },
  paint: {
    seed: 97, tape: [GREEN, GREY],
    top: (r) => r.base({ c: GREEN, r: 0.62 }), under: (r) => r.base({ c: GREY, r: 0.6 }),
    flank: (r) => {
      r.base({ c: GREEN, r: 0.62 });
      belly(r, body, GREY, 0.34);
      panels(r, [2.0, 2.8, 4.4, 6.2, 7.6, 8.6], [-0.3, 0.3]);
      r.rect(7.7, -0.7, 8.0, 1, { c: RED });
      r.stain(1.6, -0.5, 2.8, -0.15, 0.2, '30,26,20', 0.45);
    },
    metal: (r) => r.base({ c: '#24272b', r: 0.5 }),
    vert: (r) => { r.base({ c: GREEN, r: 0.62 }); r.text('BII-307', 8.75, 1.3, 0.2, INK); },
    horiz: (r) => r.base({ c: GREEN, r: 0.62 }),
  },
  low: { hull: [[1.0, black], [1.6, green], [3.8, dark], [5.8, green], [7.7, 0xa83226], [8.0, green]], belly: grey, wing: [green, dark], under: grey, tailplane: green, fin: green, rudder: [dark] },
  fit: (b) => {
    b.radial(0.6, 9, 0.58);
    b.turned([[0.47, 0.42], [0.5, 0.33], [0.57, 0.3], [0.65, 0.35], [0.69, 0.5], [0.7, 0.82], [0.66, 1.15]], black);
    b.turned([[0.02, -0.5], [0.14, -0.38], [0.23, -0.15], [0.26, 0.1]], 'steel', 0, b.props[0]);
    b.strut(V(0, 0.92, 6.1), V(0, 1.12, 7.1), 0.026, 'gun');
    b.rod(0.23, 4.2, 0x6f777c, 'z', 0.12, -1.0, 3.6); // the torpedo, five and a half metres of it
    b.blob(0.23, 0.23, 0.45, 0x54483c, 0.12, -1.0, 1.5);
    b.rod(0.23, 0.8, 0x6f777c, 'z', 0.12, -1.0, 6.1, 0.06);
    b.box(0.62, 0.02, 0.4, 0x8a7355, 0.12, -1.0, 6.3); b.box(0.02, 0.62, 0.4, 0x8a7355, 0.12, -1.0, 6.3);
    b.strut(V(0, 0.74, 2.5), V(0, 1.5, 2.55), 0.02, green, 1.8);
    b.wire(V(0, 1.48, 2.55), V(0, 1.92, 9.3));
  },
};
