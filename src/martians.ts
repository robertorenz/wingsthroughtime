import * as THREE from 'three';
import type { AllyPlan } from './ally';
import { Queen } from './queen';
import { London, river } from './scenery/london';
import { Mason, townMat } from './scenery/mason';
import { war, type Plan } from './war';

/**
 * Martians over London. In the book by H. G. Wells, of 1898, nobody had anything that could fly. Nineteen years
 * later they come again, and this time somebody has. Five acts, and then it is quiet.
 */

const { abs, max } = Math;
const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** HMS Thunder Child, the ironclad that dies so bravely in the book. */
function thunderChild(): AllyPlan {
  const m = new Mason(), G = 0x59656a, mesh = new THREE.Group(), gun = new THREE.Group(), side = (z: number): number => 9 * (1 - max(0, (abs(z) - 14) / 34) ** 2.2);
    m.coat('iron', G); for (let i = 0; i < 24; i++) { const a = -48 + i * 4, b = a + 4, wa = side(a), wb = side(b); for (const e of [-1, 1]) { const lo0: [number, number, number] = [e * wa * 0.8, -3, a], lo1: [number, number, number] = [e * wb * 0.8, -3, b], hi0: [number, number, number] = [e * wa, 4.4, a], hi1: [number, number, number] = [e * wb, 4.4, b]; if (e > 0) m.quad(lo1, lo0, hi0, hi1); else m.quad(lo0, lo1, hi1, hi0); } m.coat('wood', 0x7a6a4e).quad([-wb, 4.4, b], [wb, 4.4, b], [wa, 4.4, a], [-wa, 4.4, a]).coat('iron', G); }
    m.box(0, 4, 3, 11, 5, 34).box(0, 9, -7, 8, 4, 9).coat('plain', 0xe0d8c4).box(0, 13, -7, 11, 1, 6).coat('iron', G); for (const z of [0, 11]) m.coat('plain', 0xc9a860).cyl(0, 8, z, 2.5, 14, 14).coat('plain', 0x26282a).cyl(0, 22, z, 2.6, 2.6, 14);
    m.coat('wood', 0x8a6b45).cyl(0, 8, 20, 0.5, 30, 6, 0.3).box(0, 26, 20, 12, 0.5, 0.5).cyl(0, 12, -11, 0.45, 26, 6, 0.3).coat('glow', 0xffffff).box(0, 33, 22.6, 0.1, 3.4, 5).coat('plain', 0xb02a22).box(0, 34.2, 22.6, 0.2, 1, 5).box(0, 33, 22.6, 0.22, 3.4, 1); for (const e of [-1, 1]) for (const z of [-4, 6, 16]) m.coat('plain', 0xe0d8c4).ball(e * 7.4, 6.5, z, 1, 1, 8).coat('iron', G).bar([e * 5, 6.4, z + 3], [e * 10, 6.8, z + 3], 0.35, 6);
    const t = new Mason().coat('iron', 0x6a767a).cyl(0, 0, 0, 5.6, 3.6, 18, 5).bar([-1.4, 2, -3], [-1.4, 3.4, -15], 0.7, 8).bar([1.4, 2, -3], [1.4, 3.4, -15], 0.7, 8), hull = new THREE.Mesh(m.geometry(), townMat()), g = new THREE.Mesh(t.geometry(), townMat());
    hull.castShadow = g.castShadow = true; gun.add(g); gun.position.set(0, 4.4, -24); mesh.add(hull, gun);
  return {
    name: 'HMS THUNDER CHILD', short: 'THUNDER CHILD', mesh, gun, muzzle: V(0, 8, -38), stacks: [V(0, 24, 0), V(0, 24, 11)], bow: V(7, 0, -40), half: 46, way: 'sea', mid: 10.4,
    from: -1560, stop: (act) => (act >= 4 ? -640 : 300), pace: 17,
    path: (s, out) => out.set(river(s), -2.4, s),
    flank: (s, slot, out) => out.set(river(s + 60 + slot * 26) + (slot % 2 ? 52 : -52), 0, s + 60 + slot * 26),
    won: '⚓ THUNDER CHILD IS STILL AFLOAT', lost: '⚓ THE THUNDER CHILD IS GOING DOWN',
  };
}

const PLAN: Plan = {
  seed: 'london 1917', place: 'LONDON', hello: 'UP THE THAMES AT DUSK', bells: '🔔 IT IS QUIET. ALL THE BELLS OF LONDON ARE RINGING', then: 'paul', mates: 'camel',
  city: (rnd) => new London(rnd),
  acts: [
    { sign: '☄️', name: 'THE CYLINDERS', say: '☄️ CYLINDERS! THEY COME DOWN IN THE PARKS', begin: (w) => { w.send(0.5, -470, 480, 'parliament'); w.send(9, 560, 480, 'parliament'); } },
    { sign: '🛸', name: 'WINGS OVER THE CITY', say: '🛸 THEY CAN FLY! OUT OF THE SUN', begin: (w) => { w.wing(0.5, 4, 120, 420, -1500); w.wing(9, 3, -1250, 380, -300); w.send(14, 560, -520, 'paul'); w.wing(24, 2, 1200, 420, 200); } },
    { sign: '⚓', name: 'THE THUNDER CHILD', say: '⚓ HMS THUNDER CHILD IS COMING UP THE RIVER. COVER HER!', escort: true, begin: (w) => { w.ally!.come(); (w.city as London).raise = 1; w.world.sound('whistle', -24); w.send(1, 560, -520, 'ship'); w.send(7, -640, -500, 'ship'); w.send(20, river(150), 150, 'ship'); w.wing(13, 3, 1300, 360, -700); w.wing(34, 2, -1300, 380, 200); } },
    { sign: '☠️', name: 'THE BLACK SMOKE', say: '☠️ BLACK SMOKE! STAY ABOVE IT, AND STOP THEM', begin: (w) => { w.send(0.5, -700, -500, 'paul', true); w.send(6, 560, -520, 'tower', true); w.send(15, -470, 480, 'abbey', true); w.wing(9, 3, 0, 440, -1600); w.wing(24, 3, -1300, 400, 300); } },
    { sign: '👑', name: 'THE QUEEN', say: '👑 SOMETHING IS COMING OUT OF THE RIVER…', begin: (w) => { (w.city as London).raise = 1; } },
  ],
  boss: (w) => new Queen(w, [[river(-1220), -1220], [river(-860), -860], [river(-560), -560], [river(-170) - 30, -170], [river(300), 330]]),
  ally: thunderChild,
  sky: [
    { top: 0x2b5470, mid: 0x93a79f, hor: 0xf0b066, haze: 0xe6a862, near: 240, far: 2600, sun: 2.1, sunColor: 0xffc98a, hemi: 0.95, above: 0xaebfc4, below: 0x6b5138, night: 0.5, glow: 1 },
    { top: 0x0a1a29, mid: 0x2f4450, hor: 0xa8492c, haze: 0x9c452b, near: 240, far: 2150, sun: 0.75, sunColor: 0xff8a58, hemi: 0.72, above: 0x50687a, below: 0x4a2f22, night: 0.9, glow: 0.5 },
  ],
  lit: [0.14, 0.24],
  // Tower Bridge opens for her, and closes behind her.
  tick: (w) => { if (w.ally!.here && w.act < 4 && w.ally!.s > -760) (w.city as London).raise = 0; },
};
export const martians = war(PLAN);
