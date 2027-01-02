import * as THREE from 'three';
import { Chicago, LAKE } from './scenery/chicago';
import { dressed } from './scenery/martian';
import { paddler } from './scenery/vessels';
import { Twister } from './twister';
import { war } from './war';

/** Chicago, in the winter of 1943: pilots of the Navy learn to land on a paddle steamer with a flight deck, and the wind has never been like this. */

const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
const course = (z: number): number => LAKE + 26 * Math.sin(z / 380);

export const chicago = war({
  seed: 'chicago 1943', place: 'CHICAGO', hello: 'IN OVER THE ICE ON LAKE MICHIGAN', bells: '🔔 THE WIND HAS DROPPED. IT IS SNOWING, AND NOTHING ELSE', then: 'tribune', mates: 'wildcat', chimney: 0x8b8f92,
  city: (rnd) => new Chicago(rnd),
  walker: { tall: 76, hood: 15, out: 32, thick: 1.9, name: 'TRIPOD', look: () => dressed(null, [0.86, 1.02, 1.18]) },
  acts: [
    { sign: '❄️', name: 'ACROSS THE ICE', say: '❄️ THEY ARE WALKING ASHORE OVER THE ICE!', begin: (w) => { w.send(0.5, 620, 520, 'museum'); w.send(9, 560, 120, 'pier'); } },
    { sign: '🛸', name: 'OVER THE LOOP', say: '🛸 FLYING MACHINES, COMING DOWN THE RIVER!', begin: (w) => { w.wing(0.5, 4, -1300, 390, -100); w.wing(9, 3, 300, 400, -1600); w.send(14, 560, -420, 'palmolive'); w.wing(24, 2, 1300, 400, 300); } },
    { sign: '⚓', name: 'THE WOLVERINE', say: '⚓ USS WOLVERINE HAS STUDENTS IN THE AIR AND NO GUNS. COVER HER!', escort: true, begin: (w) => { w.ally!.come(); w.world.sound('whistle', -24); w.send(1, LAKE - 90, 900, 'ship'); w.send(9, LAKE + 90, 620, 'ship'); w.send(21, 480, 330, 'trade'); w.wing(13, 3, 1400, 380, 700); w.wing(33, 2, -1300, 400, 200); } },
    { sign: '☠️', name: 'SMOKE ON THE RIVER', say: '☠️ BLACK SMOKE BETWEEN THE TOWERS! STAY ABOVE IT, AND STOP THEM', begin: (w) => { w.send(0.5, 520, -60, 'wrigley', true); w.send(6, fork(-330), -330, 'mart', true); w.send(15, fork(560), 560, 'trade', true); w.wing(9, 3, 0, 420, -1600); w.wing(24, 3, 1350, 400, 200); } },
    { sign: '🌪️', name: 'THE WINDY CITY', say: '🌪️ THE CLOUDS OVER THE LAKE ARE TURNING…', begin: () => { /* it starts by itself */ } },
  ],
  boss: (w) => new Twister(w, [[640, 560], [330, 420], [-60, 260], [-170, 330], [-120, 60], [60, -60], [150, -330], [-120, -260], [-230, 120]]),
  ally: () => { const { ship, wheels } = paddler(); return {
    name: 'USS WOLVERINE', short: 'WOLVERINE', mesh: ship, stacks: [V(13, 24, -4), V(13, 24, 8)], bow: V(8, 0, -66), half: 76, way: 'sea', mid: 12,
    from: 0, stop: () => 2400, pace: 17, frail: 6.5, smoke: 0x4a4a4a,
    path: (s, out) => out.set(course(1450 - s), -2.4, 1450 - s), flank: (s, slot, out) => { const z = 1450 - s - 150 - slot * 26; return out.set(course(z) + (slot % 2 ? 62 : -62), 0, z); },
    spin: (dt) => { for (const q of wheels.children) q.rotation.x -= dt * 1.6; },
    won: '⚓ THE WOLVERINE IS THROUGH, AND THE STUDENTS ARE DOWN', lost: '⚓ THE WOLVERINE IS GOING DOWN',
  }; },
  sky: [
    { top: 0x5d7688, mid: 0x93a4ad, hor: 0xc9c6bd, haze: 0xa9b2b6, near: 220, far: 2300, sun: 1.25, sunColor: 0xf2e6d4, hemi: 1.2, above: 0xb8c6d0, below: 0x8d9298, night: 0, glow: 0.5 },
    { top: 0x2c3a42, mid: 0x55646a, hor: 0x94968a, haze: 0x6d7776, near: 200, far: 2000, sun: 0.85, sunColor: 0xd8dccc, hemi: 1.05, above: 0x8fa0a6, below: 0x747a7e, night: 0.15, glow: 0.3 },
  ],
  lit: [0.16, 0.26], lamp: [0.45, 0.8], snow: 1, bright: 1.15,
});
function fork(z: number): number { return -410 + 16 * Math.sin(z / 240); }
