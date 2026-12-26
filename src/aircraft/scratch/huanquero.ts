import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, radialPod, seams, sharp, tipLight } from './parts';

/**
 * FMA I.A. 35 Huanquero (1953): 19.6 m span, 13.98 m long. Kurt Tank's team again, with a
 * plain honest twin that did every job. This is the early Ea-004, after a photograph the
 * player supplied: a cockpit right in the glass nose, a straight white roof, a belly that
 * steps up behind the wing, black engines and small square fins.
 */
const POST = 12.9, ENG = 2.75, Y = -0.45, RISE = 0.075, TIP = 9.8, FIN = 2.55, podY = Y + ENG * RISE + 0.1, podZ = 2.2;
const BARE = { c: '#c3cacd', r: 0.28, m: 0.55 }, WHITE = '#f1f2ee', INK = '#23272b';
const bare = 0xc3cacd, dull = 0xacb5b9, white = 0xf1f2ee, black = 0x25282b, WINDOW = 0x4a626e, DARK = 0x22303a;
const body = sections([
  oval(0, 0.24, 0.12, -0.22, -0.05), oval(0.3, 0.46, 0.36, -0.56, -0.1), oval(0.7, 0.62, 0.66, -0.8, -0.06, 2.2, 2.4), oval(1.0, 0.68, 0.88, -0.86, -0.02, 2.3, 2.6), oval(1.45, 0.74, 1.14, -0.92, 0.02, 2.6, 2.9), oval(2.4, 0.78, 1.17, -0.95, 0.04, 2.8, 3), oval(5.0, 0.78, 1.14, -0.95, 0.04, 2.8, 3), oval(7.8, 0.74, 1.08, -0.9, 0.06, 2.7, 3), oval(9.0, 0.6, 1.04, -0.3, 0.3, 2.6, 2.6), oval(11.2, 0.38, 0.99, 0.02, 0.5, 2.4, 2.4), oval(12.4, 0.26, 0.96, 0.18, 0.58), oval(POST, 0.1, 0.9, 0.4, 0.66),
]);
const W = cranked([[0, 3.85], [ENG, 3.95], [9.3, 4.75], [TIP, 5.2]], [[0, 6.75], [ENG, 6.65], [9.3, 6.1], [TIP, 5.95]], 0.6);

export const HUANQUERO: Airframe = {
  key: 'huanquero', insignia: 'argentina', scale: 0.72, offset: V(0, 1.2, -4.6), body, post: POST, metal: [0, 1.0], girth: 1.95, flex: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.26, 0.7], taut: true, cuts: [...W.cuts, 5.6], aileron: { x0: 6.0, x1: 9.1, chord: 0.42 }, top: { x: 7.3, f: 0.47, r: 0.58 }, under: { x: 7.3, f: 0.47, r: 0.58 }, sheet: 2048 }],
  cockpit: { z: 2.3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 13.1, y: 0.92, rudderY: 0.92, post: 13.15, twin: FIN, thick: 0.11,
    stab: sharp([0.03, 11.9], [FIN, 12.2], [FIN, 13.08], [0.03, 12.95]),
    elev: sharp([0.12, 13.0], [FIN - 0.12, 13.12], [FIN - 0.12, 13.5], [0.12, 13.4]),
    fin: [[12.45, 0.12, 1], [12.4, 1.75], [12.5, 1.9], [13.13, 1.98, 1], [13.13, 0.02, 1]],
    rudder: [[13.17, 0.02, 1], [13.17, 1.98, 1], [13.72, 1.92], [13.86, 1.78], [13.9, 0.22], [13.76, 0.06]],
  },
  side: { z: 9.9, y: 0.42, r: 0.24 },
  retract: { x: ENG, y: -1.75, z: 5.3, r: 0.4, top: -0.5, door: black, leg: 0.09, third: { y: -1.78, z: 1.8, r: 0.32, top: -0.6 } },
  muzzles: [V(-0.36, -0.5, 0.3), V(0.36, -0.5, 0.3)],
  prop: { radius: 1.45, z: podZ - 0.26, x: ENG, y: podY, blades: 3, tip: 0xd8dcdd },
  paint: {
    seed: 316, tape: ['#c3cacd', '#b7bfc3'],
    top: (r) => { r.base(BARE); seams(r, [1.6, 4.4, 6.6], []); }, under: (r) => r.base(BARE),
    flank: (r) => {
      r.base(BARE); panels(r, [3.6, 5.4, 7.2, 9.0, 10.6], [-0.2, 0.3]);
      r.fill((c) => { c.moveTo(3.6, 3); c.lineTo(3.6, 0.84); c.lineTo(7.8, 0.8); c.lineTo(12.35, 0.3); c.lineTo(12.35, 3); }, { c: WHITE, r: 0.4, m: 0 }); r.fill((c) => { c.moveTo(0.9, 3); c.lineTo(0.9, 0.12); c.lineTo(2.85, 0.3); c.lineTo(3.7, 0.84); c.lineTo(3.7, 3); }, { c: WHITE, r: 0.4, m: 0 });
      r.rect(12.35, -2, 14, 3, { c: '#25282b' }); r.text('Ea-004', 11.25, 0.06, 0.32, INK); r.text('Ea-004', 1.95, 0.32, 0.2, INK);
    },
    metal: (r) => { r.base({ c: '#4a626e', r: 0.12, m: 0.2 }); for (const v of [-0.7, -0.25, 0.25, 0.65]) r.line((c) => { c.moveTo(0, v * 0.4); c.lineTo(1.0, v); }, 0.045, { c: '#aeb6ba' }); r.rect(0.4, -3, 0.45, 3, { c: '#aeb6ba' }); r.rect(0.94, -3, 2, 3, { c: '#aeb6ba' }); },
    vert: (r) => {
      r.base(BARE); r.rect(13.17, 1.28, 15, 3, { c: '#74acd6' }); r.rect(13.17, 0.7, 15, 1.28, { c: '#f0ede2' }); r.rect(13.17, -1, 15, 0.7, { c: '#74acd6' });
      r.fill((c) => { for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16, q = i % 2 ? 0.09 : 0.17; c.lineTo(13.52 + q * Math.cos(a), 0.99 + q * Math.sin(a)); } }, { c: '#d9a52a' });
      r.text('IA-35', 12.78, 1.55, 0.18, INK);
    },
    horiz: (r) => r.base(BARE),
  },
  low: { hull: [[0, WINDOW], [1.0, white], [1.45, bare], [5.0, dull], [7.8, bare], [11.2, dull], [12.4, black]], wing: [bare, dull], under: dull, tailplane: bare, fin: bare, rudder: [0x74acd6, 0xf0ede2, 0x74acd6] },
  fit: (b) => {
    b.facets([...pane(body, 1.02, 1.42, 0.05, 0.42), ...pane(body, 1.02, 1.42, 0.47, 0.95), ...pane(body, 1.55, 2.0, 0.62, 1.0), ...pane(body, 2.06, 2.75, 0.62, 1.0), ...pane(body, 4.1, 4.95, 0.96, 1.3), ...pane(body, 6.0, 6.85, 0.96, 1.3)], DARK);
    for (const p of b.props) b.turned([[0.02, -0.34], [0.1, -0.3], [0.16, -0.14], [0.17, 0.1]], white, 0, p);
    b.strut(V(0, 1.1, 1.5), V(0, 1.42, 1.0), 0.015, 'gun'); // the pitot tube over the windscreen
    for (const s of [-1, 1] as const) {
      b.rod(0.03, 0.7, 'gun', 'z', s * 0.42, -0.5, 0.5);
      b.on(s);
      radialPod(b, s * ENG, podY, podZ, 0.88, black);
      b.fairing([oval(podZ + 1.0, 0.34, podY - 0.3, podY - 0.74), oval(podZ + 2.3, 0.46, podY, podY - 0.8), oval(podZ + 3.9, 0.34, podY, podY - 0.6), oval(podZ + 5.4, 0.05, podY, podY - 0.1)], black, s * ENG);
      for (const q of [-1, 1]) { b.box(0.06, 0.34, 0.3, 0x4a3c32, s * ENG + q * 0.63, podY, podZ + 1.15); b.flame(s * ENG + q * 0.65, podY, podZ + 1.36, 0.5, 0.06); }
      b.on(0); tipLight(b, s, 9.6, 0.25, 1.4);
    }
  },
};
