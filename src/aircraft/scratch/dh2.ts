import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';

/**
 * Airco DH.2 (1916): 8.6 m span, 7.7 m long. The engine is behind the pilot and
 * pushes, so that a machine gun can fire straight ahead; the tail hangs on four
 * thin booms with nothing between them but wire.
 */
const POST = 2.66, BAY = [1.5, 3.45], HIGH = 1.06, LOW = -0.42, LE = 1.22, END = 6.95;
const KHAKI = '#6b6442', LINEN = '#ddd3b4', GREY = '#8b9190', INK = '#1c1b19', WHITE = '#e9e4d6';
const khaki = 0x6f6846, brown = 0x625b3c, linen = 0xddd3b4, grey = 0x8f9594, dark = 0x7e8483;
const body = sections([
  oval(0, 0.05, -0.02, -0.12), oval(0.12, 0.2, 0.14, -0.26, -0.05), oval(0.45, 0.33, 0.3, -0.42, -0.03, 2.4, 2.6), oval(1.1, 0.38, 0.36, -0.48, 0, 2.6, 3), oval(1.9, 0.38, 0.4, -0.48, 0, 2.6, 3), oval(POST, 0.33, 0.34, -0.4, 0),
]);
const wing = { ...straight(1.45, 3.95, 4.3, 0.3, 0.3), le: LE, ribs: ribsAt(0, 3.95, 0.33), rise: 0.06, thick: 0.06, camber: 0.045, spars: [0.12, 0.66], sheet: 2048 };

export const DH2: Airframe = {
  key: 'dh2', insignia: 'rafA', scale: 1.08, offset: V(0, 1.35, -2.6), body, post: POST, metal: [0, 0.6], girth: 0.95,
  wings: [
    { ...wing, y: HIGH, aileron: { x0: 2.5, x1: 3.9, chord: 0.36 }, top: { x: 3.2, f: 0.48, r: 0.52 } },
    { ...wing, y: LOW, aileron: { x0: 2.5, x1: 3.9, chord: 0.36 }, under: { x: 3.2, f: 0.48, r: 0.52 } },
  ],
  cockpit: { z: 0.98, half: 0.4, width: 0.27, depth: 0.75 },
  tail: {
    hingeZ: 6.62, y: 0.74, rudderY: 0.3, post: END, thick: 0.05,
    stab: [[0.03, 5.75, 1], [0.9, 5.8], [1.5, 6.05], [1.56, 6.605, 1], [0.03, 6.605, 1]],
    elev: [[0.05, 6.635, 1], [1.56, 6.635, 1], [1.5, 7.0], [1.2, 7.18], [0.3, 7.18], [0.12, 7.0, 1]],
    fin: [[6.2, 0.76, 1], [6.6, 1.15], [END - 0.012, 1.3, 1], [END - 0.012, 0.76, 1]],
    rudder: [[END + 0.012, -0.12, 1], [END + 0.012, 1.3, 1], [END + 0.35, 1.32], [END + 0.68, 0.95], [END + 0.74, 0.45], [END + 0.55, 0.0], [END + 0.25, -0.14]],
  },
  gear: { y: -1.5, z: 1.3, track: 0.86, r: 0.34, legs: [V(0.34, -0.45, 1.3), V(0.34, -0.45, 2.3)], leg: 'spruce', cover: linen },
  muzzles: [V(0, 0.5, -0.55)],
  prop: { radius: 1.27, z: 3.12 },
  paint: {
    seed: 1916, tape: ['#7a7350', '#e6dcbd'],
    top: (r) => r.base({ c: KHAKI, r: 0.75 }), under: (r) => r.base({ c: LINEN, r: 0.76 }),
    flank: (r) => {
      r.base({ c: KHAKI, r: 0.74 });
      for (const z of [1.2, 1.85, 2.5]) { r.line((c) => { c.moveTo(z, -1); c.lineTo(z, 1); }, 0.016, { c: 'rgba(20,20,16,0.5)' }); }
      r.text('5964', 1.5, -0.3, 0.2, WHITE);
    },
    metal: (r) => { r.base({ c: GREY, r: 0.5, m: 0.2 }); r.screws(0.56, -1, 0.56, 1, 0.07); },
    vert: (r) => { r.base({ c: LINEN, r: 0.75 }); ['#24365f', WHITE, '#a8301f'].forEach((c, i) => r.rect(END + 0.04 + i * 0.25, -1, END + 0.29 + i * 0.25, 2, { c })); r.text('5964', END + 0.415, 0.62, 0.09, INK); },
    horiz: (r) => r.base({ c: KHAKI, r: 0.75 }),
  },
  low: {
    hull: [[0, grey], [0.12, dark], [0.45, grey], [0.62, khaki], [1.1, brown], [1.9, khaki]], belly: khaki,
    wing: [khaki, brown], under: linen, tailplane: khaki, fin: linen, rudder: [0x24365f, 0xe9e4d6, 0xa8301f],
  },
  fit: (b) => {
    b.radial(0.47, 9, 2.9); // Gnome Monosoupape, behind everything
    b.rod(0.36, 0.05, 'steel', 'z', 0, 0, 2.7);
    b.rod(0.07, 0.4, 'steel', 'z', 0, 0, 3.05);
    b.rod(0.17, 0.5, 'copper', 'z', 0.0, 0.52, 2.15); // petrol tank under the middle of the upper wing
    // ---- the Lewis gun on its post
    b.strut(V(0, 0.28, 0.42), V(0, 0.48, 0.4), 0.025, 'steel');
    b.rod(0.055, 0.75, 'gun', 'z', 0, 0.5, 0.05); b.rod(0.026, 0.3, 'gun', 'z', 0, 0.5, -0.45);
    b.rod(0.11, 0.07, 'gun', 'y', 0, 0.59, 0.5);
    const T = V(0, 0.72, END - 0.02), B = V(0, -0.02, END - 0.02);
    b.strut(T, B, 0.03, 'spruce');
    for (const s of [-1, 1] as const) {
      const hi = (x: number, f: number) => b.at(0, s, x, f, false), lo = (x: number, f: number) => b.at(1, s, x, f, true);
      for (const x of BAY) for (const f of [0.12, 0.66]) b.strut(lo(x, f), hi(x, f), 0.022, 'spruce', 2.6);
      for (const f of [0.12, 0.66]) {
        b.strut(V(s * 0.32, 0.3, LE + 1.45 * f), hi(0.42, f), 0.02, 'spruce', 2.4);
        b.wire(V(s * 0.34, -0.4, LE + 1.45 * f), hi(BAY[0], f)); b.wire(V(s * 0.42, 1.04, LE + 1.45 * f), lo(BAY[0], f));
        b.wire(lo(BAY[0], f), hi(BAY[1], f)); b.wire(hi(BAY[0], f), lo(BAY[1], f));
      }
      // ---- the booms
      const top = hi(BAY[0], 0.95), low = lo(BAY[0], 0.95);
      b.strut(top, T, 0.026, 'steel'); b.strut(low, B, 0.026, 'steel');
      const mid = (p: typeof top, q: typeof top, k: number) => p.clone().lerp(q, k);
      let last: [typeof top, typeof top] = [top, low];
      for (const k of [0.3, 0.6]) {
        const p = mid(top, T, k), q = mid(low, B, k);
        b.strut(p, q, 0.018, 'spruce', 2);
        b.wire(last[0], q); b.wire(last[1], p); last = [p, q];
      }
      b.wire(last[0], B); b.wire(last[1], T);
      b.wire(V(s * 0.9, 0.76, 6.3), B);
    }
    for (const k of [0.3, 0.6]) { const p = b.at(0, 1, BAY[0], 0.95, false).lerp(T, k), q = b.at(1, 1, BAY[0], 0.95, true).lerp(B, k); b.strut(V(-p.x, p.y, p.z), p, 0.016, 'spruce', 2); b.strut(V(-q.x, q.y, q.z), q, 0.016, 'spruce', 2); }
    b.strut(B, V(0, -0.42, END + 0.12), 0.028, 'ash', 1.6);
  },
};
