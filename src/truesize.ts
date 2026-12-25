import * as THREE from 'three';

/**
 * How big aircraft are drawn. Normally every one comes out about as large as the next, so that each is
 * easy to see and fair to fly. In true size one unit is one metre for all of them, and the camera stands
 * further back from the big ones.
 */
const KEY = 'bluemax-size';
let real = localStorage.getItem(KEY) === 'true';

export const SIZES = [
  { real: false, label: 'Game size', desc: 'Every aircraft about as large as the next' },
  { real: true, label: 'True size', desc: 'Every aircraft at its real size: next to a jumbo jet, a fighter is tiny' },
];
export const isTrueSize = (): boolean => real;
export function setTrueSize(on: boolean): void {
  real = on;
  localStorage.setItem(KEY, String(on));
}

/** The player's aircraft is drawn a little larger, to make up for the distance to the camera. */
const PLAYER = 1.25;
/** The wingspan that the normal camera is set up for, and how far back it may go before the ground behind runs out. */
const USUAL = 14, FURTHEST = 3;
/** From this half span on, wings and fuselage are hit where they really are. */
const LARGE = 9;

/** Builders note how many metres one unit of their model stands for; the plain ones are drawn in metres. */
const metres = (group: THREE.Group): number => (group.userData.metre as number | undefined) ?? 1;

/** Another aircraft, at the size that goes with the setting. */
export function sized<T extends { group: THREE.Group }>(m: T): T {
  if (real) m.group.scale.setScalar(metres(m.group));
  return m;
}

/** The player's own aircraft: its scale, and what follows from its size. All distances in units of the world. */
export interface Fit {
  scale: number;
  /** Wings and fuselage count, not only the middle. */
  large: boolean;
  half: number;
  nose: number;
  tail: number;
  /** Middle of the fuselage above the point the aircraft is steered by; 0 unless large. */
  heart: number;
  /** How much higher than usual it stands on its wheels. */
  sit: number;
  /** How many times further away the camera is. */
  back: number;
}

export function fitPlayer(group: THREE.Group, aspect: number): Fit {
  if (!real) return { scale: PLAYER, large: false, half: 7, nose: 0, tail: 0, heart: 0, sit: 0, back: 1 };
  const scale = metres(group), box = new THREE.Box3(), one = new THREE.Box3();
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert();
  group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.boundingBox ?? o.geometry.computeBoundingBox();
    box.union(one.copy(o.geometry.boundingBox!).applyMatrix4(o.matrixWorld).applyMatrix4(inv));
  });
  const half = Math.max(box.max.x, -box.min.x) * scale, large = half > LARGE;
  const back = (half * 2 / USUAL) ** 0.42;
  return {
    scale, large, half,
    nose: -box.min.z * scale, tail: box.max.z * scale,
    heart: large ? (box.min.y + 0.3 * (box.max.y - box.min.y)) * scale : 0,
    sit: -box.min.y * scale - 0.5,
    back: standBack(back, half, aspect),
  };
}

/** On a narrow screen the wings decide how far back the camera has to be. */
function standBack(back: number, half: number, aspect: number): number {
  const across = 2 * 99 * Math.tan(THREE.MathUtils.degToRad(27.5)) * aspect;
  return THREE.MathUtils.clamp(Math.max(back, (half * 2) / (across * 0.7)), 0.85, FURTHEST);
}

const local = new THREE.Vector3(), turn = new THREE.Quaternion();

/** Whether something of radius `r` at `at` touches a large aircraft. A bullet, with no radius, only counts in the middle of the fuselage: there is a lot of aircraft around it to fly through. */
export function touches(f: Fit, plane: THREE.Object3D, at: THREE.Vector3, r: number): boolean {
  local.copy(at).sub(plane.position).applyQuaternion(turn.copy(plane.quaternion).invert());
  local.y -= f.heart;
  const long = f.nose + f.tail, body = THREE.MathUtils.clamp(long * 0.045, 1.2, 2.6);
  if (!r) return Math.abs(local.z - (f.tail - f.nose) / 2) < Math.max(3, long * 0.12) && Math.hypot(local.x, local.y) < body;
  if (local.z > -f.nose - r && local.z < f.tail + r && Math.hypot(local.x, local.y) < body + r) return true;
  return Math.abs(local.x) < f.half + r && Math.abs(local.y) < 0.8 + r * 0.6 && Math.abs(local.z - (f.tail - f.nose) / 2) < long * 0.14 + r;
}
