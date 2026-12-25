import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, oval } from './parts';

/**
 * Avro Canada VZ-9 Avrocar (1959): 5.5 m across, 1.1 m high. A real flying
 * saucer, made for the US Army: three small jets spin a fan in the middle and
 * the air is blown out round the rim. Above a metre it began to wobble.
 */
const R = 2.74, END = 2 * R;
const SKIN = { c: '#c5cbcc', r: 0.36, m: 0.5 }, skin = 0xc1c8c9, shade = 0xaab2b5, dark = 0x33393d;
const zs = [0.02, 0.12, 0.35, 0.8, 1.4, 2.1, R, 3.4, 4.1, 4.7, 5.15, 5.36, 5.46];
/** Height of the shell this far from the middle. */
const lid = (q: number): number => 0.1 + 0.46 * (1 - Math.min(1, q / R) ** 2.6), keel = (q: number): number => -0.1 - 0.3 * (1 - Math.min(1, q / R) ** 3.4);
const body = sections(zs.map((z) => { const q = Math.abs(z - R); return oval(z, Math.sqrt(Math.max(0.0004, R * R - q * q)), lid(q), keel(q), 0, 1.75, 1.6); }));
const on = (x: number, z: number): number => { const s = body(z); return s.top * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / s.w), s.kt)), 1 / s.kt); };

export const AVROCAR: Airframe = {
  key: 'avrocar', insignia: 'star47', scale: 1.42, offset: V(0, 0.95, -3.9), body, post: END - 0.02, metal: [0.02, 0.04], girth: 3.1, civil: true, sealed: true, wings: [],
  cockpit: { z: 1.6, half: 0.4, width: 0.3 },
  retract: { x: 1.1, y: -0.66, z: 3.7, r: 0.15, top: -0.2, door: shade, third: { y: -0.66, z: 1.0, r: 0.15, top: -0.2 } },
  muzzles: [V(-1.2, 0.1, 0.3), V(1.2, 0.1, 0.3)],
  paint: {
    seed: 9, tape: ['#c5cbcc', '#c5cbcc'], top: (r) => r.base(SKIN), under: (r) => r.base(SKIN),
    flank: (r) => {
      r.base(SKIN);
      r.rect(-1, -0.12, 7, 0.14, { c: '#8f989b', r: 0.4, m: 0.6 });
      for (let i = 1; i < 11; i++) r.line((c) => { c.moveTo(i * 0.5, -4); c.lineTo(i * 0.5, 4); }, 0.02, { c: 'rgba(20,24,28,0.35)' });
      r.text('U.S. ARMY', 3.9, 0.5, 0.36, '#1d2f55'); r.text('AVRO', 1.35, 0.42, 0.26, '#1d2f55');
    },
    metal: (r) => r.base(SKIN), vert: coat('#c5cbcc'), horiz: coat('#c5cbcc'),
  },
  low: { hull: zs.slice(0, -1).map((z, i) => [z, i % 2 ? skin : shade] as [number, number]), wing: [skin], under: shade, tailplane: skin, fin: skin, rudder: [skin] },
  fit: (b) => {
    // ---- the turborotor under its grille
    b.rod(0.82, 0.1, dark, 'y', 0, 0.55, R); b.rod(0.92, 0.08, shade, 'y', 0, 0.53, R); b.rod(0.2, 0.16, shade, 'y', 0, 0.56, R);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; b.strut(V(0.2 * Math.cos(a), 0.62, R + 0.2 * Math.sin(a)), V(0.88 * Math.cos(a), 0.6, R + 0.88 * Math.sin(a)), 0.022, shade); }
    b.rod(0.55, 0.05, dark, 'y', 0, -0.4, R);
    for (const s of [-1, 1]) {
      // ---- one bubble for the pilot, one for the observer
      const x = s * 1.32, z = 1.75, y = on(1.32, 1.75);
      b.rod(0.44, 0.06, dark, 'y', x, y + 0.02, z);
      b.blob(0.2, 0.2, 0.2, 0xf0f0ea, x, y + 0.2, z + 0.02); b.blob(0.22, 0.12, 0.22, 0x5a6348, x, y + 0.02, z + 0.05);
      b.blob(0.42, 0.42, 0.44, 'glass', x, y + 0.06, z);
      b.box(0.5, 0.05, 0.42, shade, s * 1.3, on(1.3, 3.8) + 0.02, 3.8); b.box(0.36, 0.07, 0.28, dark, s * 1.3, on(1.3, 3.8) + 0.02, 3.8); // air for two of the jets
      for (const q of [-0.35, 0.35]) b.flame(s * (0.6 + q), -0.02, END - 0.25, 0.8, 0.09);
    }
    b.box(0.4, 0.05, 0.3, shade, 0, on(0, 1.0) + 0.02, 1.0); b.box(0.28, 0.07, 0.2, dark, 0, on(0, 1.0) + 0.02, 1.0);
    for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14; b.blob(0.09, 0.05, 0.09, dark, (R - 0.05) * (b.low ? 0.88 : 1) * Math.cos(a), 0.02, R + (R - 0.05) * Math.sin(a)); } // the ring of outlets
    b.strut(V(0, 0.5, 3.8), V(0, 1.1, 4.0), 0.012, 'steel');
  },
};
