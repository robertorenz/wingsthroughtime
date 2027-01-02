import * as THREE from 'three';
import { Hunter, type HuntWorld, type Target } from './hunter';
import { seeded } from './peace';
import { BANK, London, REACH, fromRiver, river, type Landmark } from './scenery/london';
import { Mason, town, townMat } from './scenery/mason';
import { Limbs, Walker, dials, heartGeometry, hoodGeometry, lungGeometry, machineMat, mantaGeometry, petalGeometry, rayGeometry, type Dials } from './scenery/martian';
import { haze } from './scenery/sparks';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/**
 * Martians over London. In the book by H. G. Wells, of 1898, nobody had anything that could fly. Nineteen years
 * later they come again, and this time somebody has. Five acts, and then it is quiet.
 */

const { PI, abs, asin, atan2, cos, exp, floor, hypot, max, min, random, sign, sin } = Math;
const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const A = V(), B = V(), C = V(), D = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), ONE = V(1, 1, 1), FRONT = V(0, 0, -1), C1 = new THREE.Color(), C2 = new THREE.Color();
const mixed = (a: number, b: number, t: number): number => C1.setHex(a).lerp(C2.setHex(b), t).getHex();

const TALL = 58, HOOD = 13, QUEEN = { h: 168, r: 46 };
const GREEN = 0x7dff8a, HOT = 0xa8ff7c;

/** A heat-ray: it gathers itself for a moment, and then it is drawn across whatever it is meant for. */
interface Ray { mesh: THREE.Mesh; from: V3; dir: V3; state: 'idle' | 'charge' | 'fire'; t: number; /** What it is drawn across, and which way. */ aim: V3; across: V3; prey: 'me' | 'ship' | Landmark | 'town'; next: number; k: number }
interface Tripod { walk: Walker; hood: THREE.Mesh; d: Dials; ray: Ray; target: Target; state: 'rise' | 'hunt' | 'fall' | 'wreck'; t: number; goal: Landmark | 'ship'; smoke: number; slot: number }
interface Manta { at: V3; fwd: V3; roll: number; speed: number; state: 'hunt' | 'break' | 'roam' | 'fall'; t: number; way: V3; next: number; burst: number; flash: number; target: Target }
interface Cylinder { from: V3; to: V3; t: number; long: number; target: Target; then: (at: V3) => void; landed: boolean }
interface Cloud { at: V3; t: number; r: number; next: number }
interface Crate { mesh: THREE.Group; at: V3; gone: boolean }
interface Mate { mesh: THREE.Group; at: V3; fwd: V3; roll: number; next: number; seed: number }

const ACTS = [
  { sign: '☄️', name: 'THE CYLINDERS', say: '☄️ CYLINDERS! THEY COME DOWN IN THE PARKS' },
  { sign: '🛸', name: 'WINGS OVER THE CITY', say: '🛸 THEY CAN FLY! OUT OF THE SUN' },
  { sign: '⚓', name: 'THE THUNDER CHILD', say: '⚓ HMS THUNDER CHILD IS COMING UP THE RIVER. COVER HER!' },
  { sign: '☠️', name: 'THE BLACK SMOKE', say: '☠️ BLACK SMOKE! STAY ABOVE IT, AND STOP THEM' },
  { sign: '👑', name: 'THE QUEEN', say: '👑 SOMETHING IS COMING OUT OF THE RIVER…' },
] as const;

export class Martians extends Hunter {
  readonly scene: { readonly root: THREE.Group };
  readonly city: London;
  private act = -1; private between = 2.2; private actTime = 0; private left = 0;
  private tripods: Tripod[] = []; private mantas: Manta[] = []; private cylinders: Cylinder[] = []; private clouds: Cloud[] = []; private crates: Crate[] = []; private mates: Mate[] = []; private craters: THREE.Mesh[] = [];
  private later: { at: number; run: () => void }[] = [];
  private limbs = new Limbs(30);
  private swarm: THREE.InstancedMesh;
  private ship: { mesh: THREE.Group; gun: THREE.Group; s: number; v: number; hp: number; next: number; state: 'away' | 'here' | 'sinking' | 'sunk'; t: number; at: V3 };
  private queen: { walk: Walker; hood: THREE.Mesh; d: Dials; lungs: { mesh: THREE.Mesh; d: Dials; target: Target; a: number }[]; heart: THREE.Mesh; hd: Dials; petals: THREE.Group[]; core: Target; rays: Ray[]; state: 'away' | 'rise' | 'walk' | 'open' | 'dying' | 'dead'; t: number; next: number; wide: number };
  private lamps: { at: V3; dir: V3; seed: number }[] = [];
  private scorched = 0; private choking = 0; private breath = 0; private nextFlak = 0; private nextAtMe = 0; private lastKill = -99; private row = 0; private dusk = 0; private warned = 0;
  private killed = { tripods: 0, mantas: 0 };

  constructor(world: HuntWorld, seed: string) {
    super(world);
    const rnd = seeded(seed), city = (this.city = new London(rnd)), root = city.root;
    this.scene = { root };
    root.add(this.puffs.mesh, this.lines.mesh, this.limbs.root);
    const hood = hoodGeometry(false), ray = rayGeometry(), mesh = (g: THREE.BufferGeometry, d: Dials, r: number): THREE.Mesh => { const m = new THREE.Mesh(g, machineMat(d)); m.scale.setScalar(r); m.castShadow = true; m.visible = false; root.add(m); return m; };
    const makeRay = (d: Dials, r: number, k: number): Ray => ({ mesh: mesh(ray, d, r), from: V(), dir: V(0, 0, -1), state: 'idle', t: 0, aim: V(), across: V(), prey: 'me', next: 0, k });
    for (let i = 0; i < 5; i++) { const d = dials(3.2), t: Tripod = { walk: new Walker(TALL, HOOD, 27, 3, 1.5), hood: mesh(hood, d, HOOD), d, ray: makeRay(d, HOOD, 0), state: 'wreck', t: 99, goal: city.landmarks[0], smoke: 0, slot: i, target: this.aim('TRIPOD', 12, 42, true, (n, at) => this.hurtTripod(t, n, at)) }; t.target.alive = false; this.tripods.push(t); }
    this.swarm = new THREE.InstancedMesh(mantaGeometry(), machineMat(dials(0.9)), 16);
    this.swarm.castShadow = true; this.swarm.frustumCulled = false; root.add(this.swarm);
    // The queen, all of her.
    const d = dials(5), hd = dials(4), walk = new Walker(QUEEN.h, QUEEN.r, 96, 5, 3.8), lung = lungGeometry(), petal = petalGeometry();
    const queen = this.queen = { walk, hood: mesh(hoodGeometry(true), d, QUEEN.r), d, heart: mesh(heartGeometry(), hd, QUEEN.r), hd, rays: [0, 1, 2].map((k) => makeRay(d, 22, k)), state: 'away', t: 0, next: 0, wide: 0,
      petals: Array.from({ length: 5 }, () => { const g = new THREE.Group(), m = mesh(petal, d, 1); m.visible = true; g.add(m); g.visible = false; g.scale.setScalar(QUEEN.r); root.add(g); return g; }),
      lungs: Array.from({ length: 5 }, (_, i) => { const own = dials(4), l = { mesh: mesh(lung, own, QUEEN.r), d: own, a: PI + (i - 2) * 1.2, target: this.aim('LUNG', 9.5, 20, true, (n, at) => this.hurtLung(l, n, at)) }; l.target.alive = false; l.target.plain = true; return l; }),
      core: this.aim('HER HEART', 12, 90, true, (n, at) => this.hurtHeart(n, at)) } as Martians['queen'];
    queen.core.alive = false;
    this.ship = this.launchShip(root);
    for (const h of city.holders) { const t = this.aim('GAS', h.r * 0.8, 12, false, (n, at) => { if ((t.hp -= n) > 0) return; t.alive = false; this.gas(h, at); }); t.at.copy(h.at); t.keg = true; }
    for (const [x, z] of [[-240, 820], [300, 620], [-420, 180], [360, 120], [-330, -330], [420, -420], [-260, -820], [330, -900], [-560, 420], [120, -1150]]) this.lamps.push({ at: V(x, 3, z), dir: V(0, 1, 0), seed: rnd() * 9 });
    for (let i = 0; i < 2; i++) { const m = world.craft(i); root.add(m); this.mates.push({ mesh: m, at: V(river(1560) + (i ? 34 : -34), 168, 1600 + i * 16), fwd: V(0, 0, -1), roll: 0, next: 0, seed: i * 3.1 }); }
    world.at.set(river(1500), 150, 1520);
    this.face(A.set(river(1000) - river(1500), -6, -500).normalize());
    this.look.yaw = this.yaw;
    this.top(0, 0);
  }

  /** The propellers of the two friends are painted anew every time, and nobody else lets go of them. */
  part(): void { for (const m of this.mates) m.mesh.traverse((o) => { if (o instanceof THREE.Mesh) for (const q of [o.material].flat()) (q as THREE.MeshStandardMaterial).map?.dispose(); }); }

  private aim(name: string, r: number, hp: number, big: boolean, hit: Target['hit']): Target { const t: Target = { at: V(), vel: V(), r, name, hp, max: hp, alive: true, big, hit }; this.targets.push(t); return t; }

  // -------------------------------------------------------------- what Hunter asks

  protected top(x: number, z: number, under?: number): number { return this.city.top(x, z, under); }
  protected back(p: V3): V3 | null { return !this.done && (abs(p.x) > REACH.x || abs(p.z) > REACH.z || p.y > REACH.top) ? A.set(clamp(p.x, -700, 700), 190, clamp(p.z, -900, 900)).clone() : null; }
  protected solid(p: V3, r: number, out: V3): number {
    let deep = this.city.hit(p, r, out);
    const bone = (a: V3, b: V3, thick: number): void => { A.subVectors(b, a); const t = clamp(B.subVectors(p, a).dot(A) / A.lengthSq(), 0, 1); B.addScaledVector(A, -t); const d = B.length(), q = thick + r - d; if (q > deep) { deep = q; out.copy(B).divideScalar(d || 1); } };
    for (const t of this.tripods) if (t.hood.visible && hypot(t.walk.at.x - p.x, t.walk.at.z - p.z) < 90) { for (const [a, b] of t.walk.bones) bone(a, b, 1.3); const d = B.subVectors(p, t.walk.hood).length(), q = HOOD * 0.9 + r - d; if (q > deep) { deep = q; out.copy(B).divideScalar(d || 1); } }
    const q = this.queen;
    if (q.hood.visible && hypot(q.walk.at.x - p.x, q.walk.at.z - p.z) < 220) {
      for (const [a, b] of q.walk.bones) bone(a, b, 3.6);
      B.subVectors(p, q.walk.hood); const e = this.inHull(p); if (e < 1) { const k = (1 - e) * 24 + r; if (k > deep) { deep = k; out.copy(B).setY(B.y * 1.6).normalize(); } }
    }
    for (const b of this.city.balloons) { if (b.gone || hypot(b.at.x - p.x, b.at.z - p.z) > 14) continue; bone(b.at, b.foot, 0.3); if (b.at.distanceTo(p) < 8 + r) { b.gone = true; b.mesh.visible = false; this.blast(b.at, 1.3); deep = 1; out.set(0, 1, 0); } }
    return deep;
  }
  /** Less than 1 inside the hull of the queen. */
  private inHull(p: V3): number { const w = this.queen.walk; B.subVectors(p, w.hood).applyQuaternion(Q.copy(w.tilt).invert()); return hypot(B.x / 46, B.y / (B.y > 0 ? 26 : 15), B.z / 57); }
  protected armour(p: V3, from: V3): boolean {
    const q = this.queen;
    if (q.hood.visible && q.walk.hood.distanceToSquared(p) < 90 * 90) for (let i = 0; i <= 2; i++) if (this.inHull(C.copy(from).lerp(p, i / 2)) < 1) { if (random() < 0.05) this.world.sound('clack', 0); return true; }
    return false;
  }

  // -------------------------------------------------------------- London, and what is left of it

  /** In hundredths. */
  get london(): number { let all = 0, have = 0; for (const l of this.city.landmarks) { all += l.worth; have += l.worth * l.whole; } return clamp(Math.round((100 * have) / all - this.scorched), 0, 100); }
  gauge(): { label: string; share: number; value: string } { const n = this.london; return { label: 'LONDON', share: n / 100, value: `${n}%` }; }
  text(_have: number, marks: readonly number[]): string {
    const n = this.london, a = ACTS[max(0, this.act)], q = this.queen, medal = n >= marks[2] ? '🥇' : n >= marks[1] ? '🥈' : '🥉';
    const what = this.done ? 'LONDON STANDS' : this.act < 0 ? 'UP THE THAMES AT DUSK' : this.between > 0 && this.act < 4 && !this.left ? 'CLEAR, FOR NOW' : this.act === 4 ? (q.state === 'open' ? 'SHOOT HER HEART FROM BELOW' : q.state === 'walk' ? `${q.lungs.filter((l) => l.target.alive).length} LUNGS LEFT` : q.state === 'rise' ? 'SHE IS RISING' : 'SHE IS FALLING') : `${this.left} LEFT`;
    return `${a.sign} ${max(1, this.act + 1)}/5 ${this.act < 0 ? 'LONDON' : a.name} · ${what} · ${medal} LONDON ${n}%`;
  }
  private harm(l: Landmark, much: number): void {
    const was = l.whole; l.whole = max(0, l.whole - much); l.char.value = (1 - l.whole) * 0.95; if (was === 1) l.when.value = this.time; else l.when.value = max(l.when.value, this.time - 12);
    for (const [k, t] of [[0.66, 'IS BURNING'], [0.33, 'IS NEARLY GONE'], [0.001, 'IS LOST']] as const) if (was > k && l.whole <= k) { this.world.say(`🔥 ${l.name} ${t}`); for (let i = 0; i < 2; i++) this.blaze(V(l.at.x + (random() - 0.5) * l.r * 0.7, 22 + random() * 16, l.at.z + (random() - 0.5) * l.r * 0.7), 9 + random() * 5, 60); }
    if (this.london <= 0 && !this.done) this.world.fail('LONDON HAS FALLEN');
  }
  private scorch(x: number, z: number, down = false): void { const l = this.city.lotAt(x, z, 48); if (!l || !this.city.burn(l, down)) return; this.scorched += 0.14; this.blaze(V(l.x + (random() - 0.5) * 30, l.h * 0.8, l.z + (random() - 0.5) * 20), 7 + random() * 4, 26 + random() * 14); }
  private gas(h: London['holders'][number], at: V3): void {
    h.gone = true; h.mesh.visible = false; h.solid.off = true;
    this.blast(h.at.clone(), 4.2, 165, 46);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; this.later.push({ at: this.time + 0.12 * i, run: () => this.blast(V(h.at.x + sin(a) * 30, 20 + i * 9, h.at.z + cos(a) * 30), 1.8) }); this.scorch(h.at.x + sin(a) * 66, h.at.z + cos(a) * 66); }
    this.blaze(V(h.at.x, 4, h.at.z), 16, 50);
    if (at.distanceTo(this.world.at) < 1e5) this.world.say('💥 THE GASWORKS!');
  }

  // -------------------------------------------------------------- the order of things

  protected stir(dt: number): void {
    const w = this.world;
    for (const l of this.later.filter((q) => q.at <= this.time)) l.run();
    this.later = this.later.filter((q) => q.at > this.time);
    this.city.update(dt, this.time);
    this.actTime += dt;
    if (!this.done) this.play(dt);
    for (const c of this.cylinders) this.fall(c, dt);
    this.cylinders = this.cylinders.filter((c) => !c.landed);
    this.limbs.clear();
    for (const t of this.tripods) this.runTripod(t, dt);
    this.runQueen(dt);
    this.limbs.done();
    this.runMantas(dt); this.runMates(dt); this.runShip(dt); this.runClouds(dt); this.runCrates(dt); this.lightUp(dt);
    for (const c of this.city.chimneys) if (random() < dt * 1.1 && c.distanceTo(w.at) < 1500) this.puffs.add('smoke', c.x, c.y, c.z, 3, 6, 0, 9, 4, 24, 0x6a625a, 0.1);
    this.dusk = damp(this.dusk, [0, 0, 0.15, 0.45, 0.75, 1][this.act + 1], 0.12, dt);
    town.uLit.value = 0.14 + 0.1 * this.dusk; town.uWeed.value = clamp((this.act + this.actTime / 60) / 4, 0, 1);
  }

  private play(dt: number): void {
    if (this.between > 0) { if ((this.between -= dt) <= 0) this.begin(++this.act); return; }
    if (this.act === 4) return;
    this.left = this.tripods.filter((t) => t.state === 'rise' || t.state === 'hunt').length + this.mantas.filter((m) => m.state !== 'fall').length + this.cylinders.length + this.coming;
    if (this.left || this.actTime < 4) return;
    // A breath of air, and something from home.
    if (this.act === 2 && this.ship.state === 'here') this.world.earn(2000, '⚓ THUNDER CHILD IS STILL AFLOAT  +2000', 'ships'); else this.world.earn(500, `✔ ${ACTS[this.act].name}: WON  +500`, '');
    if (this.world.mend()) this.mended();
    this.world.bar(null, 0);
    this.world.sound('jackpot', 0);
    this.between = 6.5;
    this.drop();
  }
  private coming = 0;

  private begin(act: number): void {
    const w = this.world, { landmarks } = this.city, L = (id: Landmark['id']): Landmark => landmarks.find((l) => l.id === id)!;
    this.actTime = 0;
    w.say(ACTS[act].say); w.sound('alarm', 0);
    const send = (wait: number, x: number, z: number, goal: Tripod['goal'], smoke = false): void => { this.coming++; this.later.push({ at: this.time + wait, run: () => { this.coming--; this.cylinder(V(x, 0, z), (at) => this.land(at, goal, smoke)); } }); };
    const fly = (wait: number, n: number, x: number, y: number, z: number): void => { this.coming += n; this.later.push({ at: this.time + wait, run: () => { this.coming -= n; for (let i = 0; i < n; i++) this.hatch(V(x + (i - n / 2) * 32, y + abs(i - n / 2) * 9, z + abs(i - n / 2) * 20)); } }); };
    if (act === 0) { send(0.5, -470, 480, L('parliament')); send(9, 560, 480, L('parliament')); }
    if (act === 1) { fly(0.5, 4, 120, 420, -1500); fly(9, 3, -1250, 380, -300); send(14, 560, -520, L('paul')); fly(24, 2, 1200, 420, 200); }
    if (act === 2) { this.ship.state = 'here'; this.ship.s = -1560; this.ship.hp = 100; this.city.raise = 1; w.sound('whistle', -24); send(1, 560, -520, 'ship'); send(7, -640, -500, 'ship'); send(20, river(150), 150, 'ship'); fly(13, 3, 1300, 360, -700); fly(34, 2, -1300, 380, 200); }
    if (act === 3) { send(0.5, -700, -500, L('paul'), true); send(6, 560, -520, L('tower'), true); send(15, -470, 480, L('abbey'), true); fly(9, 3, 0, 440, -1600); fly(24, 3, -1300, 400, 300); }
    if (act === 4) { const q = this.queen; q.state = 'rise'; q.t = 0; q.walk.place(river(-1220), -1220, PI); q.walk.risen = -0.3; for (const o of [q.hood, q.heart, ...q.petals, ...q.lungs.map((l) => l.mesh), ...q.rays.map((r) => r.mesh)]) o.visible = true; w.sound('howl', 1.2); this.city.raise = 1; }
  }

  // -------------------------------------------------------------- what comes down from the sky

  private cylinder(to: V3, then: (at: V3) => void): void {
    const from = V(to.x + 700 * sign(to.x || 1), 1500, to.z - 900), t = this.aim('CYLINDER', 9, 26, true, (n) => { if ((t.hp -= n) > 0) return; t.alive = false; c.landed = true; this.blast(t.at.clone(), 3); this.world.earn(750, '☄️ SHOT OUT OF THE SKY!  +750', 'cylinders'); });
    const c: Cylinder = { from, to, t: 0, long: 6.2, target: t, then, landed: false };
    t.at.copy(from); t.vel.copy(to).sub(from).divideScalar(c.long);
    this.cylinders.push(c);
    this.world.sound('falling', 0);
  }
  private fall(c: Cylinder, dt: number): void {
    if (c.landed) return;
    c.t += dt;
    const p = c.target.at.lerpVectors(c.from, c.to, min(1, c.t / c.long)), d = D.copy(c.target.vel).normalize();
    this.lines.add('tracer', A.copy(p).addScaledVector(d, -260), p, 1, 9, GREEN, 1.6);
    this.lines.add('tracer', A.copy(p).addScaledVector(d, -46), B.copy(p).addScaledVector(d, 8), 5, 7, 0xe8ffd8, 1.6);
    for (let i = 0; i < 2; i++) this.puffs.add('fire', p.x, p.y, p.z, -d.x * 30 + (random() - 0.5) * 20, -d.y * 30, -d.z * 30 + (random() - 0.5) * 20, 0.9, 10, 22, 0x60ff78, 1);
    this.puffs.add('smoke', p.x, p.y, p.z, 0, 0, 0, 5, 9, 34, 0x56645a, 0.6);
    if (c.t < c.long) return;
    c.landed = true; c.target.alive = false; this.targets.splice(this.targets.indexOf(c.target), 1);
    const wet = fromRiver(c.to.x, c.to.z) < BANK, at = c.to.clone().setY(3);
    this.blast(at, 4); this.light(at, 420, GREEN, 4, 0.7); this.jolt(0.7 * exp(-at.distanceTo(this.world.at) / 700));
    this.burst(wet ? 'spray' : 'smoke', at, 34, 60, 2.6, 8, wet ? 26 : 46, wet ? 0xa9bcc0 : 0x6b5f50, wet ? 0.3 : 1.6, wet ? 62 : 16);
    if (!wet) {
      const k = new Mason().coat('street', 0x3b3129).turned(0, -1, 0, [[0, 1.5], [15, 2], [22, 6.5], [27, 5.5], [46, 0]], 26).coat('lamp', 0x3d8f4c).turned(0, -1, 0, [[11, 2.2], [0, 2.3]], 18), m = new THREE.Mesh(k.geometry(), townMat()); m.receiveShadow = true; m.position.copy(c.to); this.city.root.add(m); this.craters.push(m);
      for (let i = 0; i < 7; i++) this.scorch(c.to.x + sin(i * 0.9) * 62, c.to.z + cos(i * 0.9) * 62, i % 2 === 0);
    }
    this.coming++;
    this.later.push({ at: this.time + 1.6, run: () => { this.coming--; c.then(c.to); } });
  }

  private land(at: V3, goal: Tripod['goal'], smoke: boolean): void {
    const t = this.tripods.filter((q) => q.state === 'wreck').sort((a, b) => b.t - a.t)[0];
    if (!t) return;
    Object.assign(t, { state: 'rise', t: 0, goal, smoke: smoke ? this.time + 9 : Infinity });
    const to = this.spot(t); t.walk.place(at.x, at.z, atan2(-(to.x - at.x), -(to.z - at.z))); t.walk.risen = 0.02;
    t.d.uPower.value = 1; t.d.uHurt.value = 0; t.hood.visible = t.ray.mesh.visible = true;
    Object.assign(t.target, { alive: true, shut: true, hp: smoke ? 50 : 42, max: smoke ? 50 : 42, name: smoke ? 'SMOKE THROWER' : 'TRIPOD' });
    Object.assign(t.ray, { state: 'idle', next: this.time + 6 });
    this.world.sound('howl', exp(-at.distanceTo(this.world.at) / 900));
  }

  // -------------------------------------------------------------- the ones that walk

  /** Where it wants to stand. */
  private spot(t: Tripod): V3 {
    if (t.goal === 'ship') { const s = this.ship.state === 'here' ? this.ship.s + 60 + t.slot * 26 : 0; return A.set(river(s) + (t.slot % 2 ? 52 : -52), 0, s); }
    const g = t.goal, a = t.slot * 1.9 + 0.6, far = g.r + 75; return A.set(g.at.x + sin(a) * far, 0, g.at.z + cos(a) * far);
  }
  private runTripod(t: Tripod, dt: number): void {
    const { walk } = t, me = this.world.at;
    t.t += dt;
    if (!t.hood.visible) return;
    t.d.uFlash.value = max(0, t.d.uFlash.value - dt * 7);
    if (t.state === 'rise') {
      walk.risen = smoothstep(t.t, 0, 3.6) * 0.98 + 0.02; t.target.shut = walk.risen < 0.45;
      if (random() < dt * 20) this.puffs.add('smoke', walk.at.x + (random() - 0.5) * 30, 4, walk.at.z + (random() - 0.5) * 30, 0, 9, 0, 2.5, 6, 22, 0x6f9a78, 1);
      if (t.t > 3.7) t.state = 'hunt';
    } else if (t.state === 'hunt') {
      if (t.goal !== 'ship' && t.goal.whole <= 0) t.goal = this.city.landmarks.filter((l) => l.worth && l.whole > 0).sort((a, b) => a.at.distanceTo(walk.at) - b.at.distanceTo(walk.at))[0] ?? t.goal;
      if (t.goal === 'ship' && this.ship.state !== 'here') t.goal = this.city.landmarks.find((l) => l.id === 'paul')!;
      const to = this.spot(t), dx = to.x - walk.at.x, dz = to.z - walk.at.z, d = hypot(dx, dz), v = (t.ray.state === 'idle' ? 15 : 3) * clamp(d / 30, 0, 1);
      walk.vel.x = damp(walk.vel.x, d > 4 ? (dx / d) * v : 0, 1.2, dt); walk.vel.z = damp(walk.vel.z, d > 4 ? (dz / d) * v : 0, 1.2, dt);
      const face = t.ray.state !== 'idle' ? B.copy(t.ray.aim) : d > 40 ? B.copy(to) : B.copy(t.goal === 'ship' ? this.ship.at : t.goal.at), yaw = atan2(-(face.x - walk.at.x), -(face.z - walk.at.z));
      walk.yaw += clamp(Math.atan2(sin(yaw - walk.yaw), cos(yaw - walk.yaw)), -0.9 * dt, 0.9 * dt);
      if (this.time > t.smoke) { t.smoke = this.time + 7.5; this.throwSmoke(walk.hood); }
      if (t.ray.state === 'idle' && this.time > t.ray.next) this.choose(t.ray, walk.hood, t.goal);
    } else if (t.state === 'fall') {
      walk.fallen = min(1, t.t / 3);
      if (random() < dt * 9) this.blast(A.copy(walk.hood).add(V((random() - 0.5) * 16, (random() - 0.5) * 9, (random() - 0.5) * 16)).clone(), 0.7);
      if (walk.fallen >= 1) { t.state = 'wreck'; t.t = 0; const p = walk.hood.clone(), wet = fromRiver(p.x, p.z) < BANK; this.blast(p, 3.2); this.burst(wet ? 'spray' : 'smoke', p, 26, 38, 3, 9, 40, wet ? 0xa9bcc0 : 0x8a7a66, 1.1, wet ? 40 : 8); this.jolt(0.5 * exp(-p.distanceTo(me) / 400)); this.blaze(p.setY(6), 9, 30); if (!wet) for (let i = 0; i < 3; i++) this.scorch(p.x + (random() - 0.5) * 50, p.z + (random() - 0.5) * 50, true); }
    }
    walk.step(dt, (x, z) => this.city.top(x, z), (at) => this.thud(at, 1));
    walk.bend(this.limbs.add);
    t.hood.position.copy(walk.hood); t.hood.quaternion.copy(walk.tilt);
    t.target.at.copy(walk.hood).add(A.set(0, 2, 0)); t.target.vel.copy(walk.vel);
    this.runRay(t.ray, dt, A.set(0, -0.22, -1.02), walk.hood, walk.tilt, HOOD, t.state === 'hunt', t.d);
  }
  private thud(at: V3, k: number): void { const d = at.distanceTo(this.world.at), wet = fromRiver(at.x, at.z) < BANK; this.world.sound('thud', k * exp(-d / 260)); if (d < 180 * k) this.jolt(0.24 * k * (1 - d / (180 * k))); if (d < 1100) this.burst(wet ? 'spray' : 'smoke', wet ? at.clone().setY(-2) : at, wet ? 9 : 6, 13 * k, 1.3, 3 * k, 12 * k, wet ? 0xa9bcc0 : 0x8a7a66, 1.2, wet ? 18 * k : 3); if (!wet && random() < 0.3 * k) this.scorch(at.x, at.z, k > 1); }

  private hurtTripod(t: Tripod, n: number, at: V3): void {
    const g = t.target; g.hp -= n; t.d.uFlash.value = 1; t.d.uHurt.value = clamp(1.25 - (g.hp / g.max) * 1.5, 0, 1);
    if (t.ray.state === 'charge' && n > 5) { t.ray.state = 'idle'; t.ray.next = this.time + 2.5; }
    if (g.hp > 0) return;
    g.alive = false; t.state = 'fall'; t.t = 0; t.d.uPower.value = 0.05; t.ray.state = 'idle';
    t.walk.topple(t.walk.hood.x - at.x + this.fwd.x * 20, t.walk.hood.z - at.z + this.fwd.z * 20);
    this.blast(t.walk.hood.clone(), 2.6); this.world.sound('howl', 0.9);
    this.killed.tripods++; this.world.earn(1000, this.killed.tripods % 2 ? '💥 TRIPOD DOWN  +1000' : '💥 THERE GOES ANOTHER  +1000', 'tripods');
    if (this.killed.tripods % 2 === 0) this.drop();
  }

  // -------------------------------------------------------------- the heat-ray

  private choose(r: Ray, from: V3, goal: Tripod['goal']): void {
    const me = this.world.at, far = from.distanceTo(me), ship = this.ship;
    const near = goal !== 'ship' && goal.whole > 0 && hypot(goal.at.x - from.x, goal.at.z - from.z) < goal.r + 130, boat = goal === 'ship' && ship.state === 'here' && from.distanceTo(ship.at) < 430;
    // One at a time, and not without a pause: whoever flies has to be able to see where it comes from.
    const mine = this.time > this.nextAtMe;
    if (!this.done && mine && far < 560 && me.y > from.y - 62 && random() < (near || boat ? 0.5 : 0.85)) r.prey = 'me'; else if (boat) r.prey = 'ship'; else if (near) r.prey = goal; else if (random() < 0.5) r.prey = 'town'; else { r.next = this.time + 1.4; return; }
    if (r.prey === 'town') { const a = random() * PI * 2; r.aim.set(from.x + sin(a) * 210, 4, from.z + cos(a) * 210); } else if (r.prey === 'ship') r.aim.copy(ship.at).setY(4); else if (r.prey !== 'me') { const q = r.prey; r.aim.set(q.at.x + (random() - 0.5) * q.r * 0.6, 8 + random() * 22, q.at.z + (random() - 0.5) * q.r * 0.6); }
    if (r.prey === 'me') this.nextAtMe = this.time + (this.act === 4 ? 6 : 7 - 0.5 * this.act);
    r.state = 'charge'; r.t = 0;
    this.world.sound('zap', 0.7 * exp(-far / 420));
  }
  private runRay(r: Ray, dt: number, local: V3, hood: V3, tilt: THREE.Quaternion, size: number, alive: boolean, d: Dials): void {
    const me = this.world.at; r.t += dt;
    r.mesh.position.copy(local).multiplyScalar(size === 22 ? QUEEN.r : size).applyQuaternion(tilt).add(hood);
    if (!alive) { r.state = 'idle'; r.dir.lerp(A.set(0, -1, 0), min(1, dt * 2)).normalize(); }
    if (r.state === 'idle') r.dir.lerp(A.copy(FRONT).applyQuaternion(tilt), min(1, dt * 1.5)).normalize();
    r.from.copy(r.mesh.position).addScaledVector(r.dir, size * 0.62);
    const long = 1.3, still = 0.4;
    if (r.state === 'charge') {
      if (r.prey === 'me' && r.t < long - still) r.aim.copy(me).addScaledVector(this.fwd, this.speed * (long - r.t + 0.42));
      r.dir.lerp(A.copy(r.aim).sub(r.from).normalize(), min(1, dt * 6)).normalize();
      const k = r.t / long; d.uPower.value = 1 + k * 1.6;
      this.puffs.add('glow', r.from.x, r.from.y, r.from.z, 0, 0, 0, 0.08, size * (0.4 + k * 1.3), size * 0.3, HOT);
      for (let i = 0; i < 2; i++) { const a = random() * 7, b = random() * 7, q = size * (1.5 - k); this.puffs.add('spark', r.from.x + sin(a) * cos(b) * q, r.from.y + sin(b) * q, r.from.z + cos(a) * cos(b) * q, -sin(a) * cos(b) * q * 3, -sin(b) * q * 3, -cos(a) * cos(b) * q * 3, 0.3, 1.2, 0.3, HOT); }
      if (r.prey === 'me' && r.t > 0.25) this.lines.add('tracer', r.from, A.copy(r.from).addScaledVector(r.dir, r.from.distanceTo(r.aim)), 0.25, 0.25, 0xff7a5a, 0.5 + k);
      if (r.prey === 'me' && this.time - this.warned > 9) { this.warned = this.time; this.world.say('⚠ HEAT-RAY! TURN AWAY'); }
      if (r.t < long) return;
      r.state = 'fire'; r.t = 0;
      A.copy(r.aim).sub(r.from); const far = A.length();
      if (r.prey === 'me') r.across.copy(this.fwd).addScaledVector(A, -this.fwd.dot(A) / (far * far)); else r.across.set(-A.z, 0, A.x);
      if (r.across.lengthSq() < 0.02) r.across.set(-A.z, 0, A.x);
      r.across.normalize().multiplyScalar(far);
      this.world.sound('ray', clamp(1.1 * exp(-r.from.distanceTo(me) / 380), 0.05, 1));
    }
    if (r.state !== 'fire') { if (alive && r.k === 0) d.uPower.value = damp(d.uPower.value, 1, 3, dt); return; }
    const fire = 1.35, mine = r.prey === 'me', s = mine ? lerp(-0.1, 0.17, r.t / 1.1) : lerp(-0.13, 0.13, r.t / fire);
    r.dir.copy(r.aim).addScaledVector(r.across, s).sub(r.from).normalize();
    // As far as it gets.
    let l = 20; const e = C; for (; l < 1100; l += 14) { e.copy(r.from).addScaledVector(r.dir, l); if (e.y < 130 && e.y < this.city.top(e.x, e.z, e.y)) break; }
    e.copy(r.from).addScaledVector(r.dir, l);
    const w = (size === 22 ? 3.4 : 2.1) * min(1, r.t * 9) * min(1, (fire - r.t) * 6) * (0.9 + 0.2 * random());
    this.lines.add('ray', r.from, e, w * 0.8, w * 1.25, HOT, 1.7);
    this.puffs.add('glow', r.from.x, r.from.y, r.from.z, 0, 0, 0, 0.06, size * 1.6, size, HOT);
    if (!this.done && l > 0) { A.subVectors(me, r.from); const t = clamp(A.dot(r.dir), 0, l); if (A.addScaledVector(r.dir, -t).length() < 2.6 + w * 0.7) this.wound(true); }
    if (l < 1090) {
      this.light(e, 130, 0xd8ff8a, 0.9, 9);
      if (random() < dt * 40) this.puffs.add('fire', e.x, e.y + 2, e.z, (random() - 0.5) * 18, 12 + random() * 14, (random() - 0.5) * 18, 0.9, 7, 16, 0xffa040, 1);
      if (random() < dt * 30) this.puffs.add('spark', e.x, e.y + 1, e.z, (random() - 0.5) * 60, random() * 50, (random() - 0.5) * 60, 0.8, 1.6, 0.2, 0xffe08a);
      const wet = fromRiver(e.x, e.z) < BANK && e.y < 4;
      if (wet) { if (random() < dt * 24) this.puffs.add('smoke', e.x, 0, e.z, 0, 16, 0, 2.4, 6, 30, 0xc9d2d0, 0.7); } else if (random() < dt * 4) this.scorch(e.x, e.z);
    }
    if (typeof r.prey === 'object') this.harm(r.prey, dt * (size === 22 ? 0.06 : 0.046));
    if (r.prey === 'ship' && this.ship.state === 'here') { this.ship.hp -= dt * 9.5; if (random() < dt * 9) this.puffs.add('fire', this.ship.at.x + (random() - 0.5) * 12, 9, this.ship.at.z + (random() - 0.5) * 50, 0, 9, 0, 1, 6, 14, 0xff9a40, 0.6); }
    if (r.t > fire) { r.state = 'idle'; r.next = this.time + (r.k ? 2.2 : 2.5) + random() * 2.2; }
  }

  // -------------------------------------------------------------- the ones that fly

  private hatch(at: V3, out?: V3): void {
    if (this.mantas.length >= 16) return;
    const m: Manta = { at: at.clone(), fwd: out?.clone() ?? A.subVectors(this.world.at, at).normalize().clone(), roll: 0, speed: 60, state: out ? 'break' : 'hunt', t: 0, way: out?.clone() ?? V(0, 0, 1), next: this.time + 2 + random() * 2, burst: 0, flash: 0, target: this.aim('FLYING MACHINE', 6.4, 5, false, (n) => this.hurtManta(m, n)) };
    m.target.at = m.at; this.mantas.push(m);
  }
  private hurtManta(m: Manta, n: number): void {
    m.target.hp -= n; m.flash = 1;
    if (m.target.hp > 0) return;
    m.target.alive = false; m.state = 'fall'; m.t = 0; this.blast(m.at.clone(), 1);
    this.killed.mantas++; this.row = this.time - this.lastKill < 5 ? this.row + 1 : 1; this.lastKill = this.time;
    const worth = 200 * min(5, this.row); this.world.earn(worth, this.row > 1 && this.queen.state !== 'dying' ? `🔥 ${['TWO', 'THREE', 'FOUR', 'FIVE'][this.row - 2] ?? this.row} IN A ROW  +${worth}` : null, 'mantas');
  }
  private runMantas(dt: number): void {
    const me = this.world.at, hunters = this.mantas.filter((m) => m.state === 'hunt').length;
    this.mantas.forEach((m, i) => {
      m.t += dt; m.flash = max(0, m.flash - dt * 8);
      const want = D, d = m.at.distanceTo(me);
      if (m.state === 'fall') {
        m.fwd.y -= dt * 0.8; m.fwd.normalize(); m.roll += dt * 6.5; m.speed = 62;
        this.puffs.add('smoke', m.at.x, m.at.y, m.at.z, 0, 3, 0, 1.8, 3, 12, 0x2d2a28, 0.8); if (i % 2 || random() < 0.5) this.puffs.add('fire', m.at.x, m.at.y, m.at.z, 0, 0, 0, 0.45, 5, 3, 0x7dff8a);
        m.at.addScaledVector(m.fwd, m.speed * dt);
        if (m.at.y < this.city.top(m.at.x, m.at.z) + 2 || m.t > 7) { this.blast(m.at.clone(), 1.7); this.scorch(m.at.x, m.at.z); m.t = 99; }
        return;
      }
      if (m.state === 'hunt') {
        this.lead({ at: me, vel: A.copy(this.fwd).multiplyScalar(this.speed * 0.8) } as Target, m.at, 190, want).sub(m.at).normalize();
        if (d < 85) { m.state = 'break'; m.t = 0; m.way.set(random() - 0.5, 0.25 + random() * 0.4, random() - 0.5).addScaledVector(m.fwd, 0.9).normalize(); }
        const off = m.fwd.dot(want);
        if (!this.done && off > 0.972 && d < 430 && this.time > m.next) { if (++m.burst > 3) { m.burst = 0; m.next = this.time + 2.1 + random() * 1.8; } else m.next = this.time + 0.17; A.copy(want).add(V((random() - 0.5) * 0.05, (random() - 0.5) * 0.05, (random() - 0.5) * 0.05)).normalize(); this.bolt(B.copy(m.at).addScaledVector(m.fwd, 6), A, 190); this.world.sound('zap', 0.28 * exp(-d / 260)); }
      } else if (m.state === 'break') { want.copy(m.way); if (m.t > 2.6) { m.state = hunters < 3 ? 'hunt' : 'roam'; m.t = 0; } }
      else { const a = this.time * 0.16 + i * 1.7; want.set(me.x + sin(a) * 330, max(130, me.y + 50 * sin(i * 2.1)), me.z + cos(a) * 330).sub(m.at).normalize(); if (m.t > 5 && hunters < 3) { m.state = 'hunt'; m.t = 0; } }
      // Over the roofs and round the domes, and not through each other.
      const ahead = A.copy(m.at).addScaledVector(m.fwd, 62), low = this.city.top(ahead.x, ahead.z) + 24; if (ahead.y < low) want.y += (low - ahead.y) / 26 + 0.3;
      for (const o of this.mantas) if (o !== m && o.at.distanceToSquared(m.at) < 900) want.addScaledVector(B.subVectors(m.at, o.at).normalize(), 0.5);
      if (this.queen.hood.visible && B.subVectors(m.at, this.queen.walk.hood).length() < 105) want.addScaledVector(B.normalize(), 1.1);
      want.normalize();
      const turn = Math.acos(clamp(want.dot(m.fwd), -1, 1)), side = m.fwd.z * want.x - m.fwd.x * want.z;
      if (turn > 1e-3) { if (turn > 3) want.x += 0.3; m.fwd.lerp(want, min(1, ((m.state === 'break' ? 1.5 : 1.15) * dt) / turn)).normalize(); }
      m.roll = damp(m.roll, clamp(side * 2.2, -1.25, 1.25), 3, dt); m.speed = damp(m.speed, d > 500 ? 84 : m.state === 'break' ? 66 : 54, 1, dt);
      m.at.addScaledVector(m.fwd, m.speed * dt); m.target.vel.copy(m.fwd).multiplyScalar(m.speed);
      if (random() < dt * 16) this.puffs.add('glow', m.at.x - m.fwd.x * 5, m.at.y - m.fwd.y * 5, m.at.z - m.fwd.z * 5, 0, 0, 0, 0.5, 3, 1, 0x3fae52);
    });
    for (const m of this.mantas) if (m.t >= 99) this.targets.splice(this.targets.indexOf(m.target), 1);
    this.mantas = this.mantas.filter((m) => m.t < 99);
    this.mantas.forEach((m, i) => { this.swarm.setMatrixAt(i, pose(m.at, m.fwd, m.roll)); this.swarm.setColorAt(i, C1.setRGB(1 + m.flash * 4, 1 + m.flash * 4, 1 + m.flash * 3)); });
    this.swarm.count = this.mantas.length; this.swarm.instanceMatrix.needsUpdate = true; if (this.swarm.instanceColor) this.swarm.instanceColor.needsUpdate = true;
    // The guns in the parks fire at them too, and hit about as much as they did in those days.
    const up = this.mantas.filter((m) => m.state !== 'fall'); if (!up.length || this.time < this.nextFlak) return;
    this.nextFlak = this.time + 0.3 + random() * 0.5; const m = up[floor(random() * up.length)].at, p = V(m.x + (random() - 0.5) * 130, m.y + (random() - 0.5) * 80, m.z + (random() - 0.5) * 130);
    this.puffs.add('glow', p.x, p.y, p.z, 0, 0, 0, 0.14, 20, 30, 0xffc070); for (let i = 0; i < 3; i++) this.puffs.add('smoke', p.x, p.y, p.z, (random() - 0.5) * 9, (random() - 0.5) * 9, (random() - 0.5) * 9, 2.4, 3, 11, 0x3c3835, 1); this.world.sound('thud', 0.35 * exp(-p.distanceTo(me) / 300));
  }

  /** Two friends, who do what they can. */
  private runMates(dt: number): void {
    const me = this.world.at;
    this.mates.forEach((m, i) => {
      let to: Target | null = null, near = 900; for (const t of this.targets) if (t.alive && !t.shut && !t.keg) { const d = t.at.distanceTo(m.at) * (t.big ? 1.5 : 1); if (d < near) { near = d; to = t; } }
      const want = D; if (to && near > (to.big ? 110 : 45)) this.lead(to, m.at, 430, want).sub(m.at).normalize(); else if (to) want.copy(m.fwd).add(A.set(sin(m.seed + this.time), 0.5, cos(m.seed + this.time))).normalize(); else want.copy(me).addScaledVector(this.fwd, 40).add(A.set(cos(this.yaw) * (i ? 46 : -46), 12, -sin(this.yaw) * (i ? 46 : -46))).sub(m.at).normalize();
      const low = this.city.top(m.at.x + m.fwd.x * 60, m.at.z + m.fwd.z * 60) + 26; if (m.at.y < low) want.y += 0.9; if (this.queen.hood.visible && B.subVectors(m.at, this.queen.walk.hood).length() < 120) want.addScaledVector(B.normalize(), 1.2); if (m.at.distanceTo(me) < 24) want.addScaledVector(B.subVectors(m.at, me).normalize(), 0.8);
      want.normalize(); const side = m.fwd.z * want.x - m.fwd.x * want.z, turn = Math.acos(clamp(want.dot(m.fwd), -1, 1));
      if (turn > 1e-3) m.fwd.lerp(want, min(1, (1.05 * dt) / turn)).normalize(); m.roll = damp(m.roll, clamp(side * 2, -1.1, 1.1), 3, dt);
      m.at.addScaledVector(m.fwd, (to ? 52 : clamp(m.at.distanceTo(me) * 0.9, 40, 90)) * dt);
      if (to && near < 420 && turn < 0.12 && this.time > m.next) { m.next = this.time + 0.16 + (random() < 0.12 ? 1.3 : 0); this.bolt(A.copy(m.at).addScaledVector(m.fwd, 4), B.copy(m.fwd).lerp(want, 0.7).add(V((random() - 0.5) * 0.03, (random() - 0.5) * 0.03, (random() - 0.5) * 0.03)).normalize(), 430, true, 0.3); }
      m.mesh.position.copy(m.at); m.mesh.quaternion.setFromRotationMatrix(pose(m.at, m.fwd, m.roll)); (m.mesh.userData.spin as ((dt: number) => void) | undefined)?.(dt);
    });
  }

  // -------------------------------------------------------------- HMS Thunder Child

  private launchShip(root: THREE.Group): Martians['ship'] {
    const m = new Mason(), G = 0x59656a, mesh = new THREE.Group(), gun = new THREE.Group(), side = (z: number): number => 9 * (1 - max(0, (abs(z) - 14) / 34) ** 2.2);
    m.coat('iron', G); for (let i = 0; i < 24; i++) { const a = -48 + i * 4, b = a + 4, wa = side(a), wb = side(b); for (const e of [-1, 1]) { const lo0: [number, number, number] = [e * wa * 0.8, -3, a], lo1: [number, number, number] = [e * wb * 0.8, -3, b], hi0: [number, number, number] = [e * wa, 4.4, a], hi1: [number, number, number] = [e * wb, 4.4, b]; if (e > 0) m.quad(lo1, lo0, hi0, hi1); else m.quad(lo0, lo1, hi1, hi0); } m.coat('wood', 0x7a6a4e).quad([-wb, 4.4, b], [wb, 4.4, b], [wa, 4.4, a], [-wa, 4.4, a]).coat('iron', G); }
    m.box(0, 4, 3, 11, 5, 34).box(0, 9, -7, 8, 4, 9).coat('plain', 0xe0d8c4).box(0, 13, -7, 11, 1, 6).coat('iron', G); for (const z of [0, 11]) m.coat('plain', 0xc9a860).cyl(0, 8, z, 2.5, 14, 14).coat('plain', 0x26282a).cyl(0, 22, z, 2.6, 2.6, 14);
    m.coat('wood', 0x8a6b45).cyl(0, 8, 20, 0.5, 30, 6, 0.3).box(0, 26, 20, 12, 0.5, 0.5).cyl(0, 12, -11, 0.45, 26, 6, 0.3).coat('glow', 0xffffff).box(0, 33, 22.6, 0.1, 3.4, 5).coat('plain', 0xb02a22).box(0, 34.2, 22.6, 0.2, 1, 5).box(0, 33, 22.6, 0.22, 3.4, 1); for (const e of [-1, 1]) for (const z of [-4, 6, 16]) m.coat('plain', 0xe0d8c4).ball(e * 7.4, 6.5, z, 1, 1, 8).coat('iron', G).bar([e * 5, 6.4, z + 3], [e * 10, 6.8, z + 3], 0.35, 6);
    const t = new Mason().coat('iron', 0x6a767a).cyl(0, 0, 0, 5.6, 3.6, 18, 5).bar([-1.4, 2, -3], [-1.4, 3.4, -15], 0.7, 8).bar([1.4, 2, -3], [1.4, 3.4, -15], 0.7, 8), hull = new THREE.Mesh(m.geometry(), townMat()), g = new THREE.Mesh(t.geometry(), townMat());
    hull.castShadow = g.castShadow = true; gun.add(g); gun.position.set(0, 4.4, -24); mesh.add(hull, gun); mesh.visible = false; root.add(mesh);
    return { mesh, gun, s: -1560, v: 17, hp: 100, next: 0, state: 'away', t: 0, at: V(0, 6, -1560) };
  }
  private runShip(dt: number): void {
    const s = this.ship; if (s.state === 'away' || s.state === 'sunk') return;
    s.mesh.visible = true; s.t += dt;
    if (s.state === 'here') {
      const stop = this.act >= 4 ? -640 : 300; s.v = damp(s.v, abs(stop - s.s) < 30 ? 0 : sign(stop - s.s) * 17, 0.5, dt); s.s += s.v * dt;
      if (this.act === 2) this.world.bar('HMS THUNDER CHILD', s.hp / 100);
      if (this.act < 4 && s.s > -760) this.city.raise = 0;
    }
    const x = river(s.s), yaw = atan2(-(river(s.s + 6) - river(s.s - 6)), -12), down = s.state === 'sinking' ? min(1, s.t / 14) : 0;
    s.mesh.position.set(x, -2.4 - down * 46 + sin(this.time * 0.7) * 0.3, s.s); s.mesh.rotation.set(down * 0.5, yaw, down * 0.4 + sin(this.time * 0.5) * 0.012, 'YXZ'); s.at.set(x, 8, s.s);
    if (random() < dt * 9) { A.set(0, 24, random() < 0.5 ? 0 : 11).applyEuler(s.mesh.rotation).add(s.mesh.position); this.puffs.add('smoke', A.x, A.y, A.z, 0, 8, 0, 6, 4, 24, 0x2e2a28, 0.3); }
    if (abs(s.v) > 5 && random() < dt * 14) { const e = random() < 0.5 ? -1 : 1; A.set(e * 7, 0, -40).applyEuler(s.mesh.rotation).add(s.mesh.position); this.puffs.add('spray', A.x, -2, A.z, e * 6, 6, 0, 1, 2, 8, 0xb9c8ca); }
    if (s.state === 'sinking') { if (random() < dt * 3) this.blast(V(x + (random() - 0.5) * 14, 6, s.s + (random() - 0.5) * 60), 1.4); if (down >= 1) { s.state = 'sunk'; s.mesh.visible = false; } return; }
    if (s.hp <= 0) { s.state = 'sinking'; s.t = 0; this.world.bar(null, 0); this.world.say('⚓ THE THUNDER CHILD IS GOING DOWN'); this.blast(s.at.clone(), 4); return; }
    let to: Target | null = null, near = 620; for (const t of this.targets) if (t.alive && !t.shut && t.big && t.name !== 'CYLINDER') { const d = t.at.distanceTo(s.at); if (d < near) { near = d; to = t; } }
    if (!to) return;
    const a = atan2(-(to.at.x - s.at.x), -(to.at.z - s.at.z)); s.gun.rotation.y += clamp(atan2(sin(a - yaw - s.gun.rotation.y), cos(a - yaw - s.gun.rotation.y)), -dt, dt);
    if (this.time < s.next) return;
    s.next = this.time + 4.2; const from = V(0, 8, -38).applyEuler(s.mesh.rotation).add(s.mesh.position), t = to, hit = random() < 0.62, end = t.at.clone().add(hit ? V() : V((random() - 0.5) * 70, 30, (random() - 0.5) * 70));
    this.world.sound('cannon', clamp(1.1 * exp(-s.at.distanceTo(this.world.at) / 420), 0.1, 1)); this.burst('fire', from, 9, 16, 0.6, 5, 12, 0xffa040, 1.5); this.burst('smoke', from, 9, 14, 2.6, 6, 22, 0xa8a090, 1.2); this.light(from, 180, 0xffb060, 2.4, 5);
    this.bolt(from, A.subVectors(end, from).normalize(), 620, true, 0); this.later.push({ at: this.time + from.distanceTo(end) / 620, run: () => { this.blast(end, 1.9); if (hit && t.alive && !t.shut) t.hit(t === this.queen.core || t.name === 'LUNG' ? 5 : 15, end); } });
  }

  // -------------------------------------------------------------- the black smoke, and what comes from home

  private throwSmoke(from: V3): void {
    const a = random() * PI * 2, to = V(from.x + sin(a) * (110 + random() * 120), 0, from.z + cos(a) * (110 + random() * 120)), T = 2.1; this.world.sound('cannon', 0.5 * exp(-from.distanceTo(this.world.at) / 400));
    for (let i = 0; i < 16; i++) { const k = i / 15; this.later.push({ at: this.time + k * T, run: () => { const p = A.lerpVectors(from, to, k); p.y += sin(k * PI) * 70; this.puffs.add('smoke', p.x, p.y, p.z, 0, 0, 0, 1.6, 4, 9, 0x141414, 0.5); if (k === 1) { this.clouds.push({ at: to, t: 0, r: 20, next: 0 }); this.scorched += 0.5; } } }); }
  }
  private runClouds(dt: number): void {
    const me = this.world.at; let thick = 0;
    for (const c of this.clouds) {
      c.t += dt; c.r = min(86, 20 + c.t * 9);
      if (this.time > c.next && c.t < 20) { c.next = this.time + 0.3; const a = random() * 7, q = c.r * Math.sqrt(random()) * 0.8; this.puffs.add('smoke', c.at.x + sin(a) * q, 8 + random() * 22, c.at.z + cos(a) * q, sin(a) * 4, 0.4, cos(a) * 4, 9, 26, 62, 0x0c0c0e, 0.5); }
      const d = hypot(me.x - c.at.x, me.z - c.at.z); if (d < c.r && me.y < 46) thick = max(thick, min(1, (1 - d / c.r) * 3) * min(1, (46 - me.y) / 10) * clamp(c.t, 0, 1));
    }
    this.clouds = this.clouds.filter((c) => c.t < 27);
    this.choking = damp(this.choking, thick, 3, dt); this.dim(this.choking * 0.8);
    this.breath = thick > 0.3 ? this.breath + dt : max(0, this.breath - dt * 2); if (this.breath > 1.5) { this.breath = 0; if (this.wound(true)) this.world.say('☠️ CLIMB OUT OF THE SMOKE!'); }
  }
  /** A crate on a parachute, where one comes by. */
  private drop(): void {
    const me = this.world.at, m = new Mason().coat('wood', 0xb08a50).box(0, -3, 0, 6, 6, 6).coat('glow', 0xffffff).box(0, -1, 3.05, 3.6, 1.2, 0.1).box(0, -2.2, 3.05, 1.2, 3.6, 0.1).box(0, -1, -3.05, 3.6, 1.2, 0.1).box(0, -2.2, -3.05, 1.2, 3.6, 0.1).coat('plain', 0xf0e6d0).dome(0, 13, 0, 10, 7, 16).coat('glow', 0xe8a33d).turned(0, 13, 0, [[10.1, 0], [10, 1]], 16).coat('iron', 0xd8d0c0);
    for (let i = 0; i < 6; i++) m.bar([sin(i * 1.05) * 9.8, 13, cos(i * 1.05) * 9.8], [0, 3, 0], 0.08, 3);
    const g = new THREE.Group(), q = new THREE.Mesh(m.geometry(), townMat()); q.castShadow = true; g.add(q);
    const at = V(clamp(me.x + this.fwd.x * 420, -900, 900), clamp(me.y + 90, 190, 330), clamp(me.z + this.fwd.z * 420, -1150, 1150)); g.position.copy(at); this.city.root.add(g); this.crates.push({ mesh: g, at, gone: false });
  }
  private runCrates(dt: number): void {
    const me = this.world.at;
    for (const c of this.crates) {
      c.at.y -= 5.5 * dt; c.at.x += sin(this.time * 0.8) * dt; c.mesh.position.copy(c.at); c.mesh.rotation.y += dt * 0.5; c.mesh.rotation.z = sin(this.time * 1.2) * 0.08;
      if (random() < dt * 3) this.puffs.add('glow', c.at.x, c.at.y, c.at.z, 0, 0, 0, 0.7, 22, 34, 0x7a5420);
      if (c.at.distanceTo(me) < 15) { c.gone = true; const better = this.world.mend() || this.weak; this.mended(); this.arms.rockets = 8; this.arms.heat = 0; this.world.sound('jackpot', 0); this.world.earn(250, better ? '📦 MENDED, AND ROCKETS FOR ALL OF THEM' : '📦 FULL OF ROCKETS  +250', 'crates'); this.burst('spark', c.at, 24, 40, 0.8, 1.2, 0.2, 0xffd88a); }
      if (c.at.y < this.city.top(c.at.x, c.at.z) + 3) c.gone = true;
      if (c.gone) { this.city.root.remove(c.mesh); (c.mesh.children[0] as THREE.Mesh).geometry.dispose(); }
    }
    this.crates = this.crates.filter((c) => !c.gone);
  }
  protected extra(c: CanvasRenderingContext2D, at: (p: V3) => { x: number; y: number; ahead: boolean }, u: number): void {
    for (const k of this.crates) { const q = at(k.at); if (!q.ahead) continue; c.strokeStyle = c.fillStyle = '#6fa86a'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 16 * u, 0, 7); c.stroke(); c.fillText(`🔧 ${Math.round(k.at.distanceTo(this.world.at) / 10) * 10} m`, q.x, q.y - 22 * u); }
    for (const t of this.tripods) { if (t.ray.state !== 'fire' || typeof t.ray.prey !== 'object') continue; const l = t.ray.prey, q = at(A.copy(l.at).setY(l.at.y + 40)); if (!q.ahead) continue; c.fillStyle = '#f4f8fb'; c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 5; c.fillText(`🔥 ${l.name}  ${Math.round(l.whole * 100)}%`, q.x, q.y); c.shadowBlur = 0; }
  }

  // -------------------------------------------------------------- the queen

  private hurtLung(l: Martians['queen']['lungs'][number], n: number, _at: V3): void {
    const q = this.queen; l.target.hp -= n; l.d.uFlash.value = 1; if (l.target.hp > 0) return;
    l.target.alive = false; l.d.uPower.value = 0; l.mesh.visible = false; this.blast(l.target.at.clone(), 2.8); this.jolt(0.4); this.world.sound('howl', 1.1); q.d.uHurt.value = min(0.8, q.d.uHurt.value + 0.16);
    const left = q.lungs.filter((k) => k.target.alive).length; this.world.earn(1500, left ? `💥 A LUNG IS GONE, ${left} LEFT  +1500` : '💥 SHE CANNOT BREATHE! HER HEART IS OPEN: GET UNDER HER  +1500', 'lungs');
    if (left === 3 || left === 1) { const out = A.subVectors(l.target.at, q.walk.hood).normalize().setY(0.3).clone(); for (let i = 0; i < 3; i++) this.hatch(l.target.at.clone().addScaledVector(out, 20 + i * 15), out); }
    if (!left) { q.state = 'open'; q.t = 0; Object.assign(q.core, { alive: true, shut: true }); this.drop(); }
  }
  private hurtHeart(n: number, _at: V3): void {
    const q = this.queen; q.core.hp -= n; q.hd.uFlash.value = 1; q.d.uHurt.value = 0.5 + 0.5 * (1 - q.core.hp / q.core.max); if (q.core.hp > 0) return;
    q.core.alive = false; q.state = 'dying'; q.t = 0; this.world.bar(null, 0); this.world.sound('howl', 1.3); this.world.earn(10000, '👑 THE QUEEN IS FALLING!  +10 000', 'queens');
    q.walk.topple(1, 0.35); for (const m of this.mantas) if (m.target.alive) this.hurtManta(m, 99);
  }
  private runQueen(dt: number): void {
    const q = this.queen, { walk } = q, w = this.world, me = w.at; if (q.state === 'away') return;
    q.t += dt; q.d.uFlash.value = max(0, q.d.uFlash.value - dt * 6); q.hd.uFlash.value = max(0, q.hd.uFlash.value - dt * 6); for (const l of q.lungs) l.d.uFlash.value = max(0, l.d.uFlash.value - dt * 6);
    const living = q.state === 'walk' || q.state === 'open';
    if (q.state === 'rise') {
      walk.risen = lerp(-0.3, 1, smoothstep(q.t, 0, 9)); const a = random() * 7, r = 30 + random() * 40;
      for (let i = 0; i < 3; i++) this.puffs.add('spray', walk.at.x + sin(a + i * 2) * r, -2, walk.at.z + cos(a + i * 2) * r, sin(a) * 8, 26 + random() * 30, cos(a) * 8, 2.2, 7, 24, 0xa9bcc0);
      if (walk.risen < 0.9 && walk.risen > 0) for (let i = 0; i < 2; i++) { const b = random() * 7; this.puffs.add('spray', walk.hood.x + sin(b) * 46, walk.hood.y - 4, walk.hood.z + cos(b) * 54, sin(b) * 6, -4, cos(b) * 6, 1.6, 4, 12, 0xb9c8ca); }
      this.jolt(0.25 * exp(-me.distanceTo(walk.at) / 900)); if (random() < dt * 8) this.light(walk.at.clone().setY(20), 240, GREEN, 0.5, 4);
      if (q.t > 9.2) { q.state = 'walk'; for (const l of q.lungs) l.target.alive = true; w.say('👑 THE QUEEN! SHOOT THE FIVE AMBER LUNGS ON HER RIM'); w.sound('howl', 1.3); q.rays.forEach((r, i) => { r.next = this.time + 2 + i * 1.6; }); q.next = this.time + 9; }
    } else if (living) {
      const goals: [number, number][] = [[river(-860), -860], [river(-560), -560], [river(-170) - 30, -170], [river(300), 330]], i = min(3, floor(max(0, this.actTime - 9) / 42)), [x, z] = goals[i], dx = x - walk.at.x, dz = z - walk.at.z, d = hypot(dx, dz), v = 9 * clamp(d / 40, 0, 1);
      walk.vel.x = damp(walk.vel.x, d > 5 ? (dx / d) * v : 0, 0.8, dt); walk.vel.z = damp(walk.vel.z, d > 5 ? (dz / d) * v : 0, 0.8, dt);
      const yaw = atan2(-(me.x - walk.at.x), -(me.z - walk.at.z)); walk.yaw += clamp(atan2(sin(yaw - walk.yaw), cos(yaw - walk.yaw)), -0.16 * dt, 0.16 * dt);
      const prey = this.city.landmarks.filter((l) => l.worth && l.whole > 0).sort((a, b) => a.at.distanceTo(walk.at) - b.at.distanceTo(walk.at))[0];
      const busy = q.rays.filter((r) => r.state !== 'idle' && r.prey === 'me').length; for (const r of q.rays) if (r.state === 'idle' && this.time > r.next) { if (busy) r.next = this.time + 1; else this.choose(r, walk.hood, r.k === 2 && this.ship.state === 'here' ? 'ship' : prey ?? this.city.landmarks[0]); break; }
      if (this.time > q.next && me.distanceTo(walk.hood) < 620) { q.next = this.time + (q.state === 'open' ? 6.5 : 8.5); const from = walk.hood.clone().add(A.set(0, 20, 0)), to = A.copy(me).addScaledVector(this.fwd, this.speed * 1.2).sub(from).normalize().clone(), r = V(-to.z, 0, to.x).normalize(), u = r.clone().cross(to); for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; this.bolt(from, D.copy(to).addScaledVector(r, sin(a) * 0.1).addScaledVector(u, cos(a) * 0.1).normalize(), 130); } w.sound('zap', 0.8); }
      if (q.state === 'open') { q.core.shut = q.t < 1.6; w.bar('HER HEART', q.core.hp / q.core.max); } else w.bar('THE QUEEN OF THE MARTIANS', q.lungs.reduce((n, l) => n + (l.target.alive ? l.target.hp / l.target.max : 0), 0) / 5);
      if (q.d.uHurt.value > 0.2 && random() < dt * 5) { const a = random() * 7; this.puffs.add('smoke', walk.hood.x + sin(a) * 40, walk.hood.y + 8, walk.hood.z + cos(a) * 46, 0, 9, 0, 5, 8, 36, 0x2c2825, 0.3); }
    } else if (q.state === 'dying') {
      walk.vel.set(0, 0, 0); q.d.uPower.value = max(0, 1.5 - q.t * 0.4) * (0.5 + random()); if (q.t > 2.6) walk.fallen = min(1, (q.t - 2.6) / 4.6);
      if (random() < dt * 8) { const a = random() * 7; this.blast(V(walk.hood.x + sin(a) * 44, walk.hood.y + (random() - 0.4) * 30, walk.hood.z + cos(a) * 52), 1.8 + random()); }
      if (walk.fallen >= 1) {
        q.state = 'dead'; q.d.uPower.value = 0; const p = walk.hood.clone(); this.blast(p, 7); this.light(p, 900, 0xd8ffb0, 5, 0.8); this.jolt(1);
        for (let i = 0; i < 70; i++) { const a = random() * 7, r = random() * 60; this.puffs.add('spray', p.x + sin(a) * r, 0, p.z + cos(a) * r, sin(a) * 26, 30 + random() * 50, cos(a) * 26, 3, 9, 30, 0xa9bcc0); } for (let i = 0; i < 4; i++) this.blaze(V(p.x + (random() - 0.5) * 60, 14, p.z + (random() - 0.5) * 60), 15, 60);
        this.later.push({ at: this.time + 1.2, run: () => { this.world.say('🔔 IT IS QUIET. ALL THE BELLS OF LONDON ARE RINGING'); this.win(); } });
      }
    }
    walk.step(dt, () => 0, (at) => this.thud(at, 2.4)); walk.bend(this.limbs.add);
    const on = (o: THREE.Object3D, x: number, y: number, z: number): V3 => { o.position.set(x, y, z).multiplyScalar(QUEEN.r).applyQuaternion(walk.tilt).add(walk.hood); o.quaternion.copy(walk.tilt); return o.position; };
    on(q.hood, 0, 0, 0);
    for (const l of q.lungs) { l.target.at.copy(on(l.mesh, sin(l.a) * 0.99, 0.1, cos(l.a) * 1.21)); l.target.vel.copy(walk.vel); l.d.uPower.value = 0.9 + 0.4 * sin(this.time * 4 + l.a); }
    q.wide = damp(q.wide, q.state === 'open' || q.state === 'dying' ? 1 : 0, 1.6, dt); q.core.at.copy(on(q.heart, 0, -0.56, 0)).add(A.set(0, -3, 0)); q.core.vel.copy(walk.vel); q.hd.uPower.value = q.state === 'open' ? 0.85 + 0.6 * sin(this.time * 5) ** 2 : 0.4;
    q.petals.forEach((p, i) => { const a = (i / 5) * PI * 2; on(p, sin(a) * 0.37, -0.63, cos(a) * 0.37); p.quaternion.multiply(Q2.setFromAxisAngle(A.set(0, 1, 0), a)).multiply(Q2.setFromAxisAngle(A.set(1, 0, 0), -q.wide * 1.9)); });
    q.rays.forEach((r, i) => this.runRay(r, dt, A.set((i - 1) * 0.62, -0.2, -1.16 + abs(i - 1) * 0.28), walk.hood, walk.tilt, 22, living, q.d));
  }
  private win(): void {
    this.done = true; const w = this.world;
    for (let i = 0; i < 9; i++) this.later.push({ at: this.time + i * 0.55, run: () => w.sound('bell', [1, 0.7, 0.85][i % 3]) });
    for (let i = 0; i < 16; i++) this.later.push({ at: this.time + i * 0.25, run: () => { const p = V(w.at.x + this.fwd.x * 420 + (random() - 0.5) * 420, 190 + random() * 160, w.at.z + this.fwd.z * 420 + (random() - 0.5) * 420), c = [0xffd88a, 0xff8a5a, 0x8ad0ff, 0x9dff9a][i % 4]; this.burst('glow', p, 54, 62, 2.4, 7, 3, c, 1.3); this.puffs.add('glow', p.x, p.y, p.z, 0, 0, 0, 0.3, 90, 120, c); this.light(p, 320, c, 1.6, 2.2); } });
    w.earn(this.london * 50, null, ''); w.through();
  }

  // -------------------------------------------------------------- light, and the map

  private lightUp(dt: number): void {
    const up = [...this.mantas.filter((m) => m.target.alive).map((m) => m.at), ...(this.queen.hood.visible ? [this.queen.walk.hood] : []), ...this.tripods.filter((t) => t.target.alive).map((t) => t.walk.hood)], k = 0.35 + 0.65 * this.dusk;
    this.lamps.forEach((l, i) => {
      const near = up.length ? up[i % up.length] : null; if (near && near.distanceTo(l.at) < 900) A.subVectors(near, l.at).normalize(); else A.set(sin(this.time * 0.13 + l.seed) * 0.7, 1, cos(this.time * 0.11 + l.seed * 2) * 0.7).normalize();
      l.dir.lerp(A, min(1, dt * 0.9)).normalize(); this.lines.add('beam', l.at, B.copy(l.at).addScaledVector(l.dir, 820), 2.2, 34, 0xcfe0e6, 0.55 * k); this.lines.add('tracer', A.copy(l.at).addScaledVector(l.dir, -1), B.copy(l.at).addScaledVector(l.dir, 5), 4, 4, 0xe6f0f0, k);
    });
    this.city.wires((a, b) => this.lines.add('cable', a, b, 0.16, 0.16, 0x15191c));
  }

  protected chartInner(c: CanvasRenderingContext2D, k: number): void {
    const p = this.world.at, at = (x: number, z: number): [number, number] => [(x - p.x) * k, (z - p.z) * k];
    c.strokeStyle = '#3f6a88'; c.lineWidth = BANK * 2 * k; c.beginPath(); for (let z = -1900; z <= 1900; z += 80) c.lineTo(...at(river(z), z)); c.stroke();
    c.textAlign = 'center';
    for (const l of this.city.landmarks) if (l.worth) { c.fillStyle = l.whole > 0.66 ? '#a9c6dd' : l.whole > 0 ? '#e8a33d' : '#4a3a36'; c.beginPath(); c.arc(...at(l.at.x, l.at.z), clamp(l.r * k * 0.8, 5, 15), 0, 7); c.fill(); }
    if (this.ship.state === 'here') { c.fillStyle = '#f4f8fb'; const [x, y] = at(this.ship.at.x, this.ship.at.z); c.fillRect(x - 4, y - 12, 8, 24); }
    c.fillStyle = '#6fa86a'; for (const q of this.crates) { const [x, y] = at(q.at.x, q.at.z); c.fillRect(x - 6, y - 6, 12, 12); }
    c.fillStyle = '#7fa8c9'; for (const m of this.mates) { c.beginPath(); c.arc(...at(m.at.x, m.at.z), 5, 0, 7); c.fill(); }
    for (const t of this.targets) { if (!t.alive || t.keg) continue; let [x, y] = at(t.at.x, t.at.z); const d = hypot(x, y), R = MAPR; if (d > R) { x *= R / d; y *= R / d; } c.fillStyle = t === this.lock ? '#e8a33d' : '#e05a48'; c.beginPath(); const s = t.big ? 10 : 7; c.moveTo(x, y - s); c.lineTo(x + s, y + s * 0.8); c.lineTo(x - s, y + s * 0.8); c.fill(); }
  }

  mood(): Mood {
    const k = this.dusk, m: Mood = {
      top: mixed(0x2b5470, 0x0a1a29, k), mid: mixed(0x93a79f, 0x2f4450, k), hor: mixed(0xf0b066, 0xa8492c, k), haze: mixed(0xe6a862, 0x9c452b, k), near: 240, far: lerp(2600, 2150, k),
      sun: lerp(2.1, 0.75, k), sunColor: mixed(0xffc98a, 0xff8a58, k), hemi: lerp(0.95, 0.72, k), above: mixed(0xaebfc4, 0x50687a, k), below: mixed(0x6b5138, 0x4a2f22, k), night: 0.5 + 0.4 * k, rain: 0, glow: lerp(1, 0.5, k), clouds: false,
    };
    town.uTopC.value.setHex(m.top); town.uMidC.value.setHex(m.mid); town.uHorC.value.setHex(m.hor);
    haze.uHazeC.value.setHex(m.haze!); haze.uHaze.value.set(m.near, m.far);
    return m;
  }
}
const MAPR = 150;

/** Something that flies, turned the way it goes and leaning by `roll`. */
function pose(at: V3, fwd: V3, roll: number): THREE.Matrix4 { Q.setFromEuler(E.set(asin(clamp(fwd.y, -1, 1)), atan2(-fwd.x, -fwd.z), roll, 'YXZ')); return M.compose(at, Q, ONE); }
const E = new THREE.Euler();

/** The level as one of the strange ones; what counts is how much of London is left. */
export const martians = <R>(o: Oddity<R>): Twist<R> => {
  let c: Martians | null = null;
  const drop = (): void => { if (!c) return; c.close(); c.part(); o.world.bar(null, 0); o.world.drop(c.scene.root); c = o.cave = null; };
  return {
    begin: () => {
      const w = o.world;
      c = o.cave = new Martians({
        at: w.plane(), now: () => w.now(), hurt: () => w.hurt(), say: (t) => w.say(t), sound: (k, n) => w.sound(k, n), mend: () => w.mend(), puff: (at, color, size, life, vel = V()) => w.puff(at, color, size, life, vel), gem: () => { /* none here */ },
        earn: (n, t, tally) => w.earn(n, t, tally), bar: (n, h) => w.bar(n, h), craft: (i) => w.craft('camel', i), fail: (why) => w.fail(why),
        through: () => { o.have = c!.london; o.end(o.medal(w.hits())); },
      }, 'london 1917');
      w.add(c.scene.root);
    },
    reset: drop,
    update: () => { if (c && !o.finished) o.have = c.london; },
    mood: () => c!.mood(),
    text: () => c!.text(o.have, o.strange!.marks),
  };
};
