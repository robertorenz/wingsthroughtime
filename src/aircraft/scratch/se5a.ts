import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Royal Aircraft Factory S.E.5a (1917): 8.11 m span, 6.38 m long. Square in
 * every line: a car radiator on the nose, long exhausts, a Vickers beside the
 * windscreen and a Lewis on a rail over the top wing.
 */
const POST = 5.7, STRUT = 2.75;
const PC10 = '#5b5637', LINEN = '#d6c9a2', GREY = '#6d7475', WHITE = '#e9e4d6';
const olive = 0x625c3b, shade = 0x56512f, linen = 0xd6c9a2, grey = 0x747b7c;
const body = sections([
  { z: 0.16, w: 0.35, top: 0.44, mid: 0, bot: -0.46, kt: 7, kb: 7 },
  { z: 1.2, w: 0.39, top: 0.5, mid: 0.02, bot: -0.5, kt: 4.5, kb: 8 },
  { z: 2.0, w: 0.39, top: 0.58, mid: 0.05, bot: -0.47, kt: 3, kb: 9 },
  { z: 2.9, w: 0.35, top: 0.55, mid: 0.06, bot: -0.4, kt: 2.6, kb: 9 },
  { z: 4.0, w: 0.23, top: 0.37, mid: 0.08, bot: -0.24, kt: 2.6, kb: 9 },
  { z: POST, w: 0.03, top: 0.2, mid: 0.08, bot: -0.02, kt: 3, kb: 7 },
]);
const plan = straight(1.52, 3.86, 4.06, 0.16, 0.22);

export const SE5A: Airframe = {
  key: 'se5a', insignia: 'rfc', scale: 1.1, offset: V(0, 1.2, -2.5), body, post: POST, metal: [0.16, 1.3],
  wings: [
    { ...plan, y: 0.98, le: 0.72, ribs: ribsAt(0, 3.86, 0.3), rise: 0.075, thick: 0.06, camber: 0.045, spars: [0.13, 0.66],
      trail: (x) => plan.trail(x) - 0.26 * Math.sqrt(Math.max(0, 1 - (x / 0.5) ** 2)), cuts: [0.25, 0.5],
      aileron: { x0: 2.2, x1: 3.8, chord: 0.36 }, top: { x: 3.15, f: 0.48, r: 0.56 }, sheet: 2048 },
    { ...plan, y: -0.46, le: 1.16, ribs: ribsAt(0, 3.86, 0.3), rise: 0.075, thick: 0.06, camber: 0.045, spars: [0.13, 0.66],
      aileron: { x0: 2.2, x1: 3.8, chord: 0.36 }, under: { x: 3.15, f: 0.48, r: 0.52 }, sheet: 2048 },
  ],
  cockpit: { z: 2.45, half: 0.34, width: 0.27 },
  tail: {
    hingeZ: 5.2, y: 0.16, rudderY: 0.16,
    stab: [[0.03, 4.45, 1], [0.9, 4.52], [1.55, 4.85], [1.68, 5.188, 1], [0.03, 5.188, 1]],
    elev: [[0.06, 5.212, 1], [1.68, 5.212, 1], [1.62, 5.6], [1.3, 5.82], [0.6, 5.84], [0.14, 5.62, 1]],
    fin: [[4.7, 0.24, 1], [5.05, 0.75], [5.4, 0.98], [POST - 0.012, 1.04, 1], [POST - 0.012, 0.1, 1]],
    keel: [[4.95, -0.1, 1], [5.25, -0.34], [POST - 0.012, -0.38, 1], [POST - 0.012, -0.02, 1]],
    rudder: [[POST + 0.012, -0.38, 1], [POST + 0.012, 1.05, 1], [POST + 0.3, 1.0], [POST + 0.55, 0.72], [POST + 0.6, 0.25], [POST + 0.5, -0.2], [POST + 0.25, -0.4]],
  },
  gear: { y: -1.3, z: 0.95, track: 0.77, r: 0.35, legs: [V(0.33, -0.45, 0.62), V(0.36, -0.46, 1.55)], leg: 'spruce', cover: olive },
  side: { z: 3.75, y: 0.07, r: 0.23 },
  muzzles: [V(-0.24, 0.6, 0.62), V(0, 1.42, 0.35)],
  prop: { radius: 1.18, z: -0.06 },
  paint: {
    seed: 56, tape: ['#736d4b', '#e3d8b6'],
    top: (r) => r.base({ c: PC10, r: 0.7 }), under: (r) => r.base({ c: LINEN, r: 0.74 }),
    flank: (r) => {
      r.base({ c: PC10, r: 0.7 });
      belly(r, body, LINEN);
      for (const z of [2.0, 2.95, 3.4, 4.2, 4.7]) r.rect(z - 0.01, -0.8, z + 0.01, 0.8, { c: '#8a8460', a: 0.3, h: 0.58 });
      r.text('B', 3.3, -0.1, 0.42, WHITE);
      r.rect(4.24, -1, 4.36, 1, { c: WHITE }); // No. 56 Squadron's bar
      r.text('B4863', 4.78, 0.02, 0.1, WHITE);
    },
    metal: (r) => {
      r.base({ c: GREY, r: 0.5, m: 0.2 }); r.rect(0.3, -2, 3, 2, { c: PC10, r: 0.6 }); belly(r, body, GREY);
      for (const u of [0.32, 0.8, 1.26]) { r.seam((c) => { c.moveTo(u, -1.1); c.lineTo(u, 1.1); }); r.screws(u + 0.03, -1, u + 0.03, 1, 0.07); }
      for (let i = 0; i < 7; i++) r.rect(0.42 + i * 0.05, -0.34, 0.445 + i * 0.05, -0.16, { c: '#26282a', h: 0.3, r: 0.8 });
    },
    vert: (r) => { r.base({ c: PC10, r: 0.7 }); ['#243a6b', WHITE, '#a8301f'].forEach((c, i) => r.rect(POST + 0.2 * i, -0.6, POST + 0.2 * (i + 1) + 0.05, 1.2, { c })); },
    horiz: (r) => r.base({ c: PC10, r: 0.7 }),
  },
  low: {
    hull: [[0.16, grey], [0.35, olive], [1.2, shade], [2.0, olive], [2.9, shade], [4.0, olive], [4.24, 0xe9e4d6], [4.36, shade]], belly: linen,
    wing: [olive, shade], under: linen, tailplane: olive, fin: olive, rudder: [0x243a6b, 0xe9e4d6, 0xa8301f],
  },
  fit: (b) => {
    // ---- square radiator with its shutters
    b.box(0.68, 0.86, 0.1, grey, 0, -0.01, 0.12);
    b.box(0.58, 0.74, 0.02, 'inside', 0, -0.01, 0.066);
    for (let i = 0; i < 9; i++) b.box(0.58, 0.028, 0.02, 0x5d6466, 0, -0.33 + i * 0.08, 0.055, 0.5);
    b.box(0.05, 0.76, 0.03, grey, 0, -0.01, 0.052);
    b.rod(0.06, 0.24, 'steel', 'z', 0, 0, 0);
    b.rod(0.05, 0.07, 'brass', 'y', 0, 0.46, 0.14);
    // ---- cylinder banks and the exhausts running back past the cockpit
    for (const s of [-1, 1] as const) {
      b.blob(0.11, 0.11, 0.46, olive, s * 0.27, 0.42, 0.72);
      b.rod(0.045, 2.35, 0x5b4636, 'z', s * 0.45, 0.2, 1.75);
      for (let i = 0; i < 4; i++) b.strut(V(s * 0.34, 0.3, 0.45 + i * 0.18), V(s * 0.45, 0.2, 0.6 + i * 0.18), 0.026, 0x5b4636);
      b.flame(s * 0.45, 0.2, 2.98, 0.34, 0.045);
      for (const f of [0.13, 0.66]) {
        const up = b.at(0, s, STRUT, f, false), low = b.at(1, s, STRUT, f, true), cab = b.at(0, s, 0.5, f, false);
        b.strut(low, up, 0.021, 'spruce', 2.3);
        b.strut(V(s * 0.33, 0.45, f < 0.5 ? 0.95 : 1.7), cab, 0.018, 'spruce', 2.2);
        b.wire(V(s * 0.38, -0.4, 1.16 + 1.52 * f), up);
        b.wire(cab, low);
      }
      b.wire(b.at(0, s, STRUT, 0.13, false), b.at(1, s, STRUT, 0.66, true));
      b.wire(b.at(0, s, STRUT, 0.66, false), b.at(1, s, STRUT, 0.13, true));
      b.wire(V(s * 1.1, 0.18, 5.1), V(0, 0.95, POST - 0.1));
      b.strut(V(s * 1.0, 0.13, 4.95), V(s * 0.05, -0.12, 5.1), 0.012, 'steel', 1.6);
    }
    // ---- Vickers let into the port side of the decking
    b.rod(0.045, 0.62, 'gun', 'z', -0.24, 0.6, 1.0);
    b.box(0.09, 0.14, 0.5, 'gun', -0.24, 0.58, 1.55);
    // ---- Lewis on its Foster rail
    b.rod(0.045, 0.75, 'gun', 'z', 0, 1.42, 0.82);
    b.rod(0.018, 0.3, 'gun', 'z', 0, 1.42, 0.38);
    b.box(0.08, 0.1, 0.42, 'gun', 0, 1.41, 1.38);
    b.rod(0.15, 0.06, 'gun', 'y', 0, 1.5, 1.35);
    b.strut(V(0, 1.06, 0.85), V(0, 1.38, 0.85), 0.018, 'steel');
    b.strut(V(0, 1.36, 1.5), V(0, 1.12, 2.0), 0.014, 'steel');
    b.strut(V(0, 1.12, 2.0), V(0, 0.82, 2.12), 0.014, 'steel');
    b.fairing([ // headrest
      { z: 2.82, w: 0.12, top: 0.76, mid: 0.58, bot: 0.45, kt: 2, kb: 2 }, { z: 3.02, w: 0.12, top: 0.72, mid: 0.52, bot: 0.4, kt: 2, kb: 2 }, { z: 3.8, w: 0.03, top: 0.4, mid: 0.34, bot: 0.28, kt: 2, kb: 2 },
    ], olive);
    b.box(1.35, 0.05, 0.14, 'spruce', 0, -1.3, 0.95);
    b.strut(V(0, -0.1, 5.3), V(0, -0.52, 5.62), 0.022, 'ash', 1.4);
  },
};
