import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays } from './parts';
import { NONE, airman, girder, hoop, plane, veeEight } from './frames';

/**
 * Two aircraft of the Aerial Experiment Association, Alexander Graham Bell's
 * team: wings that bow towards each other like a pair of brackets, with a
 * three-cornered aileron on each of the four tips.
 */
interface Type { key: string; seed: number; scale: number; tip: number; tail: number; cloth: string; light: number; dark: number; gloss: [number, number]; two: boolean; name?: string }
const LE = 3.2, CHORD = 1.95, FLOOR = -1.75;

function aea({ key, seed, scale, tip, tail: Z, cloth, light, dark, gloss: [r0, m], two, name }: Type): Airframe {
  const last = tip - 1.05, bow = (h: number) => (x: number) => h * (x / tip) ** 2;
  const wing = {
    le: LE, chord: CHORD, tip, ribs: ribsAt(0, last, 0.42), thick: 0.03, camber: 0.05, spars: [0.06, 0.74], sheet: 2048, cuts: [last - 0.02],
    lead: (x: number) => 0.055 * Math.min(x, last) + (x > last ? ((x - last) / (tip - last)) * 1.25 : 0),
    trail: (x: number) => CHORD - 0.07 * Math.min(x, last) - (x > last ? ((x - last) / (tip - last)) * 0.12 : 0),
  };
  const coat = { c: cloth, r: r0, m };
  return {
    key, insignia: 'star42', scale, offset: V(0, 1.42, -4.1 * scale), body: sections(NONE), post: Z, metal: [0, 1], faceted: true,
    wings: [{ ...wing, y: 0.98, bend: bow(-0.62) }, { ...wing, y: -0.9, bend: bow(0.55) }],
    cockpit: { z: 2.5, half: 0.3, width: 0.3 },
    tail: {
      hingeZ: 0.4, y: -0.1, rudderY: 0, post: Z, fore: true,
      elev: [[0.02, 0.05, 1], [1.8, 0.05, 1], [2.1, 0.45], [1.8, 0.85, 1], [0.02, 0.85, 1]],
      rudder: two ? [[Z, -0.62, 1], [Z, 0.62, 1], [Z + 0.9, 0.62, 1], [Z + 0.9, -0.62, 1]] : [[Z, -0.42, 1], [Z, 0.42, 1], [Z + 0.72, 0.42, 1], [Z + 0.72, -0.42, 1]],
    },
    muzzles: [V(-0.5, -0.1, 1.8), V(0.5, -0.1, 1.8)],
    prop: { radius: 1.02, z: 5.75 },
    paint: {
      seed, tape: two ? ['#dfe2df', '#d8dbd8'] : ['#ecc878', '#e6c06c'],
      top: (r) => r.base(coat), under: (r) => r.base({ ...coat, r: r0 + 0.1 }), flank: (r) => r.base(coat), metal: (r) => r.base(coat),
      vert: (r) => { r.base(coat); if (name) r.text(name, Z + 0.45, 0, 0.17, '#22262b'); }, horiz: (r) => r.base(coat),
    },
    low: { hull: [[0, light]], wing: [light, dark], under: dark, tailplane: light, fin: light, rudder: [light] },
    fit: (b) => {
      const bamboo = 0xb8904e;
      if (two) { plane(b, -2.0, 2.0, 0.62, 0.45, 0.78, light); for (const x of [-1.7, -0.6, 0.6, 1.7]) b.strut(V(x, -0.1, 0.4), V(x, 0.62, 0.4), 0.018, 'spruce', 1.8); }
      else for (const y of [-0.5, 0.5]) plane(b, -1.15, 1.15, y, Z - 0.42, 0.8, light);
      for (const s of [-1, 1] as const) {
        bays(b, s, [0.75, 2.1, 3.5, last - 0.05], 0.022, 'spruce', [0.06, 0.74]);
        const nose = V(s * 0.6, two ? 0.25 : -0.1, 0.45);
        girder(b, [b.at(0, s, 0.75, 0.06, false), nose], [b.at(1, s, 0.75, 0.06, true), nose.clone().add(V(0, two ? -0.35 : 0, 0))], 3, 0.024, bamboo);
        girder(b, [b.at(0, s, 0.95, 0.76, false), V(s * (two ? 0.06 : 0.5), 0.5, Z - 0.1)], [b.at(1, s, 0.95, 0.76, true), V(s * (two ? 0.06 : 0.5), -0.5, Z - 0.1)], 3, 0.024, bamboo);
        b.wheel(s * 0.85, FLOOR, 4.3, 0.28, 0xd8cba4);
        for (const f of [0.06, 0.74]) b.strut(b.at(1, s, 0.75, f, false), V(s * 0.8, FLOOR, 4.3), 0.024, 'steel');
        b.strut(V(s * 0.05, FLOOR + 0.1, 1.6), V(s * 0.75, FLOOR, 4.3), 0.024, 'spruce'); b.strut(V(s * 0.05, FLOOR + 0.1, 1.6), V(s * 0.24, -0.72, 2.6), 0.022, 'spruce');
        b.strut(V(s * 0.24, -0.72, 2.2), V(s * 0.24, -0.72, 5.2), 0.028, 'ash', 1.4); b.strut(V(s * 0.24, -0.7, 2.7), b.at(0, s, 0.3, 0.06, false), 0.02, 'spruce');
        b.strut(V(s * 0.24, -0.72, 5.1), V(0, -0.05, 5.2), 0.022, 'steel');
      }
      b.wheel(0, FLOOR, 1.55, 0.28, 0xd8cba4);
      b.strut(V(-0.9, FLOOR, 4.3), V(0.9, FLOOR, 4.3), 0.022, 'steel'); b.strut(V(0, 0.55, Z - 0.05), V(0, -0.55, Z - 0.05), 0.022, bamboo);
      b.box(0.46, 0.05, 0.4, 'ash', 0, -0.66, 2.55); airman(b, 0, -0.62, 2.52, two ? 0x54493c : 0x2f3238, two ? 0x3c3630 : 0x7b6b50);
      b.strut(V(0, -1.2, 1.75), V(0, -0.34, 1.95), 0.018, bamboo); hoop(b, V(0, -0.32, 1.97), 0.19, 'z');
      veeEight(b, 0, -0.28, 4.35, 1.0, 'cylinder'); b.rod(0.045, 1.0, 'steel', 'z', 0, 0, 5.25);
      b.rod(0.14, 0.7, 'copper', 'z', 0, 0.72, 4.0);
      if (two) { b.rod(0.16, 0.06, 'steel', 'z', 0, -0.28, 4.95); b.rod(0.22, 0.06, 'steel', 'z', 0, 0, 4.95); b.box(0.5, 0.5, 0.08, 0xb98d45, 0, -0.35, 3.55); }
    },
  };
}

/** June Bug (1908), 13 m span: yellow ochre in the varnish, so that it would show up in photographs. */
export const JUNEBUG = aea({ key: 'junebug', seed: 1908, scale: 0.84, tip: 6.48, tail: 7.65, cloth: '#d9ab4c', light: 0xd9ab4c, dark: 0xc4963b, gloss: [0.6, 0], two: false });
/** Silver Dart (1909), 12.2 m span: silvery balloon cloth, and the ice of a Canadian lake to fly from. */
export const SILVERDART = aea({ key: 'silverdart', seed: 1909, scale: 0.88, tip: 6.11, tail: 8.2, cloth: '#c6cbca', light: 0xc6cbca, dark: 0xb0b7b7, gloss: [0.4, 0.25], two: true });
