import * as THREE from 'three';
import { Mexico, RAILS, ZOCALO } from './scenery/mexico';
import { express } from './scenery/vessels';
import { Serpent } from './serpent';
import { war, type War } from './war';

/** Mexico City, 1956: the tallest tower is new, the volcano is awake, and something very old lies under the great square. */

const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
/** The rocks that the volcano throws: where each is, and how fast. They belong to one game, and go with it. */
const rocks = new WeakMap<War, { at: THREE.Vector3; v: THREE.Vector3 }[]>();
function volcano(w: War, dt: number): void {
  const { crater } = w.city as Mexico, { random } = Math, act = w.act, angry = act >= 3 ? 1 : 0.35; let list = rocks.get(w); if (!list) rocks.set(w, (list = []));
  if (random() < dt * (6 + 9 * angry)) w.puffs.add('smoke', crater.x + (random() - 0.5) * 120, crater.y, crater.z + (random() - 0.5) * 120, -20 - random() * 26, 46 + random() * 60 * angry, 10, 10, 90, 330, angry === 1 ? 0x3a3432 : 0x5c5652, 0.15);
  if (act < 3 || w.done) return;
  if (random() < dt * 8) w.puffs.add('fire', crater.x + (random() - 0.5) * 60, crater.y - 10, crater.z + (random() - 0.5) * 60, (random() - 0.5) * 90, 120 + random() * 90, (random() - 0.5) * 90, 3, 40, 70, 0xff8a3a, 0.3);
  const me = w.world.at; if (random() < dt * 0.55) { const a = random() * 7, r = 60 + random() * 260, to = V(me.x + w.forward.x * 220 + Math.sin(a) * r, 0, me.z + w.forward.z * 220 + Math.cos(a) * r), from = V(to.x + 260, 620, to.z - 300); list.push({ at: from, v: to.sub(from).divideScalar(5.2) }); }
  for (const k of list) { k.at.addScaledVector(k.v, dt); w.puffs.add('fire', k.at.x, k.at.y, k.at.z, 0, 0, 0, 0.7, 7, 3, 0xff8a3a); if (random() < 0.4) w.puffs.add('smoke', k.at.x, k.at.y, k.at.z, 0, 4, 0, 2.4, 5, 16, 0x4a4240, 0.4); if (k.at.distanceTo(me) < 8) { w.wound(true); k.at.y = -99; } else if (k.at.y < w.city.level(k.at.x, k.at.z) + 3) { w.blast(k.at.clone().setY(w.city.level(k.at.x, k.at.z) + 4), 1.5); w.scorch(k.at.x, k.at.z, false); k.at.y = -99; } }
  rocks.set(w, list.filter((k) => k.at.y > -50));
}

export const mexico = war({
  seed: 'mexico city 1956', place: 'MEXICO CITY', hello: 'OVER THE CANALS OF XOCHIMILCO', bells: '🔔 EVERY BELL OF THE CATHEDRAL IS RINGING', then: 'latino', mates: 'p47', chimney: 0x8a7a68, beams: true,
  city: (rnd) => new Mexico(rnd),
  walker: { tall: 78, hood: 15, out: 32, thick: 1.9, name: 'TRIPOD' },
  acts: [
    { sign: '🌋', name: 'POPOCATÉPETL', say: '🌋 THOSE ARE NOT ROCKS FROM THE VOLCANO. THEY ARE CYLINDERS!', begin: (w) => { w.send(0.5, 40, 560, 'latino'); w.send(10, 640, -260, 'palace'); } },
    { sign: '🛸', name: 'OVER THE ALAMEDA', say: '🛸 FLYING MACHINES, OUT OF THE EVENING SUN!', begin: (w) => { w.wing(0.5, 4, -1400, 430, 100); w.wing(9, 3, 1300, 430, -700); w.send(14, -820, -60, 'revolution'); w.wing(24, 2, 0, 430, -1600); } },
    { sign: '🚂', name: 'THE NIGHT TRAIN', say: '🚂 THE TRAIN FROM THE SOUTH HAS SIX CARRIAGES FULL OF PEOPLE. BRING IT IN!', escort: true, begin: (w) => { w.ally!.come(); w.world.sound('whistle', -14); w.send(1, RAILS + 70, 560, 'ship'); w.send(9, RAILS - 70, 250, 'ship'); w.send(21, RAILS + 80, -330, 'ship'); w.wing(13, 3, 1300, 400, 500); w.wing(33, 2, -1300, 420, -500); } },
    { sign: '☠️', name: 'ASH AND SMOKE', say: '☠️ THE VOLCANO IS THROWING ROCKS, AND THEY ARE LAYING BLACK SMOKE. WATCH THE SKY!', begin: (w) => { w.send(0.5, 420, 260, 'palace', true); w.send(7, -330, -330, 'bellas', true); w.send(16, 380, -620, 'pyramid', true); w.wing(9, 3, 1400, 430, -900); w.wing(24, 3, -1300, 420, 300); } },
    { sign: '🐍', name: 'THE FEATHERED SERPENT', say: '🐍 THE PAVEMENT OF THE ZÓCALO IS MOVING…', begin: () => { /* it starts by itself */ } },
  ],
  boss: (w) => new Serpent(w, [ZOCALO.x - 20, ZOCALO.z + 20], [-60, -60]),
  ally: () => ({
    name: 'THE NIGHT TRAIN', short: 'NIGHT TRAIN', mesh: express(), stacks: [V(0, 13, -109)], half: 112, way: 'rails', mid: 7, from: 0, stop: () => 1640, pace: 17, frail: 6.5, smoke: 0x5a5450,
    path: (s, out) => out.set(RAILS, 0.9, 880 - s), flank: (s, slot, out) => out.set(RAILS + (slot % 2 ? 72 : -72), 0, 880 - s - 190 - slot * 24),
    won: '🚂 THE TRAIN IS IN, AND EVERYBODY IS OFF IT', lost: '🚂 THE TRAIN IS OFF THE RAILS',
  }),
  tick: volcano,
  sky: [
    { top: 0x3f6f94, mid: 0x9cb0ac, hor: 0xf0c07a, haze: 0xc8a882, near: 330, far: 3900, sun: 2.3, sunColor: 0xffd49a, hemi: 1.05, above: 0xb4c8d0, below: 0x9a7450, night: 0, glow: 1 },
    { top: 0x1c2c3a, mid: 0x5f5a54, hor: 0xd8763a, haze: 0x8a5c44, near: 280, far: 3300, sun: 1.35, sunColor: 0xffa868, hemi: 0.85, above: 0x7a8890, below: 0x7a4c34, night: 0.35, glow: 0.8 },
  ],
  lit: [0.1, 0.34], lamp: [0.35, 1], bright: 1.45,
});
