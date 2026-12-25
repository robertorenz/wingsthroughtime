import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Gotha G.IV (1917): 23.7 m span, 12.2 m long. The bomber that came to London
 * in daylight: a plywood hull with a gunner at each end, and two Mercedes
 * engines between the wings, pushing from behind.
 */
const POST = 11.3, ENG = 2.25, HUB = 0.42, HIGH = 1.62, LOW = -0.66, LE = 3.1;
const PALE = '#b4bec0', UNDER = '#c9d0ce', INK = '#1b1a1c';
const pale = 0xbac4c6, shade = 0xa9b4b7, under = 0xcdd4d2, ply = 0xa8adA6;
const body = sections([
  { z: 0, w: 0.34, top: 0.36, mid: 0, bot: -0.42, kt: 2.6, kb: 2.8 },
  { z: 0.5, w: 0.58, top: 0.56, mid: 0, bot: -0.6, kt: 3, kb: 4 },
  { z: 1.6, w: 0.63, top: 0.62, mid: 0, bot: -0.68, kt: 3.2, kb: 7 },
  { z: 3.4, w: 0.64, top: 0.66, mid: 0, bot: -0.7, kt: 3.2, kb: 8 },
  { z: 6.4, w: 0.58, top: 0.66, mid: 0.02, bot: -0.62, kt: 3.2, kb: 8 },
  { z: 8.8, w: 0.36, top: 0.58, mid: 0.12, bot: -0.3, kt: 3, kb: 7 },
  { z: POST, w: 0.05, top: 0.46, mid: 0.25, bot: 0.08, kt: 3, kb: 6 },
]);
const wing = (last: number, tip: number) => {
  const w = straight(2.3, last, tip, 0.2, 0.2);
  return {
    ...w, lead: (x: number) => w.lead(x) + x * 0.07, trail: (x: number) => w.trail(x) + x * 0.07,
    ribs: ribsAt(0, last, 0.48), thick: 0.06, camber: 0.04, spars: [0.12, 0.64], sheet: 2048,
  };
};
const POSTS = [ENG, 5.6, 9.0];

export const GOTHA: Airframe = {
  key: 'gotha', insignia: 'cross', scale: 0.64, offset: V(0, 0.95, -3.3), body, post: POST, metal: [0, 0.5], girth: 1.25,
  crew: [{ z: 0.98, half: 0.38, width: 0.32 }, { z: 6.7, half: 0.42, width: 0.32 }],
  wings: [
    { ...wing(11.4, 11.85), y: HIGH, le: LE, rise: 0.02, aileron: { x0: 7.4, x1: 11.3, chord: 0.55 }, top: { x: 9.9, f: 0.48, r: 0.85 } },
    { ...wing(10.4, 10.9), y: LOW, le: LE, rise: 0.035, aileron: { x0: 7.4, x1: 10.3, chord: 0.45 }, under: { x: 9.2, f: 0.48, r: 0.8 } },
  ],
  cockpit: { z: 2.75, half: 0.42, width: 0.36 },
  tail: {
    hingeZ: 10.75, y: 0.34, rudderY: 0.3, thick: 0.09,
    stab: [[0.03, 9.1, 1], [1.3, 9.45], [2.05, 10.1], [2.15, 10.73, 1], [0.03, 10.73, 1]],
    elev: [[0.08, 10.77, 1], [2.15, 10.77, 1], [2.2, 11.3], [1.9, 11.65], [0.9, 11.6], [0.2, 11.3, 1]],
    fin: [[9.2, 0.5, 1], [10.3, 1.35], [POST - 0.02, 1.7, 1], [POST - 0.02, 0.2, 1]],
    rudder: [[POST + 0.02, -0.1, 1], [POST + 0.02, 1.75, 1], [POST + 0.45, 1.75], [POST + 0.8, 1.35], [POST + 0.88, 0.6], [POST + 0.7, 0.05], [POST + 0.35, -0.14]],
  },
  side: { z: 8.05, y: 0.14, r: 0.38 },
  rudderMark: { z: POST + 0.38, y: 0.92, r: 0.34 },
  muzzles: [V(0, 0.98, -0.3), V(0, 1.02, 8.0)],
  prop: { radius: 1.55, z: LE + 2.95, x: ENG, y: HUB },
  paint: {
    seed: 1917, tape: ['#c8d0d0', '#d8dedb'],
    top: (r) => r.base({ c: PALE, r: 0.7 }), under: (r) => r.base({ c: UNDER, r: 0.72 }),
    flank: (r) => {
      r.base({ c: PALE, r: 0.6 });
      for (const z of [1.5, 2.2, 3.4, 4.6, 5.8, 7.3, 8.7, 9.7]) { r.line((c) => { c.moveTo(z, -1); c.lineTo(z, 1); }, 0.02, { c: 'rgba(30,34,34,0.45)', h: 0.4 }); r.screws(z + 0.05, -1, z + 0.05, 1, 0.12, 'rgba(20,20,18,0.35)'); }
      r.text('G.IV 604/16', 9.12, -0.02, 0.2, INK);
      r.fill((c) => { c.moveTo(4.7, -0.1); c.bezierCurveTo(5.1, 0.35, 5.4, -0.35, 5.8, 0.1); c.lineTo(5.85, -0.06); c.bezierCurveTo(5.4, -0.55, 5.1, 0.12, 4.7, -0.28); }, { c: INK }); // the crew's serpent
    },
    metal: (r) => { r.base({ c: PALE, r: 0.6 }); r.screws(0.46, -1, 0.46, 1, 0.1); },
    vert: (r) => r.base({ c: UNDER, r: 0.7 }), horiz: (r) => r.base({ c: PALE, r: 0.7 }),
  },
  low: {
    hull: [[0, shade], [0.5, pale], [1.6, shade], [3.4, pale], [5.0, shade], [6.4, pale], [8.8, shade]], belly: under,
    wing: [pale, shade], under, tailplane: pale, fin: under, rudder: [under],
  },
  fit: (b) => {
    const gun = (z: number, aft: number) => {
      b.rod(0.36, 0.05, 'ash', 'y', 0, 0.7, z);
      b.strut(V(0, 0.72, z + aft * 0.3), V(0, 1.0, z + aft * 0.34), 0.02, 'steel');
      b.strut(V(0, 0.98, z + aft * 0.15), V(0, 1.02, z + aft * 1.25), 0.036, 'gun');
    };
    b.blob(0.34, 0.39, 0.16, pale, 0, -0.03, 0.02);
    gun(0.98, -1); gun(6.7, 1);
    b.box(0.6, 0.02, 2.1, 'inside', 0, -0.55, 8.0, -0.12); // the tunnel under the tail that the rear gunner fires through
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      // ---- engine: radiator in front, crankcase showing on top, pusher shaft behind
      b.fairing([
        { z: LE - 0.05, w: 0.34, top: HUB + 0.4, mid: HUB, bot: HUB - 0.38, kt: 5, kb: 4 }, { z: LE + 0.5, w: 0.42, top: HUB + 0.4, mid: HUB, bot: HUB - 0.42, kt: 3.4, kb: 3 },
        { z: LE + 1.7, w: 0.4, top: HUB + 0.36, mid: HUB, bot: HUB - 0.4, kt: 3, kb: 2.6 }, { z: LE + 2.7, w: 0.14, top: HUB + 0.15, mid: HUB, bot: HUB - 0.16, kt: 2, kb: 2 },
      ], pale, x);
      b.box(0.62, 0.72, 0.05, 0x6d7374, x, HUB, LE - 0.08);
      for (let i = 0; i < 6; i++) b.box(0.6, 0.03, 0.02, 'inside', x, HUB - 0.27 + i * 0.11, LE - 0.11);
      for (let i = 0; i < 6; i++) b.rod(0.085, 0.36, 'cylinder', 'y', x, HUB + 0.5, LE + 0.55 + i * 0.22);
      b.rod(0.06, 1.5, 0x5b4636, 'z', x + s * 0.2, HUB + 0.55, LE + 1.15);
      b.strut(V(x + s * 0.2, HUB + 0.55, LE + 1.85), V(x + s * 0.3, HUB + 0.95, LE + 2.1), 0.06, 0x5b4636);
      b.rod(0.05, 0.4, 'steel', 'z', x, HUB, LE + 2.8);
      // ---- struts and rigging, three bays a side
      const lo = (q: number, f: number) => b.at(1, s, q, f, true), hi = (q: number, f: number) => b.at(0, s, q, f, false);
      for (const f of [0.12, 0.64]) {
        b.strut(V(s * 0.52, 0.55, LE + 2.3 * f), hi(0.7, f), 0.034, 'spruce', 2);
        for (const dx of [-0.42, 0.42]) { b.strut(lo(ENG + dx * 1.3, f), V(x + s * dx, HUB - 0.2, LE + 0.12 + 2.3 * f), 0.036, 'spruce', 2); b.strut(V(x + s * dx, HUB + 0.2, LE + 0.12 + 2.3 * f), hi(ENG + dx * 0.6, f), 0.036, 'spruce', 2); }
        for (const q of POSTS.slice(1)) b.strut(lo(q, f), hi(q, f), 0.036, 'spruce', 2.2);
        POSTS.forEach((q, i) => {
          const on = POSTS[i + 1];
          if (!on) return;
          b.wire(lo(q, f), hi(on, f));
          b.wire(hi(q, f), lo(on, f));
        });
        b.wire(lo(9.0, f), hi(11.2, f));
      }
      for (const q of POSTS.slice(1)) { b.wire(lo(q, 0.12), hi(q, 0.64)); b.wire(lo(q, 0.64), hi(q, 0.12)); }
      // ---- a pair of wheels under each engine
      for (const dx of [-0.42, 0.42]) {
        b.wheel(x + dx, -1.75, LE + 1.05, 0.46, shade);
        b.strut(V(x + dx * 0.55, -1.75, LE + 1.05), lo(ENG + dx, 0.12).setY(LOW), 0.034, 'spruce', 2);
        b.strut(V(x + dx * 0.55, -1.75, LE + 1.05), lo(ENG + dx, 0.64).setY(LOW), 0.034, 'spruce', 2);
      }
      b.rod(0.035, 0.95, 'steel', 'x', x, -1.75, LE + 1.05);
      b.strut(V(s * 0.2, 0.05, 9.9), V(s * 1.5, 0.3, 10.3), 0.026, 'steel', 1.8);
      b.wire(V(s * 1.6, 0.36, 10.5), V(0, 1.5, POST - 0.15));
    }
    b.strut(V(0, 0.05, 10.4), V(0, -0.55, 10.9), 0.045, 'ash', 1.5);
    b.box(0.9, 0.05, 0.5, ply, 0, 0.69, 3.6);
    for (let i = 0; i < 3; i++) b.blob(0.13, 0.13, 0.62, 0x3a4046, (i - 1) * 0.34, -0.9, 3.9); // bombs in a row under the hull
  },
};
