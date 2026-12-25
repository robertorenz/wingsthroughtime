import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Santos-Dumont No. 20 Demoiselle (1909): 5.5 m span, 6.1 m long. The first
 * light aircraft: a silk wing on a three-cornered frame of bamboo, an engine
 * over the pilot's head and the pilot slung between the wheels.
 */
const STERN = 5.05, SEAT = 1.55, AXLE = 0.72;
const SILK = '#ead9ab', silk = 0xead9ab, shade = 0xd9c691, BAMBOO = 0xb08a4a, JOINT = 0x8b6a34;
const stub = (z: number) => ({ z, w: 0.1, top: 0.1, mid: 0, bot: -0.1, kt: 2, kb: 2 });
/** The three bamboo longerons: one above, two below, meeting near the tail. */
const upper = (z: number) => V(0, -0.02 - 0.05 * z, z);
const lower = (s: number, z: number) => V(s * (0.36 - 0.31 * (z / STERN)), -1.3 + 0.85 * (z / STERN), z);

export const DEMOISELLE: Airframe = {
  key: 'demoiselle', insignia: 'french', scale: 1.35, offset: V(0, 1.5, -2.6), body: sections([stub(0), stub(6)]), post: STERN, metal: [0, 1], faceted: true,
  wings: [{
    ...straight(1.9, 2.5, 2.74, 0.12, 0.3), y: 0.02, le: 0.35, ribs: ribsAt(0, 2.5, 0.2), rise: 0.1,
    thick: 0.03, camber: 0.075, spars: [0.1, 0.7], sheet: 2048,
  }],
  cockpit: { z: SEAT, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: STERN, y: -0.32, rudderY: -0.32, post: STERN,
    elev: [[0.02, 4.72, 1], [0.7, 4.8], [1.02, 5.2], [1.05, 5.7], [0.8, 6.02], [0.02, 6.05, 1]],
    rudder: [[4.72, -0.32, 1], [4.85, 0.3], [5.25, 0.55], [5.75, 0.5], [6.05, 0.15], [6.05, -0.75], [5.75, -1.1], [5.25, -1.14], [4.85, -0.9]],
  },
  muzzles: [V(-0.7, -0.1, 0.2), V(0.7, -0.1, 0.2)],
  prop: { radius: 1.0, z: -0.06 },
  paint: {
    seed: 1908, tape: ['#f4e8c6', '#efe0b8'],
    top: (r) => r.base({ c: SILK, r: 0.6 }), under: (r) => r.base({ c: '#dfcd9c', r: 0.65 }),
    flank: (r) => r.base({ c: SILK }), metal: (r) => r.base({ c: SILK }),
    vert: (r) => { r.base({ c: SILK, r: 0.6 }); for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) r.line((c) => { c.moveTo(4.72, -0.32); c.lineTo(6.2, -0.32 + a); }, 0.022, { c: '#8b6a34', a: 0.6 }); },
    horiz: (r) => { r.base({ c: SILK, r: 0.6 }); for (const a of [0.12, 0.42, 0.8]) r.line((c) => { c.moveTo(0, -4.72); c.lineTo(a * 1.6, -6.2); }, 0.022, { c: '#8b6a34', a: 0.6 }); },
  },
  low: { hull: [[0, silk]], wing: [silk, shade], under: shade, tailplane: silk, fin: silk, rudder: [silk] },
  fit: (b) => {
    // ---- the frame
    const bays = [0.35, 1.15, 2.05, 2.95, 3.85, 4.7];
    b.strut(upper(0.1), upper(STERN), 0.026, BAMBOO);
    b.strut(lower(-1, 0.35), lower(1, 0.35), 0.018, 'steel');
    for (const s of [-1, 1] as const) {
      b.strut(lower(s, 0.2), lower(s, STERN), 0.026, BAMBOO);
      bays.forEach((z, i) => {
        b.strut(upper(z), lower(s, z), 0.014, 'steel');
        const on = bays[i + 1];
        for (const p of [upper(z), lower(s, z)]) b.blob(0.034, 0.034, 0.05, JOINT, p.x, p.y, p.z);
        if (!on) return;
        b.wire(upper(z), lower(s, on));
        b.wire(lower(s, z), upper(on));
        b.wire(lower(s, z), lower(-s, on));
      });
      // ---- wheels leaning in on their axle
      const hub = V(s * 0.72, -1.25, AXLE);
      b.wheel(hub.x, hub.y, hub.z, 0.36, 0xd8cba4);
      b.strut(V(s * 0.3, -1.22, AXLE), hub, 0.022, 'steel');
      b.strut(hub, V(s * 0.1, -0.12, 0.5), 0.02, BAMBOO);
      b.strut(hub, lower(s, 1.3), 0.016, 'steel');
      // ---- wing wires above and below
      for (const x of [1.25, 2.3]) for (const f of [0.1, 0.7]) {
        b.wire(V(0, 0.72, 0.95), b.at(0, s, x, f, true));
        b.wire(lower(s, 0.5 + f), b.at(0, s, x, f, false));
      }
      b.strut(V(s * 0.12, 0.02, 0.6), V(0, 0.72, 0.95), 0.014, 'steel');
      // ---- radiators: thin copper tubes along the underside of the wing
      const p = b.at(0, s, 0.6, 0.45, false);
      b.box(0.34, 0.03, 1.1, 'copper', p.x, p.y - 0.05, p.z);
      b.wire(V(s * 0.9, -0.32, 5.4), lower(s, 3.85));
    }
    // ---- flat-twin Darracq
    b.rod(0.13, 0.26, 'cylinder', 'z', 0, 0, 0.16);
    b.rod(0.04, 0.2, 'steel', 'z', 0, 0, 0);
    for (const s of [-1, 1]) {
      b.rod(0.075, 0.3, 'gun', 'x', s * 0.25, 0, 0.16);
      b.rod(0.09, 0.05, 'brass', 'x', s * 0.42, 0, 0.16);
      b.strut(V(s * 0.36, -0.06, 0.2), V(s * 0.36, -0.3, 0.42), 0.022, 'copper');
    }
    b.rod(0.11, 0.5, 'brass', 'z', 0, 0.28, 0.95); // fuel tank over the wing
    // ---- the pilot, in a suit and his floppy hat
    b.box(0.5, 0.03, 0.34, 'leather', 0, -1.1, SEAT + 0.1);
    b.blob(0.18, 0.31, 0.15, 0x33373f, 0, -0.78, SEAT + 0.12);
    b.blob(0.09, 0.025, 0.08, 0xf1ede2, 0, -0.49, SEAT + 0.1);
    b.blob(0.088, 0.11, 0.1, 0xd3a07c, 0, -0.37, SEAT + 0.08);
    b.rod(0.17, 0.015, 0xd9cba0, 'y', 0, -0.3, SEAT + 0.08);
    b.rod(0.09, 0.07, 0xd9cba0, 'y', 0, -0.265, SEAT + 0.08, 0.1);
    for (const s of [-1, 1]) {
      b.strut(V(s * 0.09, -1.04, SEAT + 0.06), V(s * 0.12, -0.96, SEAT - 0.4), 0.065, 0x2b2e35);
      b.strut(V(s * 0.12, -0.96, SEAT - 0.4), V(s * 0.12, -1.27, SEAT - 0.66), 0.05, 0x2b2e35);
      b.strut(V(s * 0.17, -0.62, SEAT + 0.08), V(s * 0.2, -0.86, SEAT - 0.14), 0.045, 0x33373f);
      b.strut(V(s * 0.2, -0.86, SEAT - 0.14), V(s * 0.1, -0.82, SEAT - 0.36), 0.04, 0x33373f);
    }
    b.strut(V(0, -1.25, SEAT - 0.35), V(0, -0.78, SEAT - 0.38), 0.014, 'steel');
    b.strut(V(0, -0.5, 4.7), V(0, -0.98, 4.95), 0.018, BAMBOO); // tail skid
  },
};
