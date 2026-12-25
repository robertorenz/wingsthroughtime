import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, cranked, oval, pane, seams, sharp } from './parts';

/**
 * Northrop Tacit Blue (1982): 14.7 m span, 17 m long. "The whale": a smooth
 * box with a hard edge all round it, two plank wings and a butterfly tail.
 * It flew in secret for three years, and taught Northrop how to hide a B-2.
 */
const POST = 15.6;
const SKIN = { c: '#d5dadb', r: 0.55 }, skin = 0xd5dadb, shade = 0xc3c9cb, belly = 0xb1b8bb, WINDOW = 0x222c33;
const body = sections([
  oval(0, 0.95, -0.12, -0.26, -0.2, 2.4), oval(0.7, 1.25, 0.42, -0.62, -0.2, 2.6), oval(2.0, 1.4, 1.02, -0.85, -0.22, 2.8), oval(3.6, 1.48, 1.32, -0.95, -0.24, 3), oval(7, 1.52, 1.4, -0.98, -0.24, 3), oval(11, 1.5, 1.26, -0.9, -0.2, 2.8), oval(14, 1.3, 0.66, -0.5, -0.05, 2.6), oval(POST, 1.0, 0.16, -0.06, 0.05, 2.4),
]);
const W = cranked([[1.2, 7.5], [7.15, 8.7], [7.35, 8.95]], [[1.2, 10.9], [7.15, 10.4], [7.35, 10.3]], 0.6);

export const TACITBLUE: Airframe = {
  key: 'tacitblue', insignia: 'starGrey', scale: 0.8, offset: V(0, 1.5, -6.9), body, post: POST, metal: [0, 0.7], girth: 2.6, flex: true, modern: true, sealed: true,
  wings: [{ ...W, y: -0.15, rise: 0.01, thick: 0.12, camber: 0.006, spars: [0.24, 0.72], taut: true, aileron: { x0: 3.9, x1: 7.0, chord: 0.5 }, sheet: 1024 }],
  cockpit: { z: 2, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 15.4, y: 0.2, rudderY: 0.15, post: 15.3, twin: 0.75, cant: 0.86, rake: 0.2, thick: 0.13,
    fin: sharp([13.3, 0.15], [15.2, 3.0], [15.85, 3.0], [15.26, 0.15]), rudder: sharp([15.36, 0.2], [15.95, 3.0], [16.6, 3.0], [16.6, 0.2]),
  },
  retract: { x: 1.15, y: -2.05, z: 9.2, r: 0.34, top: -0.7, door: skin, leg: 0.08, third: { y: -2.05, z: 2.6, r: 0.28, top: -0.7 } },
  muzzles: [V(-0.9, -0.2, 0.1), V(0.9, -0.2, 0.1)],
  paint: {
    seed: 82, tape: ['#d5dadb', '#d5dadb'], top: (r) => { r.base(SKIN); seams(r, [3.8], []); }, under: coat('#b1b8bb', 0.6),
    flank: (r) => { r.base(SKIN); r.rect(-1, -4, 17, -0.02, { c: '#b9c0c2', r: 0.58 }); seams(r, [2.8, 5.2, 8.2, 11.4, 13.6], []); r.line((c) => c.rect(5.6, 0.15, 3.4, 0.75), 0.05, { c: 'rgba(40,46,52,0.5)' }); },
    metal: (r) => { r.base(SKIN); r.rect(-1, -4, 1, -0.02, { c: '#b9c0c2', r: 0.58 }); }, vert: (r) => r.base(SKIN), horiz: (r) => r.base(SKIN),
  },
  low: { hull: [[0, shade], [0.7, skin], [2, shade], [3.6, skin], [7, shade], [11, skin], [14, shade]], belly, wing: [skin, shade], under: belly, tailplane: skin, fin: skin, rudder: [shade] },
  fit: (b) => {
    b.facets([...pane(body, 1.05, 1.95, 0.04, 0.44), ...pane(body, 1.1, 2.0, 0.5, 0.86), ...pane(body, 1.5, 2.5, 0.94, 1.18)], WINDOW);
    // ---- one flush intake on the roof for both engines
    b.facets([[V(0, 1.45, 5.9), V(0.75, 1.4, 6.2), V(0.7, 1.44, 7.5), V(0, 1.5, 7.7)]], 0x262c30);
    b.facets([[V(0, 1.52, 7.7), V(0.8, 1.45, 7.5), V(0.95, 1.33, 8.6), V(0, 1.4, 9.4)]], skin);
    // ---- the sharp edge that runs right round it
    b.fairing([oval(-0.42, 0.3, -0.18, -0.2), oval(-0.24, 1.25, -0.17, -0.21), ...[0.7, 2, 3.6, 7, 11, 14, POST].map((z) => { const s = body(z); return oval(z, s.w + 0.26, s.mid + 0.03, s.mid - 0.03, s.mid); })], shade);
    b.box(1.6, 0.12, 0.05, 'inside', 0, 0.08, POST + 0.01);
    for (const s of [-1, 1]) b.flame(s * 0.4, 0.06, POST, 1.0, 0.09);
    b.strut(V(0, -0.2, -0.4), V(0, -0.2, -1.6), 0.018, 'steel');
  },
};
