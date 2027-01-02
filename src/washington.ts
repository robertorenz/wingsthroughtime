import * as THREE from 'three';
import { Mothership } from './mothership';
import { saucerGeometry } from './scenery/martian';
import { airliner } from './scenery/vessels';
import { stream, Washington } from './scenery/washington';
import { war } from './war';

/** Washington, July 1952: on two weekends the radar at National Airport saw objects over the capital that nobody could explain. */

const { smoothstep } = THREE.MathUtils;
/** From the runway, up over the river and round to the north-west. */
const course = (z: number): number => stream(z);

export const washington = war({
  seed: 'washington 1952', place: 'WASHINGTON', hello: 'UP THE POTOMAC, IN THE SUN', bells: '🔔 THE RADAR AT NATIONAL AIRPORT IS CLEAR', then: 'lincoln', mates: 'f86', beams: false, mercy: 1.1,
  city: (rnd) => new Washington(rnd),
  walker: { tall: 78, hood: 15, out: 32, thick: 1.9, name: 'TRIPOD' },
  flyer: { name: 'SAUCER', look: saucerGeometry, r: 9, agile: 1.15, bank: 0.35, spin: 3, trail: 0x9fe8ff },
  acts: [
    { sign: '📡', name: 'SEVEN ON THE RADAR', say: '📡 NATIONAL AIRPORT HAS SEVEN OBJECTS ON ITS RADAR, AND NONE OF THEM IS OURS', begin: (w) => { w.wing(0.5, 4, -900, 430, -1500); w.wing(11, 3, 1300, 420, -400); } },
    { sign: '☄️', name: 'ON THE MALL', say: '☄️ CYLINDERS! THEY ARE COMING DOWN ON THE MALL', begin: (w) => { w.send(0.5, 120, 20, 'gallery'); w.send(9, stream(-250), -250, 'lincoln'); w.send(20, 690, -560, 'station'); w.wing(14, 3, 1300, 420, 500); } },
    { sign: '✈️', name: 'THE INDEPENDENCE', say: '✈️ THE PRESIDENT IS TAKING OFF IN THE “INDEPENDENCE”. STAY WITH THE AIRCRAFT!', escort: true, begin: (w) => { w.ally!.come(); w.send(1, stream(560), 560, 'ship'); w.send(8, stream(160), 160, 'ship'); w.send(20, stream(-420), -420, 'ship'); w.wing(13, 3, 1300, 380, 200); w.wing(32, 2, -1300, 420, -600); } },
    { sign: '☠️', name: 'SMOKE ON THE HILL', say: '☠️ BLACK SMOKE ROUND THE CAPITOL! STAY ABOVE IT, AND STOP THEM', begin: (w) => { w.send(0.5, 860, -140, 'capitol', true); w.send(7, -180, -620, 'house', true); w.send(16, stream(420), 420, 'jefferson', true); w.wing(9, 3, 0, 430, -1600); w.wing(24, 3, 1350, 420, 400); } },
    { sign: '🛸', name: 'THE MOTHERSHIP', say: '🛸 THE SUN IS GOING OUT OVER THE MALL…', begin: () => { /* it starts by itself */ } },
  ],
  boss: (w) => new Mothership(w, [-20, -60], ['monument', 'house', 'capitol', 'gallery', 'lincoln', 'jefferson', 'pentagon'], [stream(140), 140]),
  ally: () => { const { ship, props } = airliner(); return {
    name: 'THE INDEPENDENCE', short: 'INDEPENDENCE', mesh: ship, half: 32, way: 'air', mid: 2, from: 0, stop: () => 2700, pace: 24, frail: 7,
    path: (s, out) => { const z = 1320 - s, run = stream(1130) - 240; return out.set(run + (course(z) - run) * smoothstep(s, 330, 760), 6 + 142 * smoothstep(s, 190, 720), z); },
    flank: (s, slot, out) => { const z = 1320 - s - 170 - slot * 30; return out.set(course(z) + (slot % 2 ? 84 : -84), 0, z); },
    spin: (dt) => { for (const q of props.children) q.rotation.z += dt * 34; },
    won: '✈️ THE INDEPENDENCE IS AWAY', lost: '✈️ THE INDEPENDENCE HAS GONE DOWN',
  }; },
  sky: [
    { top: 0x2f6fa8, mid: 0x86b4d2, hor: 0xdde6e4, haze: 0xbfd0d6, near: 320, far: 3000, sun: 2.7, sunColor: 0xfff0d2, hemi: 1.15, above: 0xbcd6ea, below: 0x8d8a68, night: 0, glow: 0.7 },
    { top: 0x335a78, mid: 0x86a3ae, hor: 0xe8cf9f, haze: 0xbdb29a, near: 280, far: 2700, sun: 2.1, sunColor: 0xffdba8, hemi: 1, above: 0xa9c0cc, below: 0x86745a, night: 0, glow: 0.9 },
  ],
  lit: [0.02, 0.06], lamp: [0, 0.1], bright: 1.55,
});
