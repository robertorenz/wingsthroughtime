import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, tapered } from './parts';
import { hoop, plane } from './frames';

/**
 * Coandă-1910: 10.3 m span, 12.5 m long. The one aircraft at the Paris show
 * with no propeller: a car engine drove a fan inside its nose. A long polished
 * body, wings with no wires, and a tail like an X.
 */
const POST = 11.7, HIGH = 1.32, LOW = -0.42;
const RED = '#8c3f26', red = 0x8c3f26, deep = 0x74321d, CLOTH = '#dccb9c', cloth = 0xdccb9c, shade = 0xc8b684;
const hull = (z: number, w: number, top: number, bot: number) => oval(z, w, top, bot, top - (top - bot) * 0.42, 2, 1.45);
const body = sections([oval(0.75, 0.52, 0.52, -0.52), hull(1.6, 0.5, 0.52, -0.62), hull(4.2, 0.46, 0.5, -0.66), hull(7.4, 0.32, 0.38, -0.42), hull(POST, 0.07, 0.14, -0.06)]);

export const COANDA: Airframe = {
  key: 'coanda', insignia: 'french', scale: 0.9, offset: V(0, 1.55, -4.2), body, post: POST, metal: [0.75, 1.3], girth: 1.2,
  wings: [
    { ...tapered({ root: 1.75, tipChord: 1.7, tip: 5.15, last: 4.85, sweep: 0.03, round: 0.22 }), y: HIGH, le: 2.5, ribs: ribsAt(0, 4.85, 0.36), rise: 0.02, thick: 0.05, camber: 0.05, spars: [0.2, 0.65], sheet: 2048 },
    { ...tapered({ root: 1.35, tipChord: 1.25, tip: 3.5, last: 3.25, sweep: 0.03, round: 0.22 }), y: LOW, le: 2.8, ribs: ribsAt(0.4, 3.25, 0.36), rise: 0.03, thick: 0.05, camber: 0.05, spars: [0.2, 0.65], sheet: 2048 },
  ],
  cockpit: { z: 5.2, half: 0.5, width: 0.28, depth: 0.6 },
  tail: {
    hingeZ: 11.0, y: 0.04, rudderY: 0.04, post: 11.0, twin: 0.03, cant: 0.785, droop: 0.785, thick: 0.05,
    elev: [[0.05, 10.3, 1], [1.35, 11.75, 1], [1.35, 12.2, 1], [0.05, 12.45, 1]],
    rudder: [[10.3, 0.09, 1], [11.75, 1.39, 1], [12.2, 1.39, 1], [12.45, 0.09, 1]],
  },
  muzzles: [V(-0.7, 0.1, 1.4), V(0.7, 0.1, 1.4)],
  paint: {
    seed: 1886, tape: ['#ebdcb4', '#e4d4a8'],
    top: (r) => r.base({ c: CLOTH, r: 0.5 }), under: (r) => r.base({ c: '#cdbc8c', r: 0.55 }),
    flank: (r) => { r.base({ c: RED, r: 0.22 }); for (let i = 0; i < 9; i++) r.line((c) => { c.moveTo(1, -0.7 + i * 0.17); c.lineTo(12, -0.7 + i * 0.17); }, 0.012, { c: '#5a2614', a: 0.5 }); for (const z of [2.4, 3.6, 4.55, 6.1, 7.6, 9.1]) r.rect(z - 0.02, -1.3, z + 0.02, 1.3, { c: '#c9b27a', a: 0.7 }); r.text('COANDA', 7.0, 0.1, 0.24, '#e8d9a8'); },
    metal: (r) => { r.base({ c: '#b9b4a6', r: 0.28, m: 0.75 }); r.swirls(0.1); r.screws(1.2, -1.1, 1.2, 1.1); },
    vert: (r) => { r.base({ c: RED, r: 0.3 }); for (const v of [0.29, 0.54, 0.79, 1.04, 1.29]) r.rect(10, v - 0.011, 13, v + 0.011, { c: '#ebdcb4', a: 0.8 }); }, horiz: (r) => r.base({ c: RED, r: 0.3 }),
  },
  low: { hull: [[0.75, 0xaaa698], [1.3, red], [4.2, deep], [7.4, red]], wing: [cloth, shade], under: shade, tailplane: red, fin: red, rudder: [red] },
  fit: (b) => {
    // ---- the "turbo-propulseur": a fan in a drum, with its air let out behind the lip
    b.turned([[0.3, 0.5], [0.42, 0.12], [0.5, 0.0], [0.6, 0.06], [0.66, 0.35], [0.65, 0.95], [0.58, 1.05]], 'alu');
    b.rod(0.44, 0.03, 'inside', 'z', 0, 0, 0.4);
    b.blob(0.17, 0.17, 0.34, 'brass', 0, 0, 0.26);
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; b.strut(V(0.13 * Math.cos(a), 0.13 * Math.sin(a), 0.3), V(0.43 * Math.cos(a + 0.3), 0.43 * Math.sin(a + 0.3), 0.34), 0.02, 'steel', 2.4); }
    b.rod(0.6, 0.04, 'inside', 'z', 0, 0, 1.06);
    for (const s of [-1, 1] as const) {
      // ---- three steel tubes a side and not one wire
      for (const f of [0.2, 0.65]) b.strut(V(s * 0.3, 0.38, 2.5 + 1.75 * f), b.at(0, s, 0.45, f, false), 0.036, 'steel', 1.8);
      b.strut(b.at(1, s, 2.7, 0.4, true), b.at(0, s, 2.9, 0.42, false), 0.045, 'steel', 2.4);
      for (let i = 0; i < 6; i++) b.strut(V(s * 0.53, -0.18 + i * 0.075, 3.75), V(s * 0.52, -0.18 + i * 0.075, 4.75), 0.022, 'copper'); // radiator
      hoop(b, V(s * 0.6, 0.3, 5.05), 0.27, 'x'); b.rod(0.03, 0.2, 'brass', 'x', s * 0.52, 0.3, 5.05);
      const x = s * 0.72;
      b.wheel(x, -1.42, 3.3, 0.33, cloth); b.strut(V(s * 0.3, -0.45, 2.7), V(x - s * 0.08, -1.42, 3.3), 0.03, 'steel', 1.6); b.strut(V(s * 0.3, -0.45, 3.9), V(x - s * 0.08, -1.42, 3.3), 0.03, 'steel', 1.6);
      b.strut(V(s * 0.42, -1.5, 4.0), V(s * 0.42, -1.5, 2.2), 0.03, 'ash', 1.5); b.strut(V(s * 0.42, -1.5, 2.2), V(s * 0.38, -1.15, 1.5), 0.03, 'ash', 1.5); b.strut(V(s * 0.3, -0.5, 2.3), V(s * 0.42, -1.5, 2.4), 0.026, 'ash', 1.5);
    }
    b.strut(V(-0.78, -1.42, 3.3), V(0.78, -1.42, 3.3), 0.024, 'steel');
    plane(b, -1.25, 1.25, 0.24, 9.2, 0.75, red, 'ash');
    b.strut(V(0, -0.12, 10.0), V(0, -0.75, 10.5), 0.028, 'ash', 1.5);
  },
};
