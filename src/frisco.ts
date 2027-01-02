import * as THREE from 'three';
import { Kraken } from './kraken';
import { Frisco, GATE } from './scenery/frisco';
import { crabGeometry } from './scenery/martian';
import { cruiser } from './scenery/vessels';
import { war } from './war';

/** San Francisco, December 1942: fog in the Golden Gate, and the cruiser that bears the city's name is on her way home. */

const { smoothstep } = THREE.MathUtils;
const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
/** From the ocean under the bridge, between Alcatraz and the city, and along the piers. */
const course = (z: number): number => -500 + 262 * smoothstep(-z, -720, -260) + 40 * smoothstep(-z, 300, 800);

export const frisco = war({
  seed: 'san francisco 1942', place: 'SAN FRANCISCO', hello: 'IN FROM THE OCEAN, THROUGH THE FOG', bells: '🔔 IT IS QUIET. ALL THE CABLE CARS ARE RINGING THEIR BELLS', then: 'ferry', mates: 'p38', beams: false, chimney: 0xa9a8a0,
  city: (rnd) => new Frisco(rnd),
  walker: { tall: 46, hood: 14, out: 36, legs: 4, thick: 1.7, name: 'WADER', look: crabGeometry },
  acts: [
    { sign: '🌁', name: 'OUT OF THE FOG', say: '🌁 SOMETHING IS WALKING THROUGH THE WATER, UNDER THE FOG', begin: (w) => { w.send(0.5, -420, 560, 'arts'); w.send(9, -250, -420, 'ferry'); } },
    { sign: '🛸', name: 'WINGS OVER THE BAY', say: '🛸 FLYING MACHINES! THEY ARE COMING OVER THE HILLS', begin: (w) => { w.wing(0.5, 4, 1250, 430, 300); w.wing(9, 3, -1250, 420, -200); w.send(14, -560, -120, 'rock'); w.wing(24, 2, 200, 420, -1600); } },
    { sign: '⚓', name: 'THE SAN FRANCISCO', say: '⚓ USS SAN FRANCISCO IS COMING HOME THROUGH THE GATE. COVER HER!', escort: true, begin: (w) => { w.ally!.come(); w.world.sound('whistle', -24); w.send(1, -640, 640, 'ship'); w.send(8, -330, 520, 'ship'); w.send(21, -230, -120, 'ship'); w.wing(13, 3, -1300, 400, 700); w.wing(34, 2, 1300, 420, -300); } },
    { sign: '☠️', name: 'SMOKE IN THE FOG', say: '☠️ BLACK SMOKE UNDER THE WHITE! STAY ABOVE BOTH, AND STOP THEM', begin: (w) => { w.send(0.5, -220, -560, 'coit', true); w.send(6, 660, 120, 'hall', true); w.send(15, 120, -1120, 'bay', true); w.wing(9, 3, -300, 440, -1600); w.wing(24, 3, 1300, 430, 600); } },
    { sign: '🐙', name: 'THE KRAKEN', say: '🐙 THE GOLDEN GATE IS SHAKING…', begin: () => { /* it starts by itself */ } },
  ],
  boss: (w) => new Kraken(w, [GATE.x + 10, GATE.z - 78], [V(GATE.x - 130, GATE.deck + 2, GATE.z - 10), V(GATE.x + 150, GATE.deck + 2, GATE.z - 10), V(GATE.x + 20, GATE.deck + 2, GATE.z - 10)], 'gate'),
  ally: () => { const { ship, gun } = cruiser(); return {
    name: 'USS SAN FRANCISCO', short: 'SAN FRANCISCO', mesh: ship, gun, muzzle: V(0, 12, -58), stacks: [V(0, 22, -1), V(0, 22, 9)], bow: V(7, 0, -56), half: 64, way: 'sea', mid: 10,
    from: 0, stop: () => 2080, pace: 18, frail: 8.5,
    path: (s, out) => out.set(course(1420 - s), -2.4, 1420 - s), flank: (s, slot, out) => { const z = 1420 - s - 150 - slot * 26; return out.set(course(z) + (slot % 2 ? 58 : -58), 0, z); },
    won: '⚓ THE SAN FRANCISCO IS HOME', lost: '⚓ THE SAN FRANCISCO IS GOING DOWN',
  }; },
  sky: [
    { top: 0x6e95ad, mid: 0xaebfc4, hor: 0xe3d9c6, haze: 0xbfc6c4, near: 190, far: 2300, sun: 1.9, sunColor: 0xffe6c2, hemi: 1.15, above: 0xc6d4da, below: 0x7f7868, night: 0, glow: 0.8 },
    { top: 0x3c7396, mid: 0x93b0ba, hor: 0xf0cf96, haze: 0xd2b88c, near: 240, far: 2700, sun: 2.3, sunColor: 0xffd39a, hemi: 1, above: 0xb4cad4, below: 0x80694e, night: 0, glow: 1 },
  ],
  lit: [0.07, 0.05], lamp: [0.3, 0.15], bright: 1.7,
  tick: (w) => { const { fog } = w.city as Frisco; fog.density = 1 - 0.35 * w.dusk; w.mist = fog.at(w.world.at) * 0.72; },
});
