import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { NONE } from './frames';

/**
 * Otto Lilienthal's Normal Glider (1894): 6.7 m span, 5.3 m long, 20 kg. Willow
 * rods and cotton, with a man hanging in the hole in the middle. He steered it
 * by swinging his legs, and it was the first aircraft ever made for sale.
 */
const TIP = 3.35, LE = 0.75, HUB = 0.55;
const CLOTH = '#ebe1c6', cloth = 0xebe1c6, shade = 0xdacdaa, willow = 0xa67c48;
const lead = (x: number) => 0.1 + 1.55 * (x / TIP) ** 2.6 - 0.14 * Math.sin((Math.PI * x) / TIP);
/** Scalloped like a bat's wing: the cloth is drawn in between one rib and the next. */
const trail = (x: number) => Math.max(lead(x) + 0.05, 2.35 - 0.5 * (x / TIP) ** 2 - 0.17 * Math.abs(Math.sin((Math.PI * x) / 0.52)));
const FINE = Array.from({ length: 29 }, (_, i) => 0.24 + i * 0.108);

export const LILIENTHAL: Airframe = {
  key: 'lilienthal', insignia: 'cross', scale: 1.4, offset: V(0, 2.0, -2.9), body: sections(NONE), post: 3.95, metal: [0, 1], faceted: true,
  wings: [{ y: 0.05, le: LE, chord: 2.25, tip: TIP, lead, trail, ribs: FINE, rise: 0.1, thick: 0.014, camber: 0.075, spars: [0.05], sheet: 2048 }],
  cockpit: { z: 1.6, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 4.5, y: 0.32, rudderY: 0.6, post: 4.0,
    elev: [[0.02, 4.35, 1], [0.35, 4.4], [0.78, 4.85], [0.72, 5.45], [0.4, 5.9], [0.02, 6.0, 1]],
    rudder: [[4.0, 0.3, 1], [3.75, 0.75], [3.95, 1.25], [4.5, 1.42], [5.05, 1.2], [5.2, 0.75], [5.05, 0.36, 1]],
  },
  muzzles: [V(-0.5, 0.1, 0.7), V(0.5, 0.1, 0.7)],
  paint: {
    seed: 1894, tape: ['#ebe1c6', '#e0d5b6'],
    top: (r) => { r.base({ c: CLOTH, r: 0.8 }); spokes(r); }, under: (r) => { r.base({ c: '#ddd1b0', r: 0.8 }); spokes(r); },
    flank: (r) => r.base({ c: CLOTH }), metal: (r) => r.base({ c: CLOTH }),
    vert: (r) => { r.base({ c: CLOTH, r: 0.8 }); for (const a of [0.35, 0.75, 1.15]) r.line((c) => { c.moveTo(3.7, 0.75); c.lineTo(5.3, a); }, 0.026, { c: '#a67c48', a: 0.8 }); },
    horiz: (r) => { r.base({ c: CLOTH, r: 0.8 }); for (const a of [0.15, 0.42, 0.72]) r.line((c) => { c.moveTo(0, -4.3); c.lineTo(a * 1.3, -6.0); }, 0.026, { c: '#a67c48', a: 0.8 }); },
  },
  low: { hull: [[0, cloth]], wing: [cloth, cloth, shade, shade], under: shade, tailplane: cloth, fin: cloth, rudder: [cloth] },
  fit: (b) => {
    const suit = 0x4d5340, skin = 0xd3a07c;
    for (const s of [-1, 1] as const) {
      // ---- willow rods fan out from the shoulder like fingers
      b.on(s);
      for (let i = 0; i < 7; i++) {
        const x = Math.min(3.28, 0.52 * i + 0.14), end = b.at(0, s, Math.max(0.26, x), 0.985, false), root = b.at(0, s, 0.3, 0.18, false);
        let last = root;
        for (const k of [0.33, 0.66, 1]) { const q = root.clone().lerp(end, k); q.y = k < 1 ? b.at(0, s, Math.max(0.26, Math.abs(q.x)), Math.min(0.98, Math.max(0.02, (q.z - LE - lead(Math.abs(q.x))) / (trail(Math.abs(q.x)) - lead(Math.abs(q.x))))), false).y - 0.012 : end.y; b.strut(last, q, 0.013, willow); last = q; }
      }
      b.on(0);
      for (let i = 0; i < 6; i++) b.strut(b.at(0, s, 0.26 + i * 0.5, 0.02, true), b.at(0, s, 0.76 + i * 0.5, 0.02, true), 0.02, willow);
      b.strut(V(s * 0.24, 0.05, 0.85), V(s * 0.24, 0.02, 2.9), 0.024, willow);
      b.strut(V(s * 0.24, 0.02, 2.9), V(s * 0.03, 0.3, 4.5), 0.02, willow);
      b.strut(V(s * 0.26, 0.05, 1.05), V(s * 0.12, 1.15, 1.35), 0.018, willow);
      b.strut(V(s * 0.26, 0.02, 1.1), V(s * 0.2, -0.75, 1.25), 0.018, willow);
      for (const x of [1.0, 1.9, 2.8]) for (const f of [0.1, 0.7]) { b.wire(V(0, 1.15, 1.35), b.at(0, s, x, f, true)); b.wire(V(s * 0.2, -0.75, 1.25), b.at(0, s, x, f, false)); }
      // ---- the hoop that takes the first knock
      const bow = [V(s * 0.6, 0.0, 0.85), V(s * 0.55, -0.4, 0.2), V(s * 0.3, -0.75, -0.2), V(0, -0.85, -0.32)];
      bow.slice(1).forEach((q, i) => b.strut(bow[i], q, 0.018, willow));
      // ---- Lilienthal, hanging by his elbows with his legs swung forward
      b.strut(V(s * 0.19, 0.28, HUB + 1.0), V(s * 0.27, 0.02, HUB + 0.86), 0.055, suit); b.strut(V(s * 0.27, 0.02, HUB + 0.86), V(s * 0.13, 0.06, HUB + 0.55), 0.045, suit); b.blob(0.05, 0.05, 0.05, skin, s * 0.12, 0.06, HUB + 0.52);
      b.strut(V(s * 0.09, -0.3, HUB + 1.05), V(s * 0.13, -0.68, HUB + 0.78), 0.085, 0xd9d0b8); b.strut(V(s * 0.13, -0.68, HUB + 0.78), V(s * 0.12, -1.12, HUB + 0.82), 0.056, 0x2b2e35); b.blob(0.05, 0.05, 0.13, 0x2b1d14, s * 0.12, -1.17, HUB + 0.75);
    }
    b.strut(V(-0.26, 0.02, 1.1), V(0.26, 0.02, 1.1), 0.024, willow); b.strut(V(-0.12, 1.15, 1.35), V(0.12, 1.15, 1.35), 0.018, willow);
    b.blob(0.19, 0.36, 0.15, suit, 0, 0.03, HUB + 1.03);
    b.blob(0.09, 0.115, 0.1, skin, 0, 0.5, HUB + 0.98); b.blob(0.088, 0.07, 0.07, 0x8a5a36, 0, 0.43, HUB + 0.93); // beard
    b.blob(0.105, 0.055, 0.115, 0x3a3f47, 0, 0.585, HUB + 1.0);
  },
};

function spokes(r: Parameters<Airframe['paint']['top']>[0]): void {
  for (let i = 0; i < 7; i++) { const x = 0.52 * i; r.line((c) => { c.moveTo(0.3, -0.45); c.lineTo(Math.max(0.26, x), -trail(x)); }, 0.03, { c: '#b48c56', a: 0.75, h: 0.62 }); }
}
