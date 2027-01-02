import { EMPIRE, HUDSON, EAST, NewYork } from './scenery/newyork';
import { liner } from './scenery/vessels';
import { Spider } from './spider';
import { war } from './war';
import * as THREE from 'three';

/** New York, 1938: on the night before Halloween the wireless said that the Martians had landed in New Jersey. It was a play. This is not. */

const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
const course = (z: number): number => HUDSON + 24 * Math.sin(z / 420);

export const newyork = war({
  seed: 'new york 1938', place: 'NEW YORK', hello: 'INTO THE HARBOUR, PAST LIBERTY', bells: '🔔 IT IS QUIET. EVERY SHIP IN THE HARBOUR IS BLOWING ITS WHISTLE', then: 'woolworth', mates: 'p26',
  city: (rnd) => new NewYork(rnd),
  walker: { tall: 86, hood: 15, out: 33, thick: 2, name: 'TRIPOD' },
  acts: [
    { sign: '📻', name: 'THIS IS NOT A PLAY', say: '📻 “LADIES AND GENTLEMEN, THIS IS NOT A PLAY. THEY ARE IN CENTRAL PARK…”', begin: (w) => { w.send(0.5, -20, -1000, 'rockefeller'); w.send(10, HUDSON, 120, 'times'); } },
    { sign: '🛸', name: 'WINGS OVER BROADWAY', say: '🛸 FLYING MACHINES, BETWEEN THE TOWERS!', begin: (w) => { w.wing(0.5, 4, 60, 430, -1500); w.wing(9, 3, -1250, 380, 200); w.send(14, EAST, -60, 'chrysler'); w.wing(24, 2, 1250, 420, 300); } },
    { sign: '🛳️', name: 'THE LAST LINER', say: '🛳️ THE NORMANDIE IS LEAVING WITH FOUR THOUSAND CHILDREN ABOARD. SHE HAS NO GUNS!', escort: true, begin: (w) => { w.ally!.come(); w.world.sound('whistle', -24); w.send(1, HUDSON - 30, 240, 'ship'); w.send(9, HUDSON + 30, 620, 'ship'); w.send(21, -20, -1000, 'rockefeller'); w.wing(13, 3, -1300, 360, 300); w.wing(32, 2, 300, 380, 1600); } },
    { sign: '☠️', name: 'SMOKE ON WALL STREET', say: '☠️ BLACK SMOKE IN THE STREETS! STAY ABOVE IT, AND STOP THEM', begin: (w) => { w.send(0.5, EAST, 820, 'woolworth', true); w.send(6, -250, 1260, 'liberty', true); w.send(15, EAST, 120, 'brooklyn', true); w.wing(9, 3, 0, 440, -1500); w.wing(24, 3, 1300, 400, 300); } },
    { sign: '🕷️', name: 'THE SPIDER', say: '🕷️ SOMETHING IS COMING OUT OF THE EAST RIVER…', begin: () => { /* the spider starts itself */ } },
  ],
  boss: (w) => new Spider(w, [EAST, -124], EMPIRE, 'empire'),
  ally: () => ({
    name: 'THE NORMANDIE', short: 'NORMANDIE', mesh: liner(), stacks: [V(0, 38, -22), V(0, 38, 8)], bow: V(9, 0, -84), half: 95, way: 'sea', mid: 12,
    from: 500, stop: () => 2700, pace: 17, frail: 6.5,
    path: (s, out) => out.set(course(s - 700), -2.4, s - 700), flank: (s, slot, out) => out.set(course(s - 560) + (slot % 2 ? 66 : -66), 0, s - 560 + slot * 26),
    won: '🛳️ THE NORMANDIE IS OUT AT SEA', lost: '🛳️ THE NORMANDIE IS GOING DOWN',
  }),
  sky: [
    { top: 0x0d2034, mid: 0x28465a, hor: 0x8a6a4c, haze: 0x4a4a46, near: 260, far: 2700, sun: 0.85, sunColor: 0xb8cbe4, hemi: 0.82, above: 0x6b87a0, below: 0x4f4030, night: 0.85, glow: 0.35 },
    { top: 0x060e18, mid: 0x13222e, hor: 0x6a3a22, haze: 0x3a2a22, near: 240, far: 2300, sun: 0.62, sunColor: 0xa8c0dc, hemi: 0.7, above: 0x4c647a, below: 0x4c3222, night: 1, glow: 0.3 },
  ],
  lit: [0.36, 0.3],
});
