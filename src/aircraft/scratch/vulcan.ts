import { camo, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp } from './parts';

/**
 * Avro Vulcan B.2 (1960): 33.8 m span, 30.5 m long. The "tin triangle": one
 * vast delta with four Olympus engines buried in its roots, the kinked
 * leading edge of the later mark, and the grey and green of the low-level
 * force. XM607 flew the first raid of Operation Black Buck.
 */
const POST = 28.4, RADOME = 3.4;
const GREY = '#626b70', GREEN = '#4f5d45', PALE = '#a4acae', INK = '#1d1e20', RED = '#a02f26', BLUE = '#24365f';
const grey = 0x697277, green = 0x566449, pale = 0xaab1b3, black = 0x26282b, WINDOW = 0x151a1f;
const body = sections([
  { z: 0, w: 0.08, top: 0.0, mid: -0.12, bot: -0.24, kt: 2, kb: 2 },
  { z: 1.0, w: 0.66, top: 0.5, mid: -0.1, bot: -0.76, kt: 2, kb: 2 },
  { z: 2.6, w: 1.16, top: 1.02, mid: -0.04, bot: -1.2, kt: 2, kb: 2 },
  { z: 4.6, w: 1.42, top: 1.36, mid: 0, bot: -1.42, kt: 2, kb: 2 },
  { z: 8.0, w: 1.5, top: 1.48, mid: 0, bot: -1.5, kt: 2, kb: 2 },
  { z: 19.0, w: 1.5, top: 1.44, mid: 0, bot: -1.48, kt: 2, kb: 2 },
  { z: 24.0, w: 1.16, top: 1.24, mid: 0.04, bot: -1.1, kt: 2, kb: 2 },
  { z: POST, w: 0.66, top: 0.86, mid: 0.2, bot: -0.46, kt: 2, kb: 2 },
]);
// Phase 2C wing: 50 degrees at the root, less amidships, more again at the tip.
const W = cranked(
  [[1.2, 7.9], [4.1, 9.0], [8.6, 14.3], [11.8, 17.2], [16.6, 22.9], [16.92, 23.5]],
  [[1.2, 24.2], [4.4, 24.4], [16.6, 26.0], [16.92, 25.8]], 1.1,
);
const Y = 0.1;

export const VULCAN: Airframe = {
  key: 'vulcan', insignia: 'rafB', scale: 0.4, offset: V(0, 1.0, -6.6), body, post: POST, metal: [0, RADOME], girth: 2.6, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, chord: 16.3, y: Y, rise: -0.012, thick: 0.085, camber: 0.004, spars: [0.32, 0.62], taut: true,
    aileron: { x0: 6.4, x1: 15.6, chord: 1.7 }, top: { x: 11.2, f: 0.55, r: 1.25 }, sheet: 2048,
  }],
  cockpit: { z: 4, half: 0.5, width: 0.4 },
  tail: {
    hingeZ: 26, y: 0.4, rudderY: 1.2, post: 28.2, rake: 0.2, thick: 0.34,
    fin: sharp([20.4, 1.0], [22.2, 1.6], [26.6, 7.0], [29.3, 7.0], [29.4, 6.6], [28.2, 1.1], [28.2, 0.5], [20.4, 0.5]),
    rudder: sharp([28.18, 1.2], [29.36, 6.5], [30.4, 6.5], [29.8, 1.2]),
  },
  side: { z: 7.0, y: 0.05, r: 0.62 },
  retract: { x: 4.6, y: -3.6, z: 16.6, r: 0.5, top: -0.4, door: pale, leg: 0.16, third: { y: -3.7, z: 6.6, r: 0.42, top: -1.2 }, more: [{ x: 4.6, y: -3.6, z: 17.8, r: 0.5, top: -0.4 }] },
  muzzles: [V(-1.2, -0.7, 2.4), V(1.2, -0.7, 2.4)],
  paint: {
    seed: 607, tape: [GREY, PALE],
    top: (r) => { camo(r, [GREY, GREEN], 3.6, 0.75, 1); }, under: (r) => r.base({ c: PALE, r: 0.55 }),
    flank: (r) => {
      camo(r, [GREY, GREEN], 3.6, 0.6, 1);
      r.rect(0, -4, 30, -0.75, { c: PALE, r: 0.55 });
      seams(r, [5.4, 8.6, 12, 16, 20, 23.6, 26.4], [-0.75]);
      r.text('XM607', 24.6, 0.1, 0.8, INK);
    },
    metal: (r) => { // black radome under a camouflaged brow
      camo(r, [GREY, GREEN], 3.6, 0.6, 1);
      r.fill((c) => { c.moveTo(-1, 3); c.lineTo(0.7, 3); c.lineTo(1.5, 0.25); c.lineTo(3.6, -0.1); c.lineTo(3.6, -4); c.lineTo(-1, -4); }, { c: '#232528', r: 0.5 });
    },
    vert: (r) => {
      camo(r, [GREEN, GREY], 3.2, 0.5, 2);
      r.rect(25.3, 2.4, 26.1, 3.5, { c: RED }); r.rect(26.1, 2.4, 26.9, 3.5, { c: BLUE });
      r.text('101', 27.5, 5.2, 0.95, '#e6e4da');
      r.rect(20, 6.72, 31, 7.4, { c: INK });
    },
    horiz: (r) => r.base({ c: GREEN }),
  },
  low: {
    hull: [[0, black], [1.0, black], [2.6, black], [3.4, grey], [6.0, green], [9.6, grey], [13.4, green], [17.0, grey], [20.6, green], [24.2, grey]], belly: pale,
    wing: [grey, green], under: pale, tailplane: green, fin: green, rudder: [grey],
  },
  fit: (b) => {
    // Cockpit blister, with the two pilots' small windows; the other three crew saw nothing at all.
    b.fairing([
      { z: 2.9, w: 0.3, top: 1.12, mid: 0.9, bot: 0.7, kt: 2.2, kb: 2 }, { z: 3.9, w: 0.8, top: 1.95, mid: 1.0, bot: 0.8, kt: 2.2, kb: 2 },
      { z: 5.0, w: 0.84, top: 2.1, mid: 1.0, bot: 0.8, kt: 2.1, kb: 2 }, { z: 6.6, w: 0.66, top: 1.86, mid: 1.05, bot: 0.8, kt: 2, kb: 2 }, { z: 9.0, w: 0.12, top: 1.5, mid: 1.3, bot: 1.1, kt: 2, kb: 2 },
    ], grey);
    const hood = sections([
      { z: 2.9, w: 0.3, top: 1.12, mid: 0.9, bot: 0.7, kt: 2.2, kb: 2 }, { z: 3.9, w: 0.8, top: 1.95, mid: 1.0, bot: 0.8, kt: 2.2, kb: 2 }, { z: 5.0, w: 0.84, top: 2.1, mid: 1.0, bot: 0.8, kt: 2.1, kb: 2 }, { z: 6.6, w: 0.66, top: 1.86, mid: 1.05, bot: 0.8, kt: 2, kb: 2 },
    ]);
    b.facets([...pane(hood, 3.4, 4.0, 0.04, 0.5), ...pane(hood, 3.5, 4.15, 0.58, 1.1), ...pane(hood, 4.45, 4.95, 0.95, 1.3)], WINDOW);
    b.rod(0.09, 2.6, 'alu', 'z', 0, 0.12, -1.1, 0.06); // refuelling probe
    b.blob(0.13, 0.13, 0.22, 'alu', 0, 0.12, -2.4);
    b.fairing([ // countermeasures in the tail cone
      { z: 26.6, w: 0.6, top: 0.95, mid: 0.2, bot: -0.55, kt: 2.4, kb: 2.4 }, { z: 28.4, w: 0.66, top: 0.94, mid: 0.24, bot: -0.46, kt: 2.6, kb: 2.6 }, { z: 29.9, w: 0.5, top: 0.72, mid: 0.24, bot: -0.26, kt: 2.4, kb: 2.4 }, { z: 30.4, w: 0.12, top: 0.36, mid: 0.24, bot: 0.12, kt: 2, kb: 2 },
    ], green);
    b.blob(0.5, 0.42, 1.0, black, 0, 7.0, 27.6);
    for (const s of [-1, 1] as const) {
      b.on(s);
      // Letterbox intake in the wing root, split down the middle.
      b.fairing([
        { z: 7.9, w: 1.42, top: Y + 0.52, mid: Y - 0.04, bot: Y - 0.66, kt: 7, kb: 7 }, { z: 8.6, w: 1.5, top: Y + 0.62, mid: Y - 0.04, bot: Y - 0.76, kt: 7, kb: 7 },
        { z: 12.0, w: 1.6, top: Y + 0.62, mid: Y, bot: Y - 0.76, kt: 5, kb: 6 }, { z: 18.0, w: 1.6, top: Y + 0.5, mid: Y, bot: Y - 0.68, kt: 4, kb: 5 }, { z: 24.6, w: 1.5, top: Y + 0.36, mid: Y - 0.02, bot: Y - 0.42, kt: 4, kb: 4 },
      ], grey, s * 2.86);
      b.box(2.55, 0.96, 0.05, 'inside', s * 2.86, Y - 0.06, 7.87);
      b.box(0.1, 1.05, 0.5, pale, s * 2.86, Y - 0.06, 8.05);
      for (const x of [2.1, 3.62]) {
        b.rod(0.44, 1.5, 0x6d6a66, 'z', s * x, Y - 0.04, 25.0, 0.5);
        b.rod(0.39, 0.04, 'inside', 'z', s * x, Y - 0.04, 25.75);
        b.flame(s * x, Y - 0.04, 25.8, 3.6, 0.28);
      }
      b.on(0);
      for (const x of [2.1, 3.62]) b.glow(s * x, Y - 0.04, 25.79, 0.31);
    }
  },
};
