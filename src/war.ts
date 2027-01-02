import * as THREE from 'three';
import { Ally, type AllyPlan } from './ally';
import { Hunter, type HuntWorld, type Target } from './hunter';
import { seeded } from './peace';
import type { PlaneType } from './planes';
import type { City, Landmark } from './scenery/city';
import { Mason, town, townMat } from './scenery/mason';
import { Limbs, Walker, dials, hoodGeometry, machineMat, mantaGeometry, rayGeometry, type Dials } from './scenery/martian';
import { haze } from './scenery/sparks';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/**
 * World Against the Martians: what the battle for any city is made of. Cylinders that fall, machines that walk and
 * machines that fly, the heat-ray, black smoke, friends, crates, and what is left of the city at the end. Each city
 * has a `Plan`: its acts, its weather, who has to be covered, and what comes last.
 */

const { PI, abs, asin, atan2, cos, exp, floor, hypot, max, min, random, sign, sin } = Math;
const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const A = V(), B = V(), C = V(), D = V(), UP = V(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), ONE = V(1, 1, 1), FRONT = V(0, 0, -1), C1 = new THREE.Color(), C2 = new THREE.Color();
export const mixed = (a: number, b: number, t: number): number => C1.setHex(a).lerp(C2.setHex(b), t).getHex();

const GREEN = 0x7dff8a, HOT = 0xa8ff7c;

/** A heat-ray: it gathers itself for a moment, and then it is drawn across whatever it is meant for. `k` is less than 0 for the small ones. */
export interface Ray { mesh: THREE.Mesh; from: V3; dir: V3; state: 'idle' | 'charge' | 'fire'; t: number; /** What it is drawn across, and which way. */ aim: V3; across: V3; prey: 'me' | 'ship' | Landmark | 'town'; next: number; k: number }
interface Tripod { walk: Walker; hood: THREE.Mesh; d: Dials; ray: Ray; target: Target; state: 'rise' | 'hunt' | 'fall' | 'wreck'; t: number; goal: Landmark | 'ship'; smoke: number; slot: number }
interface Manta { at: V3; fwd: V3; roll: number; speed: number; state: 'hunt' | 'break' | 'roam' | 'fall'; t: number; way: V3; next: number; burst: number; flash: number; target: Target }
interface Cylinder { from: V3; to: V3; t: number; long: number; target: Target; then: (at: V3) => void; landed: boolean }
interface Cloud { at: V3; t: number; r: number; next: number }
interface Crate { mesh: THREE.Group; at: V3; gone: boolean }
interface Mate { mesh: THREE.Group; at: V3; fwd: V3; roll: number; next: number; seed: number }

/** What comes last. */
export interface Boss {
  /** It is there, and can be run into; it is falling; it is over. */
  readonly up: boolean; readonly dying: boolean;
  /** Its middle, and how far to stay away from that. */
  readonly hub: V3; readonly girth: number;
  /** What has to be shot last, and whether that is only to be seen from below. */
  readonly core: Target; readonly under: boolean;
  readonly rays: readonly Ray[];
  start(): void;
  run(dt: number): void;
  /** What of it is solid: how deep a ball is in it, if that is more than `deep`, and the way out. */
  solid(p: V3, r: number, out: V3, deep: number): number;
  armour(p: V3, from: V3): boolean;
  text(): string;
  /** Lines on the radar, or on the screen. */
  part?(): void;
}
export interface Act { sign: string; name: string; say: string; begin(w: War): void; /** In this one somebody has to be covered. */ escort?: boolean }
export interface Sky { top: number; mid: number; hor: number; haze: number; near: number; far: number; sun: number; sunColor: number; hemi: number; above: number; below: number; night: number; glow: number }
export interface Plan {
  seed: string;
  /** What it is called, how one comes in, and what the last words are. */
  place: string; hello: string; bells: string;
  city(rnd: () => number): City;
  /** The last of them is for the boss. */
  acts: readonly Act[];
  boss(w: War): Boss;
  ally?(w: War): AllyPlan;
  /** Where those go whose ship has gone. */
  then: string;
  mates: PlaneType;
  walker?: { tall: number; hood: number; out: number; legs?: number; thick?: number; name: string; look?(): THREE.BufferGeometry };
  flyer?: Flyers;
  /** From the first act to the last. */
  sky: readonly [Sky, Sky];
  lit: readonly [number, number]; lamp?: readonly [number, number]; snow?: number; /** How light the walls are; London's, with its soot, are 1. */ bright?: number;
  beams?: boolean;
  /** Longer pauses between the rays that are meant for whoever flies, or shorter ones. */
  mercy?: number;
  /** Fireworks, bells: whatever else happens in this city. */
  tick?(w: War, dt: number): void;
  chimney?: number;
}
export interface Flyers { name: string; look?(): THREE.BufferGeometry; r?: number; /** How tightly it turns, how far it leans, and how fast it spins. */ agile?: number; bank?: number; spin?: number; trail?: number }

export class War extends Hunter {
  readonly scene: { readonly root: THREE.Group };
  readonly city: City;
  act = -1; private between = 2.2; actTime = 0; private left = 0;
  tripods: Tripod[] = []; mantas: Manta[] = []; private cylinders: Cylinder[] = []; private clouds: Cloud[] = []; private crates: Crate[] = []; private mates: Mate[] = []; private craters: THREE.Mesh[] = [];
  private later: { at: number; run: () => void }[] = [];
  readonly limbs = new Limbs(40);
  private swarm: THREE.InstancedMesh;
  readonly ally: Ally | null;
  readonly boss: Boss;
  scorched = 0; private choking = 0; private breath = 0; private nextFlak = 0; private nextAtMe = 0; private lastKill = -99; private row = 0; dusk = 0; private warned = 0;
  private killed = { tripods: 0, mantas: 0 };
  readonly last: number;
  private walker: NonNullable<Plan['walker']>; private flyer: Flyers;
  private ray = rayGeometry();

  constructor(world: HuntWorld, readonly plan: Plan) {
    super(world);
    const city = (this.city = plan.city(seeded(plan.seed))), root = city.root, w = (this.walker = plan.walker ?? { tall: 58, hood: 13, out: 27, name: 'TRIPOD' });
    this.flyer = plan.flyer ?? { name: 'FLYING MACHINE' }; this.last = plan.acts.length - 1;
    if (city.hilly) this.floor = (x, z) => city.ground(x, z);
    this.scene = { root };
    root.add(this.puffs.mesh, this.lines.mesh, this.limbs.root);
    const hood = w.look?.() ?? hoodGeometry(false);
    for (let i = 0; i < 5; i++) { const d = dials(3.2), t: Tripod = { walk: new Walker(w.tall, w.hood, w.out, w.legs ?? 3, w.thick ?? 1.5), hood: this.machine(hood, d, w.hood), d, ray: this.makeRay(d, w.hood, -1), state: 'wreck', t: 99, goal: city.landmarks[0], smoke: 0, slot: i, target: this.aim(w.name, 12, 42, true, (n, at) => this.hurtTripod(t, n, at)) }; t.target.alive = false; this.tripods.push(t); }
    this.swarm = new THREE.InstancedMesh(this.flyer.look?.() ?? mantaGeometry(), machineMat(dials(0.9)), 16);
    this.swarm.castShadow = true; this.swarm.frustumCulled = false; root.add(this.swarm);
    this.boss = plan.boss(this);
    const a = plan.ally?.(this); this.ally = a ? new Ally(this, a) : null; if (a) root.add(a.mesh);
    for (const h of city.holders) { const t = this.aim('GAS', h.r * 0.8, 12, false, (n, at) => { if ((t.hp -= n) > 0) return; t.alive = false; this.gas(h, at); }); t.at.copy(h.at); t.keg = true; }
    const { at, to, mates } = city.start, go = mates ? V(0, 0, -1) : A.copy(to).setY(0).normalize().clone();
    for (let i = 0; i < 2; i++) { const m = world.craft(i); root.add(m); this.mates.push({ mesh: m, at: mates?.[i].clone() ?? V(at.x - go.z * (i ? 34 : -34) - go.x * (80 + i * 16), at.y + 18, at.z + go.x * (i ? 34 : -34) - go.z * (80 + i * 16)), fwd: go.clone(), roll: 0, next: 0, seed: i * 3.1 }); }
    world.at.copy(at);
    this.face(A.copy(to).normalize());
    this.look.yaw = this.yaw;
    this.top(0, 0);
    town.uSnow.value = plan.snow ?? 0; town.uBright.value = plan.bright ?? 1;
  }

  /** The propellers of the two friends are painted anew every time, and nobody else lets go of them. */
  part(): void { this.boss.part?.(); town.uSnow.value = 0; town.uLamp.value = town.uBright.value = 1; for (const m of this.mates) m.mesh.traverse((o) => { if (o instanceof THREE.Mesh) for (const q of [o.material].flat()) (q as THREE.MeshStandardMaterial).map?.dispose(); }); }

  aim(name: string, r: number, hp: number, big: boolean, hit: Target['hit']): Target { const t: Target = { at: V(), vel: V(), r, name, hp, max: hp, alive: true, big, hit }; this.targets.push(t); return t; }
  /** Some part of a machine, which is not there yet. */
  machine(g: THREE.BufferGeometry, d: Dials, r = 1): THREE.Mesh { const m = new THREE.Mesh(g, machineMat(d)); m.scale.setScalar(r); m.castShadow = true; m.visible = false; this.city.root.add(m); return m; }
  makeRay(d: Dials, r: number, k: number): Ray { return { mesh: this.machine(this.ray, d, r), from: V(), dir: V(0, 0, -1), state: 'idle', t: 0, aim: V(), across: V(), prey: 'me', next: 0, k }; }
  landmark(id: string): Landmark { return this.city.landmarks.find((l) => l.id === id)!; }
  soon(wait: number, run: () => void): void { this.later.push({ at: this.time + wait, run }); }
  get escort(): boolean { return !!this.plan.acts[this.act]?.escort; }

  // -------------------------------------------------------------- what Hunter asks

  protected get roof(): number { return this.city.roof; }
  protected top(x: number, z: number, under?: number): number { return this.city.top(x, z, under); }
  protected back(p: V3): V3 | null { const r = this.city.reach; return !this.done && (abs(p.x) > r.x || abs(p.z) > r.z || p.y > r.top) ? A.set(clamp(p.x, -700, 700), 190, clamp(p.z, -900, 900)).clone() : null; }
  protected solid(p: V3, r: number, out: V3): number {
    let deep = this.city.hit(p, r, out); const H = this.walker.hood;
    const bone = (a: V3, b: V3, thick: number): void => { A.subVectors(b, a); const t = clamp(B.subVectors(p, a).dot(A) / A.lengthSq(), 0, 1); B.addScaledVector(A, -t); const d = B.length(), q = thick + r - d; if (q > deep) { deep = q; out.copy(B).divideScalar(d || 1); } };
    for (const t of this.tripods) if (t.hood.visible && hypot(t.walk.at.x - p.x, t.walk.at.z - p.z) < 90) { for (const [a, b] of t.walk.bones) bone(a, b, 1.3); const d = B.subVectors(p, t.walk.hood).length(), q = H * 0.9 + r - d; if (q > deep) { deep = q; out.copy(B).divideScalar(d || 1); } }
    if (this.boss.up) deep = this.boss.solid(p, r, out, deep);
    for (const b of this.city.balloons) { if (b.gone || hypot(b.at.x - p.x, b.at.z - p.z) > 14) continue; bone(b.at, b.foot, 0.3); if (b.at.distanceTo(p) < 8 + r) { b.gone = true; b.mesh.visible = false; this.blast(b.at, 1.3); deep = 1; out.set(0, 1, 0); } }
    return deep;
  }
  protected armour(p: V3, from: V3): boolean { return this.boss.up && this.boss.armour(p, from); }

  // -------------------------------------------------------------- the city, and what is left of it

  /** In hundredths. */
  get share(): number { let all = 0, have = 0; for (const l of this.city.landmarks) { all += l.worth; have += l.worth * l.whole; } return clamp(Math.round((100 * have) / all - this.scorched), 0, 100); }
  gauge(): { label: string; share: number; value: string } { const n = this.share; return { label: this.plan.place, share: n / 100, value: `${n}%` }; }
  text(_have: number, marks: readonly number[]): string {
    const n = this.share, { plan, last } = this, a = plan.acts[max(0, this.act)], medal = n >= marks[2] ? '🥇' : n >= marks[1] ? '🥈' : '🥉';
    const what = this.done ? `${plan.place} STANDS` : this.act < 0 ? plan.hello : this.between > 0 && this.act < last && !this.left ? 'CLEAR, FOR NOW' : this.act === last ? this.boss.text() : `${this.left} LEFT`;
    return `${a.sign} ${max(1, this.act + 1)}/${last + 1} ${this.act < 0 ? plan.place : a.name} · ${what} · ${medal} ${n}%`;
  }
  harm(l: Landmark, much: number): void {
    const was = l.whole; l.whole = max(0, l.whole - much); l.char.value = (1 - l.whole) * 0.95; if (was === 1) l.when.value = this.time; else l.when.value = max(l.when.value, this.time - 12);
    const g = this.city.ground(l.at.x, l.at.z);
    for (const [k, t] of [[0.66, 'IS BURNING'], [0.33, 'IS NEARLY GONE'], [0.001, 'IS LOST']] as const) if (was > k && l.whole <= k) { this.world.say(`🔥 ${l.name} ${t}`); for (let i = 0; i < 2; i++) this.blaze(V(l.at.x + (random() - 0.5) * l.r * 0.7, g + 22 + random() * max(16, (l.at.y - 45) * 1.3), l.at.z + (random() - 0.5) * l.r * 0.7), 9 + random() * 5, 60); }
    if (this.share <= 0 && !this.done) this.world.fail(`${this.plan.place} HAS FALLEN`);
  }
  scorch(x: number, z: number, down = false): void { const l = this.city.lotAt(x, z, 48); if (!l || !this.city.burn(l, this.time, down)) return; this.scorched += 0.14; this.blaze(V(l.x + (random() - 0.5) * 30, l.h * 0.8, l.z + (random() - 0.5) * 20), 7 + random() * 4, 26 + random() * 14); }
  private gas(h: City['holders'][number], at: V3): void {
    h.gone = true; h.mesh.visible = false; h.solid.off = true;
    this.blast(h.at.clone(), 4.2, 165, 46); const y = h.solid.y0;
    for (let i = 0; i < 6; i++) { const a = i * 1.05; this.soon(0.12 * i, () => this.blast(V(h.at.x + sin(a) * 30, y + 20 + i * 9, h.at.z + cos(a) * 30), 1.8)); this.scorch(h.at.x + sin(a) * 66, h.at.z + cos(a) * 66); }
    this.blaze(V(h.at.x, y + 4, h.at.z), 16, 50);
    if (at.distanceTo(this.world.at) < 1e5) this.world.say('💥 THE GASWORKS!');
  }

  // -------------------------------------------------------------- the order of things

  protected stir(dt: number): void {
    const w = this.world, { plan } = this;
    for (const l of this.later.filter((q) => q.at <= this.time)) l.run();
    this.later = this.later.filter((q) => q.at > this.time);
    this.city.update(dt, this.time);
    this.actTime += dt;
    if (!this.done) this.play(dt);
    for (const c of this.cylinders) this.fall(c, dt);
    this.cylinders = this.cylinders.filter((c) => !c.landed);
    this.limbs.clear();
    for (const t of this.tripods) this.runTripod(t, dt);
    this.boss.run(dt);
    this.limbs.done();
    this.runMantas(dt); this.runMates(dt); this.ally?.run(dt); plan.tick?.(this, dt); this.runClouds(dt); this.runCrates(dt); this.lightUp(dt);
    for (const c of this.city.chimneys) if (random() < dt * 1.1 && c.distanceTo(w.at) < 1500) this.puffs.add('smoke', c.x, c.y, c.z, 3, 6, 0, 9, 4, 24, plan.chimney ?? 0x6a625a, 0.1);
    this.dusk = damp(this.dusk, [0, 0, 0.15, 0.45, 0.75, 1][this.act + 1], 0.12, dt);
    const on = (v: readonly [number, number]): number => lerp(v[0], v[1], this.dusk);
    town.uLit.value = on(plan.lit); town.uLamp.value = on(plan.lamp ?? [1, 1]); town.uWeed.value = clamp((this.act + this.actTime / 60) / 4, 0, 1);
  }

  private play(dt: number): void {
    if (this.between > 0) { if ((this.between -= dt) <= 0) this.begin(++this.act); return; }
    if (this.act === this.last) return;
    this.left = this.tripods.filter((t) => t.state === 'rise' || t.state === 'hunt').length + this.mantas.filter((m) => m.state !== 'fall').length + this.cylinders.length + this.coming;
    if (this.left || this.actTime < 4) return;
    // A breath of air, and something from home.
    if (this.escort && this.ally?.here) this.world.earn(2000, `${this.ally.plan.won}  +2000`, 'ships'); else this.world.earn(500, `✔ ${this.plan.acts[this.act].name}: WON  +500`, '');
    if (this.world.mend()) this.mended();
    this.world.bar(null, 0);
    this.world.sound('jackpot', 0);
    this.between = 6.5;
    this.drop();
  }
  /** What has been sent and is not here yet: an act is not over while there is any. */
  coming = 0;

  private begin(act: number): void {
    const a = this.plan.acts[act];
    this.actTime = 0;
    this.world.say(a.say); this.world.sound('alarm', 0);
    a.begin(this);
    if (act === this.last) this.boss.start();
  }
  /** A cylinder, and one that walks out of it. */
  send(wait: number, x: number, z: number, goal: string, smoke = false): void { this.coming++; this.soon(wait, () => { this.coming--; this.cylinder(V(x, 0, z), (at) => this.land(at, goal === 'ship' ? goal : this.landmark(goal), smoke)); }); }
  /** So many that fly. */
  wing(wait: number, n: number, x: number, y: number, z: number): void { this.coming += n; this.soon(wait, () => { this.coming -= n; for (let i = 0; i < n; i++) this.hatch(V(x + (i - n / 2) * 32, y + abs(i - n / 2) * 9, z + abs(i - n / 2) * 20)); }); }

  // -------------------------------------------------------------- what comes down from the sky

  cylinder(to: V3, then: (at: V3) => void): void {
    to.y = this.city.ground(to.x, to.z);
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
    const wet = this.city.wet(c.to.x, c.to.z), at = c.to.clone().setY(c.to.y + 3);
    this.blast(at, 4); this.light(at, 420, GREEN, 4, 0.7); this.jolt(0.7 * exp(-at.distanceTo(this.world.at) / 700));
    this.burst(wet ? 'spray' : 'smoke', at, 34, 60, 2.6, 8, wet ? 26 : 46, wet ? 0xa9bcc0 : 0x6b5f50, wet ? 0.3 : 1.6, wet ? 62 : 16);
    if (!wet) {
      const k = new Mason().coat('street', 0x3b3129).turned(0, -1, 0, [[0, 1.5], [15, 2], [22, 6.5], [27, 5.5], [46, 0]], 26).coat('lamp', 0x3d8f4c).turned(0, -1, 0, [[11, 2.2], [0, 2.3]], 18), m = new THREE.Mesh(k.geometry(), townMat()); m.receiveShadow = true; m.position.copy(c.to); this.city.root.add(m); this.craters.push(m);
      for (let i = 0; i < 7; i++) this.scorch(c.to.x + sin(i * 0.9) * 62, c.to.z + cos(i * 0.9) * 62, i % 2 === 0);
    }
    this.coming++;
    this.later.push({ at: this.time + 1.6, run: () => { this.coming--; c.then(c.to); } });
  }

  land(at: V3, goal: Tripod['goal'], smoke: boolean): void {
    const t = this.tripods.filter((q) => q.state === 'wreck').sort((a, b) => b.t - a.t)[0];
    if (!t) return;
    Object.assign(t, { state: 'rise', t: 0, goal, smoke: smoke ? this.time + 9 : Infinity });
    const to = this.spot(t); t.walk.place(at.x, at.z, atan2(-(to.x - at.x), -(to.z - at.z)), this.city.ground(at.x, at.z)); t.walk.risen = 0.02;
    t.d.uPower.value = 1; t.d.uHurt.value = 0; t.hood.visible = t.ray.mesh.visible = true;
    Object.assign(t.target, { alive: true, shut: true, hp: smoke ? 50 : 42, max: smoke ? 50 : 42, name: smoke ? 'SMOKE THROWER' : this.walker.name });
    Object.assign(t.ray, { state: 'idle', next: this.time + 6 });
    this.world.sound('howl', exp(-at.distanceTo(this.world.at) / 900));
  }

  // -------------------------------------------------------------- the ones that walk

  /** Where it wants to stand. */
  private spot(t: Tripod): V3 {
    const { ally, city } = this;
    if (t.goal === 'ship') return ally!.plan.flank(ally!.here ? ally!.s : ally!.plan.from, t.slot, A);
    const g = t.goal, far = g.r + 75; let a = t.slot * 1.9 + 0.6;
    if (city.roof > 130) for (let i = 0; i < 12 && city.top(g.at.x + sin(a) * far, g.at.z + cos(a) * far) > this.walker.tall * 0.7; i++) a += 0.5;
    return A.set(g.at.x + sin(a) * far, 0, g.at.z + cos(a) * far);
  }
  private runTripod(t: Tripod, dt: number): void {
    const { walk } = t, me = this.world.at;
    t.t += dt;
    if (!t.hood.visible) return;
    t.d.uFlash.value = max(0, t.d.uFlash.value - dt * 7);
    if (t.state === 'rise') {
      walk.risen = smoothstep(t.t, 0, 3.6) * 0.98 + 0.02; t.target.shut = walk.risen < 0.45;
      if (random() < dt * 20) this.puffs.add('smoke', walk.at.x + (random() - 0.5) * 30, walk.at.y + 4, walk.at.z + (random() - 0.5) * 30, 0, 9, 0, 2.5, 6, 22, 0x6f9a78, 1);
      if (t.t > 3.7) t.state = 'hunt';
    } else if (t.state === 'hunt') {
      if (t.goal !== 'ship' && t.goal.whole <= 0) t.goal = this.city.landmarks.filter((l) => l.worth && l.whole > 0).sort((a, b) => a.at.distanceTo(walk.at) - b.at.distanceTo(walk.at))[0] ?? t.goal;
      if (t.goal === 'ship' && !this.ally?.here) t.goal = this.landmark(this.plan.then);
      const to = this.spot(t), dx = to.x - walk.at.x, dz = to.z - walk.at.z, d = hypot(dx, dz), v = (t.ray.state === 'idle' ? 15 : 3) * clamp(d / 30, 0, 1);
      const [ex, ez] = this.round(walk, dx / (d || 1), dz / (d || 1), d);
      walk.vel.x = damp(walk.vel.x, d > 4 ? ex * v : 0, 1.2, dt); walk.vel.z = damp(walk.vel.z, d > 4 ? ez * v : 0, 1.2, dt);
      const face = t.ray.state !== 'idle' ? B.copy(t.ray.aim) : d > 40 ? B.copy(to) : B.copy(t.goal === 'ship' ? this.ally!.at : t.goal.at), yaw = atan2(-(face.x - walk.at.x), -(face.z - walk.at.z));
      walk.yaw += clamp(Math.atan2(sin(yaw - walk.yaw), cos(yaw - walk.yaw)), -0.9 * dt, 0.9 * dt);
      if (this.time > t.smoke) { t.smoke = this.time + 7.5; this.throwSmoke(walk.hood); }
      if (t.ray.state === 'idle' && this.time > t.ray.next) this.choose(t.ray, walk.hood, t.goal);
    } else if (t.state === 'fall') {
      walk.fallen = min(1, t.t / 3);
      if (random() < dt * 9) this.blast(A.copy(walk.hood).add(V((random() - 0.5) * 16, (random() - 0.5) * 9, (random() - 0.5) * 16)).clone(), 0.7);
      if (walk.fallen >= 1) { t.state = 'wreck'; t.t = 0; const p = walk.hood.clone(), wet = this.city.wet(p.x, p.z); this.blast(p, 3.2); this.burst(wet ? 'spray' : 'smoke', p, 26, 38, 3, 9, 40, wet ? 0xa9bcc0 : 0x8a7a66, 1.1, wet ? 40 : 8); this.jolt(0.5 * exp(-p.distanceTo(me) / 400)); this.blaze(p.setY(this.city.level(p.x, p.z) + 6), 9, 30); if (!wet) for (let i = 0; i < 3; i++) this.scorch(p.x + (random() - 0.5) * 50, p.z + (random() - 0.5) * 50, true); }
    }
    walk.step(dt, (x, z) => this.city.top(x, z), (at) => this.thud(at, 1), this.floor);
    walk.bend(this.limbs.add);
    t.hood.position.copy(walk.hood); t.hood.quaternion.copy(walk.tilt);
    t.target.at.copy(walk.hood).add(A.set(0, 2, 0)); t.target.vel.copy(walk.vel);
    this.runRay(t.ray, dt, A.set(0, -0.22, -1.02).multiplyScalar(this.walker.hood).applyQuaternion(walk.tilt).add(walk.hood), walk.tilt, this.walker.hood, t.state === 'hunt', t.d);
  }
  thud(at: V3, k: number): void { const d = at.distanceTo(this.world.at), wet = this.city.wet(at.x, at.z); this.world.sound('thud', k * exp(-d / 260)); if (d < 180 * k) this.jolt(0.24 * k * (1 - d / (180 * k))); if (d < 1100) this.burst(wet ? 'spray' : 'smoke', wet ? at.clone().setY(-2) : at, wet ? 9 : 6, 13 * k, 1.3, 3 * k, 12 * k, wet ? 0xa9bcc0 : 0x8a7a66, 1.2, wet ? 18 * k : 3); if (!wet && random() < 0.3 * k) this.scorch(at.x, at.z, k > 1); }

  private hurtTripod(t: Tripod, n: number, at: V3): void {
    const g = t.target; g.hp -= n; t.d.uFlash.value = 1; t.d.uHurt.value = clamp(1.25 - (g.hp / g.max) * 1.5, 0, 1);
    if (t.ray.state === 'charge' && n > 5) { t.ray.state = 'idle'; t.ray.next = this.time + 2.5; }
    if (g.hp > 0) return;
    g.alive = false; t.state = 'fall'; t.t = 0; t.d.uPower.value = 0.05; t.ray.state = 'idle';
    t.walk.topple(t.walk.hood.x - at.x + this.fwd.x * 20, t.walk.hood.z - at.z + this.fwd.z * 20);
    this.blast(t.walk.hood.clone(), 2.6); this.world.sound('howl', 0.9);
    this.killed.tripods++; this.world.earn(1000, this.killed.tripods % 2 ? `💥 ${this.walker.name} DOWN  +1000` : '💥 THERE GOES ANOTHER  +1000', 'tripods');
    if (this.killed.tripods % 2 === 0) this.drop();
  }

  private floor: ((x: number, z: number) => number) | undefined;
  /** Round whatever is too high to step over. */
  private round(w: Walker, x: number, z: number, d: number): [number, number] {
    if (this.city.roof <= 130 || d < 30) return [x, z];
    for (const a of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2]) { const c = cos(a), s = sin(a), ex = x * c + z * s, ez = z * c - x * s; if (this.city.top(w.at.x + ex * 46, w.at.z + ez * 46) < this.walker.tall * 0.75 + w.at.y) return [ex, ez]; }
    return [x, z];
  }

  // -------------------------------------------------------------- the heat-ray

  choose(r: Ray, from: V3, goal: Tripod['goal']): void {
    const me = this.world.at, far = from.distanceTo(me), ship = this.ally;
    const near = goal !== 'ship' && goal.whole > 0 && hypot(goal.at.x - from.x, goal.at.z - from.z) < goal.r + 130, boat = goal === 'ship' && !!ship?.here && from.distanceTo(ship.at) < 430;
    // One at a time, and not without a pause: whoever flies has to be able to see where it comes from.
    const mine = this.time > this.nextAtMe;
    if (!this.done && mine && far < 560 && me.y > from.y - 62 && random() < (near || boat ? 0.5 : 0.85)) r.prey = 'me'; else if (boat) r.prey = 'ship'; else if (near) r.prey = goal; else if (random() < 0.5) r.prey = 'town'; else { r.next = this.time + 1.4; return; }
    const g = this.city;
    if (r.prey === 'town') { const a = random() * PI * 2; r.aim.set(from.x + sin(a) * 210, 0, from.z + cos(a) * 210); r.aim.y = g.ground(r.aim.x, r.aim.z) + 4; } else if (r.prey === 'ship') r.aim.copy(ship!.at).setY(ship!.at.y - 4); else if (r.prey !== 'me') { const q = r.prey; r.aim.set(q.at.x + (random() - 0.5) * q.r * 0.6, g.ground(q.at.x, q.at.z) + 8 + random() * (q.at.y > 45 ? q.at.y : 22), q.at.z + (random() - 0.5) * q.r * 0.6); }
    if (r.prey === 'me') this.nextAtMe = this.time + (this.act === this.last ? 6 : 7 - 0.5 * this.act) * (this.plan.mercy ?? 1);
    r.state = 'charge'; r.t = 0;
    this.world.sound('zap', 0.7 * exp(-far / 420));
  }
  /** `mount` is where it sits; it turns by itself. */
  runRay(r: Ray, dt: number, mount: V3, tilt: THREE.Quaternion, size: number, alive: boolean, d: Dials): void {
    const me = this.world.at; r.t += dt;
    r.mesh.position.copy(mount); const great = r.k >= 0;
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
    if (r.state !== 'fire') { if (alive && r.k <= 0) d.uPower.value = damp(d.uPower.value, 1, 3, dt); return; }
    const fire = 1.35, mine = r.prey === 'me', s = mine ? lerp(-0.1, 0.17, r.t / 1.1) : lerp(-0.13, 0.13, r.t / fire);
    r.dir.copy(r.aim).addScaledVector(r.across, s).sub(r.from).normalize();
    // As far as it gets.
    let l = 20; const e = C; for (; l < 1100; l += 14) { e.copy(r.from).addScaledVector(r.dir, l); if (e.y < this.city.roof && e.y < this.city.top(e.x, e.z, e.y)) break; }
    e.copy(r.from).addScaledVector(r.dir, l);
    const w = (great ? 3.4 : 2.1) * min(1, r.t * 9) * min(1, (fire - r.t) * 6) * (0.9 + 0.2 * random());
    this.lines.add('ray', r.from, e, w * 0.8, w * 1.25, HOT, 1.7);
    this.puffs.add('glow', r.from.x, r.from.y, r.from.z, 0, 0, 0, 0.06, size * 1.6, size, HOT);
    if (!this.done && l > 0) { A.subVectors(me, r.from); const t = clamp(A.dot(r.dir), 0, l); if (A.addScaledVector(r.dir, -t).length() < 2.6 + w * 0.7) this.wound(true); }
    if (l < 1090) {
      this.light(e, 130, 0xd8ff8a, 0.9, 9);
      if (random() < dt * 40) this.puffs.add('fire', e.x, e.y + 2, e.z, (random() - 0.5) * 18, 12 + random() * 14, (random() - 0.5) * 18, 0.9, 7, 16, 0xffa040, 1);
      if (random() < dt * 30) this.puffs.add('spark', e.x, e.y + 1, e.z, (random() - 0.5) * 60, random() * 50, (random() - 0.5) * 60, 0.8, 1.6, 0.2, 0xffe08a);
      const wet = this.city.wet(e.x, e.z) && e.y < 4;
      if (wet) { if (random() < dt * 24) this.puffs.add('smoke', e.x, 0, e.z, 0, 16, 0, 2.4, 6, 30, 0xc9d2d0, 0.7); } else if (random() < dt * 4) this.scorch(e.x, e.z);
    }
    if (typeof r.prey === 'object') this.harm(r.prey, dt * (great ? 0.06 : 0.046));
    if (r.prey === 'ship' && this.ally?.here) this.ally.hurt(dt * (this.ally.plan.frail ?? 9.5));
    if (r.t > fire) { r.state = 'idle'; r.next = this.time + (r.k > 0 ? 2.2 : 2.5) + random() * 2.2; }
  }

  // -------------------------------------------------------------- the ones that fly

  hatch(at: V3, out?: V3): void {
    if (this.mantas.length >= 16) return;
    const m: Manta = { at: at.clone(), fwd: out?.clone() ?? A.subVectors(this.world.at, at).normalize().clone(), roll: 0, speed: 60, state: out ? 'break' : 'hunt', t: 0, way: out?.clone() ?? V(0, 0, 1), next: this.time + 2 + random() * 2, burst: 0, flash: 0, target: this.aim(this.flyer.name, this.flyer.r ?? 6.4, 5, false, (n) => this.hurtManta(m, n)) };
    m.target.at = m.at; this.mantas.push(m);
  }
  hurtManta(m: Manta, n: number): void {
    m.target.hp -= n; m.flash = 1;
    if (m.target.hp > 0) return;
    m.target.alive = false; m.state = 'fall'; m.t = 0; this.blast(m.at.clone(), 1);
    this.killed.mantas++; this.row = this.time - this.lastKill < 5 ? this.row + 1 : 1; this.lastKill = this.time;
    const worth = 200 * min(5, this.row); this.world.earn(worth, this.row > 1 && !this.boss.dying ? `🔥 ${['TWO', 'THREE', 'FOUR', 'FIVE'][this.row - 2] ?? this.row} IN A ROW  +${worth}` : null, 'mantas');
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
        if (m.at.y < this.city.top(m.at.x, m.at.z, m.at.y) + 2 || m.t > 7) { this.blast(m.at.clone(), 1.7); this.scorch(m.at.x, m.at.z); m.t = 99; }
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
      if (this.city.roof > 130) this.past(m.at, m.fwd, want);
      for (const o of this.mantas) if (o !== m && o.at.distanceToSquared(m.at) < 900) want.addScaledVector(B.subVectors(m.at, o.at).normalize(), 0.5);
      if (this.boss.up && B.subVectors(m.at, this.boss.hub).length() < this.boss.girth) want.addScaledVector(B.normalize(), 1.1);
      want.normalize();
      const turn = Math.acos(clamp(want.dot(m.fwd), -1, 1)), side = m.fwd.z * want.x - m.fwd.x * want.z;
      if (turn > 1e-3) { if (turn > 3) want.x += 0.3; m.fwd.lerp(want, min(1, ((m.state === 'break' ? 1.5 : 1.15) * (this.flyer.agile ?? 1) * dt) / turn)).normalize(); }
      m.roll = damp(m.roll, clamp(side * 2.2, -1.25, 1.25) * (this.flyer.bank ?? 1), 3, dt); m.speed = damp(m.speed, d > 500 ? 84 : m.state === 'break' ? 66 : 54, 1, dt);
      m.at.addScaledVector(m.fwd, m.speed * dt); m.target.vel.copy(m.fwd).multiplyScalar(m.speed);
      if (random() < dt * 16) this.puffs.add('glow', m.at.x - m.fwd.x * 5, m.at.y - m.fwd.y * 5, m.at.z - m.fwd.z * 5, 0, 0, 0, 0.5, 3, 1, this.flyer.trail ?? 0x3fae52);
    });
    for (const m of this.mantas) if (m.t >= 99) this.targets.splice(this.targets.indexOf(m.target), 1);
    this.mantas = this.mantas.filter((m) => m.t < 99);
    this.mantas.forEach((m, i) => { this.swarm.setMatrixAt(i, this.flyer.spin && m.state !== 'fall' ? pose(m.at, m.fwd.clone().applyAxisAngle(UP, this.time * this.flyer.spin), 0) : pose(m.at, m.fwd, m.roll)); this.swarm.setColorAt(i, C1.setRGB(1 + m.flash * 4, 1 + m.flash * 4, 1 + m.flash * 3)); });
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
      const low = this.city.top(m.at.x + m.fwd.x * 60, m.at.z + m.fwd.z * 60) + 26; if (m.at.y < low) want.y += 0.9; if (this.city.roof > 130) this.past(m.at, m.fwd, want); if (this.boss.up && B.subVectors(m.at, this.boss.hub).length() < this.boss.girth + 15) want.addScaledVector(B.normalize(), 1.2); if (m.at.distanceTo(me) < 24) want.addScaledVector(B.subVectors(m.at, me).normalize(), 0.8);
      want.normalize(); const side = m.fwd.z * want.x - m.fwd.x * want.z, turn = Math.acos(clamp(want.dot(m.fwd), -1, 1));
      if (turn > 1e-3) m.fwd.lerp(want, min(1, (1.05 * dt) / turn)).normalize(); m.roll = damp(m.roll, clamp(side * 2, -1.1, 1.1), 3, dt);
      m.at.addScaledVector(m.fwd, (to ? 52 : clamp(m.at.distanceTo(me) * 0.9, 40, 90)) * dt);
      if (to && near < 420 && turn < 0.12 && this.time > m.next) { m.next = this.time + 0.16 + (random() < 0.12 ? 1.3 : 0); this.bolt(A.copy(m.at).addScaledVector(m.fwd, 4), B.copy(m.fwd).lerp(want, 0.7).add(V((random() - 0.5) * 0.03, (random() - 0.5) * 0.03, (random() - 0.5) * 0.03)).normalize(), 430, true, 0.3); }
      m.mesh.position.copy(m.at); m.mesh.quaternion.setFromRotationMatrix(pose(m.at, m.fwd, m.roll)); (m.mesh.userData.spin as ((dt: number) => void) | undefined)?.(dt);
    });
  }

  /** Round a tall building rather than through it: the side that is more open. */
  private past(at: V3, fwd: V3, want: V3): void {
    const far = 75, high = (x: number, z: number): number => this.city.top(at.x + x * far, at.z + z * far); if (high(fwd.x, fwd.z) < at.y + 10) return;
    const s = 0.6, l = high(fwd.x + fwd.z * s, fwd.z - fwd.x * s), r = high(fwd.x - fwd.z * s, fwd.z + fwd.x * s), e = l < r ? 1 : -1; want.x += fwd.z * e * 1.4; want.z -= fwd.x * e * 1.4; want.y = min(want.y, 0.5);
  }

  // -------------------------------------------------------------- the black smoke, and what comes from home

  private throwSmoke(from: V3): void {
    const a = random() * PI * 2, to = V(from.x + sin(a) * (110 + random() * 120), 0, from.z + cos(a) * (110 + random() * 120)), T = 2.1; to.y = this.city.ground(to.x, to.z); this.world.sound('cannon', 0.5 * exp(-from.distanceTo(this.world.at) / 400));
    for (let i = 0; i < 16; i++) { const k = i / 15; this.later.push({ at: this.time + k * T, run: () => { const p = A.lerpVectors(from, to, k); p.y += sin(k * PI) * 70; this.puffs.add('smoke', p.x, p.y, p.z, 0, 0, 0, 1.6, 4, 9, 0x141414, 0.5); if (k === 1) { this.clouds.push({ at: to, t: 0, r: 20, next: 0 }); this.scorched += 0.5; } } }); }
  }
  private runClouds(dt: number): void {
    const me = this.world.at; let thick = 0;
    for (const c of this.clouds) {
      c.t += dt; c.r = min(86, 20 + c.t * 9);
      if (this.time > c.next && c.t < 20) { c.next = this.time + 0.3; const a = random() * 7, q = c.r * Math.sqrt(random()) * 0.8; this.puffs.add('smoke', c.at.x + sin(a) * q, c.at.y + 8 + random() * 22, c.at.z + cos(a) * q, sin(a) * 4, 0.4, cos(a) * 4, 9, 26, 62, 0x0c0c0e, 0.5); }
      const d = hypot(me.x - c.at.x, me.z - c.at.z); if (d < c.r && me.y < 46 + c.at.y) thick = max(thick, min(1, (1 - d / c.r) * 3) * min(1, (46 + c.at.y - me.y) / 10) * clamp(c.t, 0, 1));
    }
    this.clouds = this.clouds.filter((c) => c.t < 27);
    this.choking = damp(this.choking, thick, 3, dt); this.dim(this.choking * 0.8);
    this.breath = thick > 0.3 ? this.breath + dt : max(0, this.breath - dt * 2); if (this.breath > 1.5) { this.breath = 0; if (this.wound(true)) this.world.say('☠️ CLIMB OUT OF THE SMOKE!'); }
  }
  /** A crate on a parachute, where one comes by. */
  drop(): void {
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
      if (c.at.y < this.city.top(c.at.x, c.at.z, c.at.y) + 3) c.gone = true;
      if (c.gone) { this.city.root.remove(c.mesh); (c.mesh.children[0] as THREE.Mesh).geometry.dispose(); }
    }
    this.crates = this.crates.filter((c) => !c.gone);
  }
  protected extra(c: CanvasRenderingContext2D, at: (p: V3) => { x: number; y: number; ahead: boolean }, u: number): void {
    for (const k of this.crates) { const q = at(k.at); if (!q.ahead) continue; c.strokeStyle = c.fillStyle = '#6fa86a'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 16 * u, 0, 7); c.stroke(); c.fillText(`🔧 ${Math.round(k.at.distanceTo(this.world.at) / 10) * 10} m`, q.x, q.y - 22 * u); }
    for (const t of this.tripods) { if (t.ray.state !== 'fire' || typeof t.ray.prey !== 'object') continue; const l = t.ray.prey, q = at(A.copy(l.at).setY(l.at.y + 40)); if (!q.ahead) continue; c.fillStyle = '#f4f8fb'; c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 5; c.fillText(`🔥 ${l.name}  ${Math.round(l.whole * 100)}%`, q.x, q.y); c.shadowBlur = 0; }
  }

  /** It is over, and the city still stands. */
  win(): void {
    this.world.say(this.plan.bells);
    this.done = true; const w = this.world;
    for (let i = 0; i < 9; i++) this.soon(i * 0.55, () => w.sound('bell', [1, 0.7, 0.85][i % 3]));
    for (let i = 0; i < 16; i++) this.soon(i * 0.25, () => { const p = V(w.at.x + this.fwd.x * 420 + (random() - 0.5) * 420, max(190, w.at.y - 40) + random() * 160, w.at.z + this.fwd.z * 420 + (random() - 0.5) * 420), c = [0xffd88a, 0xff8a5a, 0x8ad0ff, 0x9dff9a][i % 4]; this.burst('glow', p, 54, 62, 2.4, 7, 3, c, 1.3); this.puffs.add('glow', p.x, p.y, p.z, 0, 0, 0, 0.3, 90, 120, c); this.light(p, 320, c, 1.6, 2.2); });
    w.earn(this.share * 50, null, ''); w.through();
  }

  // -------------------------------------------------------------- light, and the map

  private lightUp(dt: number): void {
    this.city.wires((a, b) => this.lines.add('cable', a, b, 0.16, 0.16, 0x15191c));
    if (this.plan.beams === false) return;
    const up = [...this.mantas.filter((m) => m.target.alive).map((m) => m.at), ...(this.boss.up ? [this.boss.hub] : []), ...this.tripods.filter((t) => t.target.alive).map((t) => t.walk.hood)], k = 0.35 + 0.65 * this.dusk;
    this.city.lamps.forEach((l, i) => {
      const near = up.length ? up[i % up.length] : null; if (near && near.distanceTo(l.at) < 900) A.subVectors(near, l.at).normalize(); else A.set(sin(this.time * 0.13 + l.seed) * 0.7, 1, cos(this.time * 0.11 + l.seed * 2) * 0.7).normalize();
      l.dir.lerp(A, min(1, dt * 0.9)).normalize(); this.lines.add('beam', l.at, B.copy(l.at).addScaledVector(l.dir, 820), 2.2, 34, 0xcfe0e6, 0.55 * k); this.lines.add('tracer', A.copy(l.at).addScaledVector(l.dir, -1), B.copy(l.at).addScaledVector(l.dir, 5), 4, 4, 0xe6f0f0, k);
    });
  }

  protected chartInner(c: CanvasRenderingContext2D, k: number): void {
    const p = this.world.at, at = (x: number, z: number): [number, number] => [(x - p.x) * k, (z - p.z) * k];
    this.city.chart(c, at, k);
    c.textAlign = 'center';
    for (const l of this.city.landmarks) if (l.worth) { c.fillStyle = l.whole > 0.66 ? '#a9c6dd' : l.whole > 0 ? '#e8a33d' : '#4a3a36'; c.beginPath(); c.arc(...at(l.at.x, l.at.z), clamp(l.r * k * 0.8, 5, 15), 0, 7); c.fill(); }
    if (this.ally?.here) { c.fillStyle = '#f4f8fb'; const [x, y] = at(this.ally.at.x, this.ally.at.z); c.fillRect(x - 4, y - 12, 8, 24); }
    c.fillStyle = '#6fa86a'; for (const q of this.crates) { const [x, y] = at(q.at.x, q.at.z); c.fillRect(x - 6, y - 6, 12, 12); }
    c.fillStyle = '#7fa8c9'; for (const m of this.mates) { c.beginPath(); c.arc(...at(m.at.x, m.at.z), 5, 0, 7); c.fill(); }
    for (const t of this.targets) { if (!t.alive || t.keg) continue; let [x, y] = at(t.at.x, t.at.z); const d = hypot(x, y), R = MAPR; if (d > R) { x *= R / d; y *= R / d; } c.fillStyle = t === this.lock ? '#e8a33d' : '#e05a48'; c.beginPath(); const s = t.big ? 10 : 7; c.moveTo(x, y - s); c.lineTo(x + s, y + s * 0.8); c.lineTo(x - s, y + s * 0.8); c.fill(); }
  }

  mood(): Mood {
    const k = this.dusk, [a, b] = this.plan.sky, c = (n: 'top' | 'mid' | 'hor' | 'haze' | 'sunColor' | 'above' | 'below'): number => mixed(a[n], b[n], k), l = (n: 'near' | 'far' | 'sun' | 'hemi' | 'night' | 'glow'): number => lerp(a[n], b[n], k);
    const m: Mood = { top: c('top'), mid: c('mid'), hor: c('hor'), haze: c('haze'), near: l('near'), far: l('far'), sun: l('sun'), sunColor: c('sunColor'), hemi: l('hemi'), above: c('above'), below: c('below'), night: l('night'), rain: 0, glow: l('glow'), clouds: false };
    town.uTopC.value.setHex(m.top); town.uMidC.value.setHex(m.mid); town.uHorC.value.setHex(m.hor);
    haze.uHazeC.value.setHex(m.haze!); haze.uHaze.value.set(m.near, m.far);
    return m;
  }
}
const MAPR = 150;

/** Something that flies, turned the way it goes and leaning by `roll`. */
export function pose(at: V3, fwd: V3, roll: number): THREE.Matrix4 { Q.setFromEuler(E.set(asin(clamp(fwd.y, -1, 1)), atan2(-fwd.x, -fwd.z), roll, 'YXZ')); return M.compose(at, Q, ONE); }
const E = new THREE.Euler();

/** A city as one of the strange levels; what counts is how much of it is left. */
export const war = (plan: Plan) => <R>(o: Oddity<R>): Twist<R> => {
  let c: War | null = null;
  const drop = (): void => { if (!c) return; c.close(); c.part(); o.world.bar(null, 0); o.world.drop(c.scene.root); c = o.cave = null; };
  return {
    begin: () => {
      const w = o.world;
      c = o.cave = new War({
        at: w.plane(), now: () => w.now(), hurt: () => w.hurt(), say: (t) => w.say(t), sound: (k, n) => w.sound(k, n), mend: () => w.mend(), puff: (at, color, size, life, vel = V()) => w.puff(at, color, size, life, vel), gem: () => { /* none here */ },
        earn: (n, t, tally) => w.earn(n, t, tally), bar: (n, h) => w.bar(n, h), craft: (i) => w.craft(plan.mates, i), fail: (why) => w.fail(why),
        through: () => { o.have = c!.share; o.end(o.medal(w.hits())); },
      }, plan);
      w.add(c.scene.root);
    },
    reset: drop,
    update: () => { if (c && !o.finished) o.have = c.share; },
    mood: () => c!.mood(),
    text: () => c!.text(o.have, o.strange!.marks),
  };
};
