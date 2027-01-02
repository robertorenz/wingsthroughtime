import * as THREE from 'three';
import { Game, OBJECTIVE_POOL, type Hud } from './game';
import { AGES, drawPlane, stageOf, type Age, type AgeId } from './ages';
import { BLUE_SKIES, MEDALS, PEACE_FLIGHTS, marksOf, type Medal } from './peace';
import { REAL_3D, RULES, SHOOTERS, STRANGE_SETS, STRANGE_SKIES, figure, strangeTerms } from './strange';
import { BATTLE_MISSIONS, GREAT_BATTLES, termsOf, type GreatBattle } from './battles';
import { CAMPAIGN, DAILY_SECONDS, MISSIONS, dailyFor, goalText, utcDay, type Mission } from './missions';
import {
  makePlane, makeFoe, ENEMY_FORMS, makeBlimp, makeBridge, makeFactory, makeTank,
  makeShip, makeDepot, makeAAGun, makeCar, makeBuilding, makeCastle, makeWindmill,
  makeBalloon, makeEnemyBomber, makeLocomotive, makeTrainCar, makeWarship,
  makeHangar, makeLighthouse, makeControlTower,
} from './models';
import { findPlanes } from './search';
import { ERAS, PLANES, PLANE_MAP, DEFAULT_PLANE, planesOf, isCivil, type PlaneDef, type PlaneType } from './planes';
import { isTrueSize, setTrueSize, SIZES } from './truesize';
import { PLANE_STYLES, getPlaneStyle, setPlaneStyle, type PlaneStyle } from './aircraft';
import { SPECIALS } from './specials';
import { HISTORY } from './history';
import { Turntable, thumbUrl } from './turntable';
import {
  loadScores, addScore, qualifies, best, fetchGlobalScores, fetchRank, remoteEnabled,
  loadDaily, addDaily, fetchDaily,
  type ScoreEntry,
} from './highscores';

const $ = (id: string) => document.getElementById(id)!;

const hud: Hud = {
  score: $('score'),
  lives: $('lives'),
  bombs: $('bombs'),
  special: $('special'),
  fuelbar: $('fuelbar'),
  fuellabel: $('fuellabel'),
  altlabel: $('altlabel'),
  altbar: $('altbar'),
  heatbar: $('heatbar'),
  altval: $('altval'),
  refuel: $('refuel'),
};

const game = new Game($('app'), hud);
// Dev console access for debugging/testing.
(window as unknown as { game: Game }).game = game;

const menuEl = $('menu');
const overEl = $('gameover');
const hudEl = $('hud');

// ---------------------------------------------------------------- career XP

let careerXp = Number(localStorage.getItem('bluemax-xp') ?? 0);
if (!Number.isFinite(careerXp) || careerXp < 0) careerXp = 0;

const unlocked = (id: PlaneType): boolean => (PLANE_MAP[id]?.xp ?? 0) <= careerXp;

// ---------------------------------------------------------------- plane selection

const LEGACY_PLANES: Record<string, PlaneType> = { mono: 'eindecker', bi: 'camel', tri: 'dr1' };
let stored = localStorage.getItem('bluemax-plane') ?? DEFAULT_PLANE;
stored = LEGACY_PLANES[stored] ?? stored;
let selectedPlane: PlaneType =
  PLANE_MAP[stored] && unlocked(stored) ? stored : DEFAULT_PLANE;

/** Planes whose recorded picture is missing, waiting to be drawn from the model itself. */
const undrawn: { img: HTMLImageElement; def: PlaneDef; style: PlaneStyle }[] = [];
let drawing = false;

/** Stand in a still picture for a missing recording (see scripts/thumbs.mjs), one per task so the menu stays responsive. */
function drawMissing(img: HTMLImageElement, def: PlaneDef): void {
  undrawn.push({ img, def, style: getPlaneStyle() });
  if (drawing) return;
  drawing = true;
  const table = new Turntable();
  const step = (): void => {
    const next = undrawn.shift();
    if (!next) {
      table.dispose();
      drawing = false;
      return;
    }
    if (next.img.isConnected) {
      table.load(next.def, next.style);
      table.draw();
      next.img.src = table.canvas.toDataURL();
    }
    setTimeout(step, 0);
  };
  setTimeout(step, 0);
}

// ---------------------------------------------------------------- scoring help

/** Every scoreable target, best first, with a builder for its 3D thumbnail. */
const SCORE_TABLE: { label: string; pts: number; build: () => THREE.Object3D }[] = [
  { label: 'Enemy Ace', pts: 500, build: () => makePlane(ENEMY_FORMS.tri, 0x8c1f1f, 0x1f1f22, 0xeed8d4).group },
  { label: 'Castle', pts: 400, build: makeCastle },
  { label: 'Bomber', pts: 350, build: () => makeEnemyBomber().group },
  { label: 'Heinkel He 111', pts: 350, build: () => makeFoe('he111').group },
  { label: 'Zeppelin', pts: 300, build: () => makeBlimp().group },
  { label: 'Warship', pts: 250, build: makeWarship },
  { label: 'Balloon', pts: 250, build: () => makeBalloon().group },
  { label: 'Locomotive', pts: 200, build: makeLocomotive },
  { label: 'Enemy Su-27', pts: 200, build: () => makeFoe('su27').group },
  { label: 'Enemy Eagle', pts: 200, build: () => makeFoe('f15').group },
  { label: 'Enemy MiG-21', pts: 180, build: () => makeFoe('mig21').group },
  { label: 'Enemy Phantom', pts: 180, build: () => makeFoe('f4').group },
  { label: 'Enemy MiG-15', pts: 160, build: () => makeFoe('mig15').group },
  { label: 'Enemy Sabre', pts: 160, build: () => makeFoe('f86').group },
  { label: 'Enemy Triplane', pts: 150, build: () => makePlane(ENEMY_FORMS.tri, 0x9c3b34, 0xd0685c, 0xeed8d4).group },
  { label: 'Bridge', pts: 150, build: makeBridge },
  { label: 'Factory', pts: 125, build: makeFactory },
  { label: 'Enemy Corsair', pts: 140, build: () => makeFoe('corsair').group },
  { label: 'Enemy Bf 109', pts: 140, build: () => makeFoe('bf109').group },
  { label: 'Enemy Zero', pts: 130, build: () => makeFoe('zero').group },
  { label: 'Enemy Monoplane', pts: 120, build: () => makePlane(ENEMY_FORMS.mono, 0x5a5f66, 0x7d838c, 0xeed8d4).group },
  { label: 'Enemy Biplane', pts: 100, build: () => makePlane(ENEMY_FORMS.bi, 0x8c4a45, 0xc47a6e, 0xeed8d4).group },
  { label: 'Tank', pts: 100, build: () => makeTank().group },
  { label: 'Windmill', pts: 100, build: () => makeWindmill().group },
  { label: 'River Barge', pts: 100, build: makeShip },
  { label: 'Fuel Depot', pts: 100, build: makeDepot },
  { label: 'Hangar', pts: 150, build: makeHangar },
  { label: 'Lighthouse', pts: 150, build: makeLighthouse },
  { label: 'Control Tower', pts: 150, build: makeControlTower },
  { label: 'Parked Plane', pts: 120, build: () => makePlane(ENEMY_FORMS.bi, 0x8c4a45, 0xc47a6e, 0xeed8d4).group },
  { label: 'Train Car', pts: 80, build: makeTrainCar },
  { label: 'AA Gun', pts: 75, build: () => makeAAGun().group },
  { label: 'Truck', pts: 60, build: makeCar },
  { label: 'Building', pts: 50, build: makeBuilding },
];

/** Render each target model into a thumbnail, auto-framed by its bounding box. */
function buildScoreGrid(): void {
  const W = 220, H = 120;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(W, H);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xbfd6e8, 0x55584a, 1.15));
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.9);
  sun.position.set(-4, 7, -5);
  scene.add(sun);
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
  const copy = document.createElement('canvas');
  copy.width = W;
  copy.height = H;
  const ctx = copy.getContext('2d')!;

  const grid = $('scoreGrid');
  for (const target of SCORE_TABLE) {
    const obj = target.build();
    scene.add(obj);
    const bbox = new THREE.Box3().setFromObject(obj);
    const size = bbox.getSize(new THREE.Vector3());
    const center = bbox.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z * 0.8);
    const dist = (maxDim / (2 * Math.tan((30 * Math.PI) / 360))) * 1.2;
    cam.position.set(center.x - dist * 0.55, center.y + dist * 0.42, center.z - dist * 0.62);
    cam.lookAt(center);
    renderer.render(scene, cam);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(renderer.domElement, 0, 0);
    scene.remove(obj);

    const item = document.createElement('div');
    item.className = 'score-item';
    const img = document.createElement('img');
    img.src = copy.toDataURL();
    img.alt = target.label;
    img.draggable = false;
    const name = document.createElement('div');
    name.className = 's-name';
    name.textContent = target.label;
    const pts = document.createElement('div');
    pts.className = 's-pts';
    pts.textContent = `${target.pts} PTS`;
    item.append(img, name, pts);
    grid.appendChild(item);
  }
  renderer.dispose();
}

const helpEl = $('help');
let scoreGridStale = true; // built the first time it is opened, not while the menu loads
$('helpBtn').addEventListener('click', () => {
  if (scoreGridStale) {
    $('scoreGrid').innerHTML = '';
    buildScoreGrid();
    scoreGridStale = false;
  }
  helpEl.classList.remove('hidden');
});
$('helpClose').addEventListener('click', () => helpEl.classList.add('hidden'));
$('keysBtn').addEventListener('click', () => $('keys').classList.remove('hidden'));
$('keysClose').addEventListener('click', () => $('keys').classList.add('hidden'));

/** The aircraft described beside the list. A locked one can be looked at, though not flown. */
let shownPlane: PlaneType = selectedPlane;
const finder = $('findPlane') as HTMLInputElement;

function rebuildPlaneCards(): void {
  $('career').textContent = `Career ${careerXp.toLocaleString()} XP`;
  const grid = $('planeGrid');
  const jump = $('eraBar');
  const kept = grid.scrollTop;
  grid.innerHTML = jump.innerHTML = '';
  for (const era of ERAS) {
    const planes = planesOf(era.id);
    const section = document.createElement('section');
    section.className = 'era';
    const head = document.createElement('div');
    head.className = 'era-head';
    const title = document.createElement('b');
    title.textContent = era.label;
    const note = document.createElement('span');
    head.append(title, note);
    const cards = document.createElement('div');
    cards.className = 'cards';
    cards.append(...planes.map(planeCard));
    section.append(head, cards);
    grid.appendChild(section);

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'era-btn';
    tab.textContent = era.short;
    tab.title = era.label;
    const count = document.createElement('span');
    count.textContent = String(planes.length);
    tab.appendChild(count);
    tab.addEventListener('click', () => { grid.scrollTop = section.offsetTop; });
    jump.appendChild(tab);
  }
  sift();
  if (kept) grid.scrollTop = kept; // a change of model style leaves the list where it was
  else showSelected();
  look(shownPlane);
  markEra();
}

/** Leave only the aircraft that answer to the search box, and the eras that have any. */
function sift(): void {
  const query = finder.value, found = findPlanes(query), grid = $('planeGrid'), tabs = $('eraBar').querySelectorAll<HTMLButtonElement>('.era-btn');
  grid.querySelectorAll<HTMLElement>('.plane-card').forEach((c) => { c.hidden = !!found && !found.has(c.dataset.plane as PlaneType); });
  grid.querySelectorAll<HTMLElement>('.era').forEach((section, i) => {
    const planes = planesOf(ERAS[i].id), n = found ? planes.filter((p) => found.has(p.id)).length : planes.length;
    section.hidden = n === 0;
    section.querySelector('.era-head span')!.textContent = found ? `${n} of ${planes.length}` : `${ERAS[i].years} · ${planes.filter((p) => unlocked(p.id)).length} of ${n} unlocked`;
    tabs[i].disabled = n === 0;
    tabs[i].querySelector('span')!.textContent = String(n);
  });
  $('findCount').textContent = found ? `${found.size} found` : '';
  $('findClear').classList.toggle('hidden', !query);
  grid.querySelector('.none')?.remove();
  if (!found || found.size) return;
  const none = document.createElement('div'), tips = document.createElement('div');
  none.className = 'none';
  tips.append(...['Mexico', 'Spitfire', 'flying boat', '1969'].map((tip) => {
    const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'secondary', textContent: tip });
    btn.addEventListener('click', () => search(tip));
    return btn;
  }));
  none.append(Object.assign(document.createElement('b'), { textContent: `No aircraft for “${query.trim()}”` }), 'Try a name, a country, a maker, a year or a kind of aircraft:', tips);
  grid.appendChild(none);
}

/** Look for something new, from the top of the list, or go back to the whole hangar. */
function search(query: string): void {
  if (finder.value !== query) finder.value = query;
  sift();
  $('planeGrid').scrollTop = 0;
  if (!findPlanes(query)) showSelected();
  markEra();
}

const cardOf = (id: PlaneType): HTMLElement | null => $('planeGrid').querySelector<HTMLElement>(`[data-plane="${id}"]`);

/** Bring the chosen aircraft to the top of the list, just below its heading. */
function showSelected(): void {
  const grid = $('planeGrid'), card = cardOf(selectedPlane);
  if (card) grid.scrollTop += card.getBoundingClientRect().top - grid.getBoundingClientRect().top - grid.querySelector<HTMLElement>('.era-head')!.offsetHeight;
}

/** Light the tab of whichever era is at the top of the list, or of the last one once the list has run out. */
function markEra(): void {
  const grid = $('planeGrid'), tabs = Array.from($('eraBar').querySelectorAll<HTMLElement>('.era-btn'));
  const shown = Array.from(grid.querySelectorAll<HTMLElement>('.era')).map((s, i) => ({ i, y: s.offsetTop, on: !s.hidden })).filter((s) => s.on); // a search hides some
  const end = grid.scrollHeight > grid.clientHeight && grid.scrollTop + grid.clientHeight >= grid.scrollHeight - 2;
  const at = shown[end ? shown.length - 1 : Math.max(0, shown.filter((s) => s.y <= grid.scrollTop + 60).length - 1)]?.i;
  tabs.forEach((b, i) => b.classList.toggle('selected', i === at));
  // The tabs scroll sideways on a phone.
  const bar = $('eraBar'), tab = tabs[at];
  if (tab && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = tab.offsetLeft - bar.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
}
$('planeGrid').addEventListener('scroll', markEra, { passive: true });

/** What an aircraft can do beyond guns and bombs, in a few words. */
function talent(def: PlaneDef): [string, string] | null {
  const special = SPECIALS[def.id]?.blurb;
  if (special) return ['Special', def.floats ? `${special}. Rescues crews at sea` : special];
  if (def.crossing) return ['Job', `${def.crossing.from} to ${def.crossing.to}, ${def.crossing.km.toLocaleString()} km non-stop over the sea`];
  return isCivil(def) ? ['Jobs', `${def.floats ? 'water rescues, ' : ''}supply drops, storm mail`] : null;
}

/** Describe an aircraft in the panel beside the list, and say whether it can take off. */
function look(id: PlaneType): void {
  shownPlane = id;
  $('planeGrid').querySelectorAll<HTMLElement>('.plane-card').forEach((c) => {
    c.classList.toggle('selected', c.dataset.plane === selectedPlane);
    c.classList.toggle('shown', c.dataset.plane === id);
    c.setAttribute('aria-pressed', String(c.dataset.plane === selectedPlane));
  });
  const def = PLANE_MAP[id], h = HISTORY[id], open = unlocked(id);
  showThumb($('lookThumb') as HTMLImageElement, id);
  $('lookEra').textContent = `${ERAS.find((e) => e.id === def.era)!.label} · ${def.year}`;
  $('lookName').textContent = def.label;
  $('lookDesc').textContent = def.desc;
  const can = talent(def), tag = document.createElement('b');
  tag.textContent = can ? `${can[0]}: ` : '';
  $('lookSpecial').replaceChildren(...(can ? [tag, can[1]] : []));
  const figures: [string, string][] = h ? [
    [h.pace ?? 'Top speed', h.kmh ? `${h.kmh.toLocaleString()} km/h` : 'Unknown'], ['Wingspan', `${h.span} m`], ['Crew', h.crew], ['First flight', h.flew],
  ] : [];
  $('lookFigures').replaceChildren(...figures.map(([name, value]) => {
    const cell = document.createElement('div');
    cell.append(Object.assign(document.createElement('dt'), { textContent: name }), Object.assign(document.createElement('dd'), { textContent: value }));
    return cell;
  }));
  const start = $('startBtn') as HTMLButtonElement;
  start.disabled = !open;
  start.textContent = open ? '▶\u00a0\u00a0TAKE OFF' : `🔒\u00a0\u00a0${def.xp.toLocaleString()} XP`;
}
$('lookAbout').addEventListener('click', () => showAbout(shownPlane));

function pickPlane(id: PlaneType): void {
  if (unlocked(id) && id !== selectedPlane) {
    selectedPlane = id;
    localStorage.setItem('bluemax-plane', id);
    game.choosePlane(id); // live preview behind the menu
  }
  look(id);
}

function planeCard(def: PlaneDef): HTMLElement {
  const card = document.createElement('button');
  const isUnlocked = unlocked(def.id);
  card.type = 'button';
  card.className = 'plane-card';
  card.dataset.plane = def.id;
  card.classList.toggle('locked', !isUnlocked);
  card.title = def.label;

  const icon = document.createElement('img');
  icon.className = 'p-thumb';
  icon.alt = ''; // the name is right below
  icon.addEventListener('error', () => drawMissing(icon, def), { once: true });
  icon.src = thumbUrl(def.id, getPlaneStyle());
  icon.draggable = false;
  const name = document.createElement('div');
  name.className = 'p-name';
  name.textContent = def.label;
  const desc = document.createElement('div');
  desc.className = 'p-desc';
  desc.textContent = isUnlocked ? String(def.year) : `🔒 ${def.xp.toLocaleString()} XP`;
  card.append(icon, name, desc);
  card.addEventListener('click', () => pickPlane(def.id));
  card.addEventListener('dblclick', () => { if (unlocked(def.id)) fly({ kind: 'free' }); });
  return card;
}

/** Arrow keys walk the hangar: along the list, or straight up and down it. */
function walkHangar(key: string): void {
  const cards = Array.from($('planeGrid').querySelectorAll<HTMLElement>('.plane-card:not([hidden])'));
  const from = cardOf(shownPlane)!, i = cards.indexOf(from), here = from.getBoundingClientRect();
  let to: HTMLElement | undefined;
  if (i < 0) to = cards[0]; // the search has put the last one away
  else if (key === 'ArrowLeft') to = cards[i - 1];
  else if (key === 'ArrowRight') to = cards[i + 1];
  else {
    const way = key === 'ArrowUp' ? -1 : 1;
    const gap = (c: HTMLElement): number => {
      const r = c.getBoundingClientRect(), down = (r.top - here.top) * way;
      return down > 4 ? down * 10 + Math.abs(r.left - here.left) : Infinity;
    };
    to = cards.filter((c) => gap(c) < Infinity).sort((a, b) => gap(a) - gap(b))[0];
  }
  if (!to) return;
  pickPlane(to.dataset.plane as PlaneType);
  to.focus({ preventScroll: true });
  const grid = $('planeGrid'), view = grid.getBoundingClientRect(), r = to.getBoundingClientRect();
  const top = view.top + grid.querySelector<HTMLElement>('.era:not([hidden]) .era-head')!.offsetHeight + 4;
  if (r.top < top) grid.scrollTop += r.top - top;
  else if (r.bottom > view.bottom - 8) grid.scrollTop += r.bottom - view.bottom + 8;
}

finder.addEventListener('input', () => search(finder.value));
finder.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && finder.value) search('');
  else if (e.key === 'Escape') finder.blur();
  else if (e.key === 'Enter' || e.key === 'ArrowDown') { // on to the first one found; Enter again flies it
    const first = findPlanes(finder.value) && $('planeGrid').querySelector<HTMLElement>('.plane-card:not([hidden])');
    if (!first) return;
    e.preventDefault();
    pickPlane(first.dataset.plane as PlaneType);
    first.focus({ preventScroll: true });
  } else return;
  e.stopPropagation(); // or the same key press would reach the hangar as well
});
$('findClear').addEventListener('click', () => { search(''); finder.focus(); });

rebuildPlaneCards();
game.choosePlane(selectedPlane);

// ---------------------------------------------------------------- model style

/** Classic blocks, lofted detailed airframes, or weathered photoreal skins. */
function buildStyleBar(): void {
  const bar = $('styleBar');
  bar.innerHTML = '';
  for (const st of PLANE_STYLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'style-btn' + (st.id === getPlaneStyle() ? ' selected' : '');
    btn.textContent = st.label;
    btn.title = st.desc;
    btn.setAttribute('aria-pressed', String(st.id === getPlaneStyle()));
    btn.addEventListener('click', () => {
      if (st.id === getPlaneStyle()) return;
      setPlaneStyle(st.id);
      buildStyleBar();
      rebuildPlaneCards();
      game.choosePlane(selectedPlane); // live preview behind the menu
      scoreGridStale = true;
    });
    bar.appendChild(btn);
  }
}
buildStyleBar();

/** Every aircraft about equally big, or each at its real size. */
function buildSizeBar(): void {
  $('sizeBar').replaceChildren(...SIZES.map((size) => {
    const on = size.real === isTrueSize(), btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'style-btn' + (on ? ' selected' : '');
    btn.textContent = size.label;
    btn.title = size.desc;
    btn.setAttribute('aria-pressed', String(on));
    btn.addEventListener('click', () => {
      if (size.real === isTrueSize()) return;
      setTrueSize(size.real);
      buildSizeBar();
      game.choosePlane(selectedPlane);
    });
    return btn;
  }));
}
buildSizeBar();

// ---------------------------------------------------------------- high scores

let pendingScore: number | null = null;
const hsEntry = $('hsEntry');
const hsName = $('hsName') as HTMLInputElement;

function renderList(entries: ScoreEntry[], highlight: ScoreEntry | null, list = $('hsList')): void {
  list.innerHTML = '';
  for (const [i, s] of entries.slice(0, 10).entries()) {
    const li = document.createElement('li');
    if (highlight && s.name === highlight.name && s.score === highlight.score) {
      li.className = 'latest';
    }
    const name = document.createElement('span');
    name.className = 'hs-name';
    name.textContent = `${i + 1}. ${s.name}`;
    const score = document.createElement('span');
    score.className = 'hs-score';
    score.textContent = s.score.toLocaleString();
    li.append(name, score);
    list.appendChild(li);
  }
}

/** Today's board: this pilot's own flights at once, everybody's when the shared board answers. */
function renderDaily(heading: HTMLElement, list: HTMLElement, highlight: ScoreEntry | null): void {
  const date = utcDay(), own = loadDaily(date);
  heading.textContent = own.length ? 'YOUR BEST TODAY' : 'NOBODY HAS FLOWN IT HERE YET TODAY';
  renderList(own, highlight, list);
  void fetchDaily(date).then((all) => {
    if (!all) return;
    heading.textContent = "TODAY'S TOP 10, WORLDWIDE";
    renderList(all, highlight, list);
  });
}

function renderScores(highlight: ScoreEntry | null): void {
  if (flight.kind === 'daily') return renderDaily($('hsHeading'), $('hsList'), highlight);
  // Local table shows instantly; the shared leaderboard replaces it when it answers.
  $('hsHeading').textContent = 'YOUR TOP 10';
  renderList(loadScores(), highlight);
  if (remoteEnabled()) {
    void fetchGlobalScores().then((global) => {
      if (!global) return; // offline: these stay the pilot's own
      $('hsHeading').textContent = 'GLOBAL TOP 10';
      renderList(global, highlight);
    });
  }
}

function updateBest(): void {
  $('best').textContent = `HI ${best().toLocaleString()}`;
}
updateBest();

function saveHighScore(): void {
  if (pendingScore == null) return;
  const name = (hsName.value.trim().toUpperCase() || 'ACE').slice(0, 3);
  localStorage.setItem('bluemax-pilot', name);
  const entry: ScoreEntry = {
    name,
    score: pendingScore,
    plane: flownPlane(),
    date: flight.kind === 'daily' ? flight.date : utcDay(),
  };
  if (flight.kind === 'daily') addDaily(entry);
  else addScore(entry);
  pendingScore = null;
  hsEntry.classList.add('hidden');
  hsName.blur();
  renderScores(entry);
  updateBest();
  if (flight.kind === 'free') void fetchRank(entry.score).then((r) => {
    if (r) $('hsRank').textContent = `YOUR GLOBAL RANK: #${r.rank} OF ${r.total}`;
  });
  // Give the remote submit a moment to land, then refresh the global board.
  if (remoteEnabled()) setTimeout(() => renderScores(entry), 900);
}

$('hsSave').addEventListener('click', saveHighScore);
hsName.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.stopPropagation();
    saveHighScore();
  }
});

// ---------------------------------------------------------------- achievements

const earnedAchv = new Set<string>(
  JSON.parse(localStorage.getItem('bluemax-achv') ?? '[]') as string[],
);

function toast(text: string): void {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  $('toasts').appendChild(el);
  setTimeout(() => el.remove(), 5200);
}

game.onAchievement = (id, label, bonus) => {
  if (earnedAchv.has(id)) return;
  earnedAchv.add(id);
  localStorage.setItem('bluemax-achv', JSON.stringify([...earnedAchv]));
  careerXp += bonus;
  localStorage.setItem('bluemax-xp', String(careerXp));
  // The hangar is out of sight; bankXp brings it up to date when the flight ends.
  toast(`🏆 ${label}  +${bonus.toLocaleString()} XP`);
};

// ---------------------------------------------------------------- game flow

/** What is being flown: a free flight in the chosen aircraft, or one in an aircraft lent for the occasion. */
type Flight = { kind: 'free' } | { kind: 'mission'; mission: Mission } | { kind: 'daily'; date: string };
let flight: Flight = { kind: 'free' };

const today = (date = utcDay()) => dailyFor(date, OBJECTIVE_POOL.length);

function flownPlane(): PlaneType {
  return flight.kind === 'mission' ? flight.mission.plane : flight.kind === 'daily' ? today(flight.date).plane : selectedPlane;
}

function startGame(): void {
  pendingScore = null;
  document.querySelectorAll('.overlay').forEach((el) => el.classList.add('hidden'));
  hudEl.classList.remove('hidden');
  updateBest();
  game.start(flownPlane(), flight.kind === 'mission' ? { mission: flight.mission } : flight.kind === 'daily' ? { daily: today(flight.date) } : {});
  updateTouchVisibility();
}

function fly(next: Flight): void {
  flight = next;
  startGame();
}

const KILL_LABELS: Record<string, string> = {
  plane: 'Enemy planes', ace: 'Aces', bomber: 'Bombers', zeppelin: 'Zeppelins',
  balloon: 'Balloons', building: 'Buildings', factory: 'Factories', tank: 'Tanks',
  aagun: 'AA guns', car: 'Trucks', ship: 'Barges', bridge: 'Bridges',
  depot: 'Fuel depots', windmill: 'Windmills', castle: 'Castles', train: 'Train cars',
  hangar: 'Hangars', tower: 'Control towers', parked: 'Parked planes',
  lighthouse: 'Lighthouses', warship: 'Warships', boss: 'Bosses', flattop: 'Aircraft carriers', tiger: 'Tiger tanks', barge: 'Invasion barges',
  supply: 'Supplies delivered', mail: 'Mail runs', rescue: 'Crews rescued', crossing: 'Sea crossings',
  drops: 'Places supplied', rings: 'Rings', poles: 'Poles rounded', fires: 'Fires put out', slot: 'Seconds in place', fine: 'Perfect ones',
  stars: 'Gold stars', boosts: 'Blue hoops', sondes: 'Instruments dropped', bonfires: 'Bonfires', rocks: 'Rocks shot',
  flares: 'Flares followed', landers: 'Landers woken', naps: 'Pterosaurs asleep', king: 'Kings asleep', pylons: 'Tight turns', turrets: 'Guns shot out', marks: 'Targets hit', photos: 'Photographs',
  gems: 'Gold found', belts: 'Lifebelts', bags: 'Shopping bags', eggs: 'Golden eggs', ice: 'Ice crystals', leaves: 'Maple leaves', lanterns: 'Lanterns', keys: 'Winding keys', ambers: 'Amber', tickets: 'Tickets', tripods: 'Tripods', mantas: 'Flying machines', cylinders: 'Cylinders', lungs: 'Lungs of the Queen', queens: 'Queens', ships: 'Ironclads saved', crates: 'Crates', flags: 'Flags', barns: 'Barns', balloons_: 'Balloons burst',
};

/** Sortie report, biggest hauls first. */
function renderTally(stats: HTMLElement, tally: Record<string, number>): void {
  stats.innerHTML = '';
  const entries = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  stats.classList.toggle('hidden', entries.length === 0);
  for (const [key, count] of entries) {
    const row = document.createElement('div');
    const label = document.createElement('span');
    label.textContent = KILL_LABELS[key] ?? key;
    const num = document.createElement('b');
    num.textContent = `×${count}`;
    row.append(label, num);
    stats.appendChild(row);
  }
}

/** Career XP accumulates across every sortie; new planes may unlock. */
function bankXp(score: number, unlockedEl: HTMLElement): void {
  const prevXp = careerXp;
  careerXp += score;
  localStorage.setItem('bluemax-xp', String(careerXp));
  const fresh = PLANES.filter((p) => p.xp > prevXp && p.xp <= careerXp);
  unlockedEl.classList.toggle('hidden', fresh.length === 0);
  unlockedEl.textContent = fresh.length
    ? `✈ NEW AIRCRAFT UNLOCKED: ${fresh.map((p) => p.label).join(', ')}`
    : '';
  rebuildPlaneCards();
}

game.onGameOver = (reason, score, tally) => {
  $('overReason').textContent = reason;
  $('finalScore').textContent = score.toLocaleString();
  $('hsRank').textContent = '';
  renderTally($('killStats'), tally);
  bankXp(score, $('unlocked'));
  $('changeBtn').textContent = flight.kind === 'daily' ? '✈\u00a0\u00a0HANGAR' : '✈\u00a0\u00a0CHANGE PLANE';

  const placed = flight.kind === 'daily' ? score > 0 && (loadDaily(flight.date).length < 10 || score > loadDaily(flight.date)[9].score) : qualifies(score);
  if (placed) {
    pendingScore = score;
    hsEntry.classList.remove('hidden');
    hsName.value = localStorage.getItem('bluemax-pilot') ?? '';
    setTimeout(() => hsName.focus(), 50);
  } else {
    hsEntry.classList.add('hidden');
  }
  renderScores(null);
  overEl.classList.remove('hidden');
  updateTouchVisibility();
};

// ---------------------------------------------------------------- campaign

const CAMPAIGN_KEY = 'bluemax-campaign';
const flown = new Set<string>(JSON.parse(localStorage.getItem(CAMPAIGN_KEY) ?? '[]') as string[]);
/** Missions open one after another. */
const openMissions = (): number => MISSIONS.findIndex((m) => !flown.has(m.id)) + 1 || MISSIONS.length;
let briefed: Mission = MISSIONS[openMissions() - 1];

/** The other campaign: through every age, each in an aircraft drawn at random. */
const TIME_KEY = 'bluemax-time';
interface Journey { /** How many ages have been won, in order. */ won: number; drawn: Partial<Record<AgeId, PlaneType>>; best: Partial<Record<AgeId, number>>; /** Times all the way to the end. */ ends: number }
const journey: Journey = { won: 0, drawn: {}, best: {}, ends: 0, ...JSON.parse(localStorage.getItem(TIME_KEY) ?? '{}') as Partial<Journey> };
const saveJourney = (): void => localStorage.setItem(TIME_KEY, JSON.stringify(journey));
type Tab = 'missions' | 'time' | 'battle' | 'peace' | 'strange' | 'real' | 'shoot';
const TABS: [string, Tab][] = [['tabMissions', 'missions'], ['tabTime', 'time'], ['tabBattle', 'battle'], ['tabPeace', 'peace'], ['tabStrange', 'strange'], ['tabReal', 'real'], ['tabShoot', 'shoot']];
let tab = (TABS.find(([, t]) => t === localStorage.getItem('bluemax-campaign-tab')) ?? TABS[0])[1];

/** The campaign without shooting: the best medal and score of every flight. */
const PEACE_KEY = 'bluemax-peace';
const medals: Record<string, { medal: Medal; best: number }> = JSON.parse(localStorage.getItem(PEACE_KEY) ?? '{}');
const medalOf = (m: Mission): Medal => medals[m.id]?.medal ?? 0;
let peaceAt: Mission = PEACE_FLIGHTS.find((m) => !medalOf(m)) ?? PEACE_FLIGHTS[0];
/** The strange levels: medals, and the best figure of each. */
const STRANGE_KEY = 'bluemax-strange';
const wonders: Record<string, { medal: Medal; best: number }> = JSON.parse(localStorage.getItem(STRANGE_KEY) ?? '{}');
const wonderOf = (m: Mission): Medal => wonders[m.id]?.medal ?? 0;
/** The levels in full 3D have a tab of their own, and so have the shooters; each of the three tabs remembers which level is open. */
const ODD_TABS = { strange: STRANGE_SETS, real: REAL_3D, shoot: SHOOTERS };
type OddTab = keyof typeof ODD_TABS;
const isOdd = (t: Tab): t is OddTab => t in ODD_TABS;
const oddTab = (m: Mission): OddTab => (Object.keys(ODD_TABS) as OddTab[]).find((t) => ODD_TABS[t].some((set) => set.ids.includes(m.strange!.land)))!;
const firstOf = (all: Mission[]): Mission => all.find((m) => !wonderOf(m)) ?? all[0];
const openIn = (t: OddTab): Mission => firstOf(STRANGE_SKIES.filter((m) => oddTab(m) === t));
const strangeAt: Record<OddTab, Mission> = { strange: openIn('strange'), real: openIn('real'), shoot: openIn('shoot') };
/** That figure in words. */
const feat = (m: Mission, v: number): string => figure(m.strange!, v);
/** The six great battles: medals as above, kept apart, and the battle that is open in the list. */
const BATTLE_KEY = 'bluemax-battles';
const ribbons: Record<string, { medal: Medal; best: number }> = JSON.parse(localStorage.getItem(BATTLE_KEY) ?? '{}');
const ribbonOf = (m: Mission): Medal => ribbons[m.id]?.medal ?? 0;
const battleOf = (m: Mission): GreatBattle => GREAT_BATTLES.find((b) => b.missions.includes(m))!;
const nextIn = (b: GreatBattle): Mission => b.missions.find((m) => !ribbonOf(m)) ?? b.missions[0];
let battleAt: Mission = nextIn(GREAT_BATTLES.find((b) => b.missions.some((m) => !ribbonOf(m))) ?? GREAT_BATTLES[0]);
/** The aircraft stays the same until that age has been won or lost. */
function stage(age: Age): Mission {
  if (!age.pool.includes(journey.drawn[age.id]!)) {
    journey.drawn[age.id] = drawPlane(age);
    saveJourney();
  }
  return stageOf(age, journey.drawn[age.id]!);
}
let stageAt: Age = AGES[journey.won] ?? AGES[0];

function showThumb(img: HTMLImageElement, plane: PlaneType): void {
  img.onerror = () => {
    img.onerror = null;
    drawMissing(img, PLANE_MAP[plane]);
  };
  img.src = thumbUrl(plane, getPlaneStyle());
}

function brief(m: Mission): void {
  briefed = m;
  document.querySelectorAll<HTMLElement>('.mission').forEach((b) => b.classList.toggle('selected', b.dataset.id === m.id));
  showThumb($('briefThumb') as HTMLImageElement, m.plane);
  $('briefTitle').textContent = m.title;
  $('briefPlane').textContent = m.battle ? `${m.age!.years} · ${PLANE_MAP[m.plane].label}` : m.age ? `Drawn for you: ${PLANE_MAP[m.plane].label} (${m.year})` : `${m.year} · ${PLANE_MAP[m.plane].label}`;
  $('briefBody').textContent = m.brief;
  $('briefGoals').replaceChildren(...m.goals.map((g) => {
    const li = document.createElement('li');
    li.textContent = goalText(g);
    return li;
  }));
  if (m.peace) {
    const li = document.createElement('li'), n = marksOf(m.peace), had = medals[m.id];
    li.textContent = `${n.map((x, i) => `${MEDALS[i + 1]} ${x}`).join('   ')}${had?.medal ? `   ·   YOUR BEST: ${MEDALS[had.medal]} ${had.best.toLocaleString()}` : ''}`;
    li.className = 'marks';
    $('briefGoals').append(li);
  }
  if (m.strange) {
    const li = document.createElement('li'), n = strangeTerms(m.strange), had = wonders[m.id];
    li.textContent = `🥉 ${n[0]}   🥈 ${n[1]}   🥇 ${n[2]}${had?.medal ? `\nYour best: ${MEDALS[had.medal]} ${feat(m, had.best)}` : ''}`;
    li.className = 'marks';
    $('briefGoals').append(li);
  }
  if (m.battle) {
    const li = document.createElement('li'), n = termsOf(m), had = ribbons[m.id];
    li.textContent = `🥇 ${n[0]}   🥈 ${n[1]}   🥉 ${n[2]}${had?.medal ? `\nYour best: ${MEDALS[had.medal]} ${had.best.toLocaleString()}` : ''}`;
    li.className = 'marks';
    $('briefGoals').append(li);
  }
}

/** One row of the list: its heading, and somewhere to put the missions. */
function chapter(list: HTMLElement, title: string, note: string): HTMLElement {
  const head = document.createElement('div'), name = document.createElement('b'), years = document.createElement('span'), row = document.createElement('div');
  head.className = 'chapter';
  name.textContent = title.toUpperCase();
  years.textContent = note;
  head.append(name, years);
  row.className = 'missions';
  list.append(head, row);
  return row;
}

function missionCard(id: string, title: string, sub: string, locked: boolean, done: boolean, pick: () => void): HTMLElement {
  const b = document.createElement('button'), name = document.createElement('b'), line = document.createElement('span');
  b.className = 'mission';
  b.dataset.id = id;
  b.disabled = locked;
  name.textContent = `${locked ? '🔒 ' : ''}${title}`;
  line.textContent = sub;
  if (done) {
    const tick = document.createElement('span');
    tick.className = 'tick';
    tick.textContent = '✔';
    b.append(tick);
  }
  b.append(name, line);
  b.addEventListener('click', pick);
  return b;
}

/** Every age in order. An age opens once the one before it has been won. */
function listAges(list: HTMLElement): void {
  const total = Object.values(journey.best).reduce((n, s) => n + s, 0);
  const row = chapter(list, 'Seven ages, seven bosses', journey.ends ? `★ Flown to the end${journey.ends > 1 ? ` ${journey.ends} times` : ''} · best scores ${total.toLocaleString()}` : total ? `Best scores ${total.toLocaleString()}` : '1894 to the edge of space');
  AGES.forEach((age, i) => {
    const best = journey.best[age.id];
    const card = missionCard(`time-${age.id}`, `${i + 1}. ${age.name}`, best ? `${age.years} · ${best.toLocaleString()}` : age.years, i > journey.won, i < journey.won, () => {
      stageAt = age;
      brief(stage(age));
    });
    card.classList.toggle('finale', age.id === 'space');
    row.append(card);
  });
}

/** Five small campaigns side by side: each opens at its first flight, and a medal opens the next. */
function listPeace(list: HTMLElement): void {
  for (const c of BLUE_SKIES) {
    const row = chapter(list, c.name, c.note);
    c.missions.forEach((m, i) => {
      const card = missionCard(m.id, `${i + 1}. ${m.title}`, PLANE_MAP[m.plane].label, i > 0 && !medalOf(c.missions[i - 1]), false, () => {
        peaceAt = m;
        brief(m);
      });
      if (medalOf(m)) card.prepend(Object.assign(document.createElement('span'), { className: 'medal', textContent: MEDALS[medalOf(m)] }));
      row.append(card);
    });
  }
}

/** The strange levels, those in full 3D or the shooters, in their sets and all of them open. */
function listStrange(list: HTMLElement, sets: typeof STRANGE_SETS): void {
  let i = 0;
  for (const set of sets) {
    const all = set.ids.map((id) => STRANGE_SKIES.find((m) => m.strange!.land === id)!), won = all.filter(wonderOf).length, row = chapter(list, set.name, won ? `${won} of ${all.length} flown, ${all.filter((m) => wonderOf(m) === 3).length} for gold` : 'Fly them in any order');
    for (const m of all) row.append(wonderCard(m, ++i));
  }
}
function wonderCard(m: Mission, n: number): HTMLElement {
    const card = missionCard(m.id, `${n}. ${m.title}`, `${PLANE_MAP[m.plane].label}${wonderOf(m) ? ` · ${feat(m, wonders[m.id].best)}` : ''}`, false, false, () => {
      strangeAt[oddTab(m)] = m;
      brief(m);
    });
    if (wonderOf(m)) card.prepend(Object.assign(document.createElement('span'), { className: 'medal', textContent: MEDALS[wonderOf(m)] }));
    return card;
}

/** Six battles to choose from, and the missions of the one that is chosen, each opening the next. */
function listBattles(list: HTMLElement): void {
  const now = battleOf(battleAt), all = BATTLE_MISSIONS.filter(ribbonOf).length;
  const top = chapter(list, 'Choose a battle', `${all} of ${BATTLE_MISSIONS.length} missions won`);
  top.classList.add('picker');
  for (const b of GREAT_BATTLES) {
    const won = b.missions.filter(ribbonOf).length;
    const card = missionCard(`pick-${b.id}`, b.name, `${b.years} · ${won ? `${won} of ${b.missions.length} won` : `${b.missions.length} missions`}`, false, won === b.missions.length, () => {
      battleAt = nextIn(b);
      openCampaign();
    });
    card.classList.toggle('open', b === now);
    top.append(card);
  }
  const row = chapter(list, now.name, now.years);
  row.before(Object.assign(document.createElement('div'), { className: 'battle-line', textContent: now.line }));
  now.missions.forEach((m, i) => {
    const card = missionCard(m.id, `${i + 1}. ${m.title}`, PLANE_MAP[m.plane].label, i > 0 && !ribbonOf(now.missions[i - 1]) && !ribbonOf(m), false, () => {
      battleAt = m;
      brief(m);
    });
    if (ribbonOf(m)) card.prepend(Object.assign(document.createElement('span'), { className: 'medal', textContent: MEDALS[ribbonOf(m)] }));
    row.append(card);
  });
}

function openCampaign(): void {
  const list = $('missionList'), open = openMissions();
  list.replaceChildren();
  for (const [id, t] of TABS) {
    $(id).classList.toggle('selected', t === tab);
    $(id).setAttribute('aria-selected', String(t === tab));
  }
  document.querySelector('#campaign .modal')!.classList.toggle('broad', tab === 'battle');
  $('missionHistory').classList.toggle('hidden', tab !== 'battle');
  $('campaignSub').textContent = tab === 'battle' ? 'Six air battles that were really fought, in the order that they happened. Every one has its story to read.' : tab === 'strange' ? 'Fifteen flights where nobody flies. Each one has rules of its own.' : tab === 'real' ? 'Turn, climb and dive wherever you like, with the camera behind your tail. Find the way out in one piece.' : tab === 'shoot' ? 'The same freedom, with guns and rockets: a whole city to fight over, and you go where you like.' : tab === 'peace' ? 'No enemies and no guns: just flying, and a medal for doing it well.' : tab === 'time' ? 'One random aircraft from every age, a boss in each, and something enormous at the end.' : 'From the first fighter to the last. The aircraft are lent to you.';
  $('missionBtn').textContent = tab === 'time' ? '▶\u00a0\u00a0FLY THIS AGE' : tab === 'peace' || isOdd(tab) ? '▶\u00a0\u00a0FLY' : '▶\u00a0\u00a0FLY MISSION';
  if (tab !== 'missions') {
    if (tab === 'time') listAges(list);
    else if (tab === 'battle') listBattles(list);
    else if (isOdd(tab)) listStrange(list, ODD_TABS[tab]);
    else listPeace(list);
    $('campaign').classList.remove('hidden');
    brief(tab === 'time' ? stage(stageAt) : tab === 'battle' ? battleAt : isOdd(tab) ? strangeAt[tab] : peaceAt);
    list.querySelector('.mission.selected')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (briefed.age || briefed.peace || briefed.battle || briefed.strange) briefed = MISSIONS[open - 1];
  let n = 0;
  for (const c of CAMPAIGN) {
    const row = chapter(list, c.name, c.years);
    for (const m of c.missions) {
      const locked = n++ >= open;
      row.append(missionCard(m.id, `${n}. ${m.title}`, `${m.year} · ${PLANE_MAP[m.plane].label}`, locked, flown.has(m.id), () => brief(m)));
    }
  }
  $('campaign').classList.remove('hidden');
  brief(briefed);
  list.querySelector('.mission.selected')?.scrollIntoView({ block: 'nearest' });
}

/** The end of an age: on to the next one, or once more in another aircraft. */
function ageOver(age: Age, won: boolean, reason: string, score: number, tally: Record<string, number>): void {
  const i = AGES.indexOf(age), next = AGES[i + 1], first = won && i >= journey.won, flew = PLANE_MAP[flownPlane()].label;
  let bonus = first ? 1500 : 0;
  if (won) {
    delete journey.drawn[age.id];
    journey.best[age.id] = Math.max(journey.best[age.id] ?? 0, score);
    journey.won = Math.max(journey.won, i + 1);
    if (!next) {
      journey.ends++;
      bonus += 5000;
    }
    stageAt = next ?? AGES[0];
  } else journey.drawn[age.id] = drawPlane(age, journey.drawn[age.id]);
  saveJourney();
  const title = $('debriefTitle');
  title.textContent = !won ? 'LOST IN TIME' : next ? 'ON THROUGH TIME' : 'YOU FLEW THROUGH TIME';
  title.classList.toggle('won', won);
  const extra = bonus ? ` +${bonus.toLocaleString()} XP.` : '';
  $('debriefText').textContent = !won ? `${age.name}, ${flew}: ${reason.toLowerCase()}. Your next aircraft is the ${PLANE_MAP[stage(age).plane].label}.`
    : next ? `${age.boss.name.toLowerCase().replace(/(^| )\w/g, (c) => c.toUpperCase())} is down, and the ${flew} has done its work.${extra} Next: ${next.name}, ${next.years}.`
    : `The mothership is gone. From a grassy field to the edge of space: you have won the Battle Through Time!${extra}`;
  $('debriefScore').textContent = score.toLocaleString();
  renderTally($('debriefStats'), tally);
  bankXp(score + bonus, $('debriefUnlocked'));
  $('debriefGo').textContent = !won ? '↻\u00a0\u00a0TRY AGAIN' : next ? '▶\u00a0\u00a0NEXT AGE' : '↻\u00a0\u00a0START OVER';
  $('debriefGo').onclick = () => {
    if (!won) return fly({ kind: 'mission', mission: stage(age) });
    $('debrief').classList.add('hidden');
    backToMenu();
    openCampaign();
  };
  $('debrief').classList.remove('hidden');
  updateTouchVisibility();
}

/** After a flight without enemies: the medal, and the next one of its kind. */
function peaceOver(m: Mission, won: boolean, reason: string, score: number, tally: Record<string, number>): void {
  const row = BLUE_SKIES.find((c) => c.missions.includes(m))!, next = row.missions[row.missions.indexOf(m) + 1] ?? null;
  const medal: Medal = won ? game.medal : 0, had = medals[m.id] ?? { medal: 0, best: 0 }, title = $('debriefTitle');
  const bonus = Math.max(0, medal - had.medal) * 500;
  if (won) {
    medals[m.id] = { medal: Math.max(medal, had.medal) as Medal, best: Math.max(score, had.best) };
    localStorage.setItem(PEACE_KEY, JSON.stringify(medals));
  }
  const all = PEACE_FLIGHTS.filter((f) => medalOf(f)).length, gold = PEACE_FLIGHTS.filter((f) => medalOf(f) === 3).length;
  title.textContent = won ? `${MEDALS[medal]} ${['', 'BRONZE', 'SILVER', 'GOLD'][medal]} MEDAL` : 'NO MEDAL THIS TIME';
  title.classList.toggle('won', won);
  $('debriefText').textContent = !won ? `${m.title}: ${reason === 'CRASHED' ? 'you came down too soon' : 'not quite enough'}. Nobody is hurt, and you can go straight back up.`
    : `${m.title}.${medal > had.medal ? ` A new best: +${bonus.toLocaleString()} XP.` : ''}${medal < 3 ? ` ${marksOf(m.peace!)[medal as 1 | 2]} would be ${['', 'silver', 'gold'][medal]}.` : ''} You have ${all} of ${PEACE_FLIGHTS.length} medals, ${gold} of them gold.`;
  $('debriefScore').textContent = score.toLocaleString();
  renderTally($('debriefStats'), tally);
  bankXp(score + bonus, $('debriefUnlocked'));
  peaceAt = won && next ? next : m;
  $('debriefGo').textContent = won && next ? '▶\u00a0\u00a0NEXT FLIGHT' : '↻\u00a0\u00a0FLY AGAIN';
  $('debriefGo').onclick = () => {
    if (!won || !next) return startGame();
    $('debrief').classList.add('hidden');
    backToMenu();
    openCampaign();
  };
  $('debrief').classList.remove('hidden');
  updateTouchVisibility();
}

/** After one of the strange levels. */
function strangeOver(m: Mission, won: boolean, reason: string, score: number, tally: Record<string, number>): void {
  const s = m.strange!, medal: Medal = won ? game.medal : 0, had = wonders[m.id], v = game.feat, title = $('debriefTitle');
  const { less, pad } = RULES[s.land], better = won && (!had || (less ? v < had.best : v > had.best));
  const bonus = Math.max(0, medal - (had?.medal ?? 0)) * 750;
  if (won) {
    wonders[m.id] = { medal: Math.max(medal, had?.medal ?? 0) as Medal, best: better ? v : had.best };
    localStorage.setItem(STRANGE_KEY, JSON.stringify(wonders));
  }
  title.textContent = won ? `${MEDALS[medal]} ${['', 'BRONZE', 'SILVER', 'GOLD'][medal]} MEDAL` : reason === 'CRASHED' || reason === 'SHOT DOWN' ? 'DOWN YOU WENT' : reason === 'YOU WERE SEEN' || reason === 'LONDON HAS FALLEN' ? reason : 'NO MEDAL THIS TIME';
  title.classList.toggle('won', won);
  $('debriefText').textContent = won
    ? `${m.title}: ${feat(m, v)}.${better && had ? ' That is a new best.' : had && !better ? ` Your best is ${feat(m, had.best)}.` : ''}${bonus ? ` +${bonus.toLocaleString()} XP.` : ''}${medal < 3 ? ` For ${medal === 2 ? 'gold' : 'silver'}: ${strangeTerms(s)[medal as 1 | 2]}${pad ? ', and down at the first try' : ''}.` : ''}`
    : reason === 'CRASHED' || reason === 'SHOT DOWN' ? `${m.title}: that was the last of your lives. Have another go.`
    : `${m.title}: ${reason === 'YOU WERE SEEN' ? 'fly low to shrink the rings, and keep out of the beams' : reason === 'LONDON HAS FALLEN' ? 'nothing is left to save. Go for the tripods that are burning something first' : pad ? `you have to land on ${pad.name}` : `${feat(m, v)}, and bronze takes ${strangeTerms(s)[0]}`}.`;
  $('debriefScore').textContent = score.toLocaleString();
  renderTally($('debriefStats'), tally);
  bankXp(score + bonus, $('debriefUnlocked'));
  strangeAt[oddTab(m)] = m;
  $('debriefGo').textContent = '↻\u00a0\u00a0FLY AGAIN';
  $('debriefGo').onclick = () => startGame();
  $('debrief').classList.remove('hidden');
  updateTouchVisibility();
}

/** After a mission of a great battle: the medal, and what comes next. */
function battleOver(m: Mission, won: boolean, reason: string, score: number, tally: Record<string, number>): void {
  const b = battleOf(m), next = b.missions[b.missions.indexOf(m) + 1] ?? null, title = $('debriefTitle');
  const medal: Medal = won ? game.medal : 0, had = ribbons[m.id] ?? { medal: 0, best: 0 }, whole = b.missions.every(ribbonOf);
  let bonus = Math.max(0, medal - had.medal) * 500 + (won && !had.medal ? 1000 : 0);
  if (won) {
    ribbons[m.id] = { medal: Math.max(medal, had.medal) as Medal, best: Math.max(score, had.best) };
    localStorage.setItem(BATTLE_KEY, JSON.stringify(ribbons));
  }
  const finished = !whole && b.missions.every(ribbonOf);
  if (finished) bonus += 2500;
  title.textContent = finished ? `${b.name.toUpperCase()}: WON` : won ? `${MEDALS[medal]} MISSION COMPLETE` : 'MISSION FAILED';
  title.classList.toggle('won', won);
  const extra = bonus ? ` +${bonus.toLocaleString()} XP.` : '', better = medal < 3 && won ? ` For ${medal === 2 ? 'gold' : 'silver'}: ${termsOf(m)[medal === 2 ? 0 : 1]}${m.battle!.raid && medal === 1 ? ' getting through' : ''}.` : '';
  $('debriefText').textContent = !won ? `${m.title}: ${reason.toLowerCase()}.`
    : finished ? `Every mission of ${b.name} has been won.${extra} Read what really happened, or go on to another battle.`
    : `${m.title}, ${m.age!.years}.${extra}${better}`;
  $('debriefScore').textContent = score.toLocaleString();
  renderTally($('debriefStats'), tally);
  bankXp(score + bonus, $('debriefUnlocked'));
  battleAt = won && next ? next : m;
  $('debriefHistory').classList.remove('hidden');
  $('debriefHistory').onclick = () => showHistory(b);
  $('debriefGo').textContent = !won ? '↻\u00a0\u00a0TRY AGAIN' : next ? '▶\u00a0\u00a0NEXT MISSION' : '↻\u00a0\u00a0FLY AGAIN';
  $('debriefGo').onclick = () => {
    if (!won || !next) return startGame();
    $('debrief').classList.add('hidden');
    backToMenu();
    openCampaign();
  };
  $('debrief').classList.remove('hidden');
  updateTouchVisibility();
}

game.onMission = (mission, won, reason, score, tally) => {
  if (mission.battle) return battleOver(mission, won, reason, score, tally);
  $('debriefHistory').classList.add('hidden');
  if (mission.strange) return strangeOver(mission, won, reason, score, tally);
  if (mission.peace) return peaceOver(mission, won, reason, score, tally);
  if (mission.age) return ageOver(mission.age, won, reason, score, tally);
  const at = MISSIONS.indexOf(mission), next = MISSIONS[at + 1], title = $('debriefTitle');
  title.textContent = won ? 'MISSION COMPLETE' : 'MISSION FAILED';
  title.classList.toggle('won', won);
  const first = won && !flown.has(mission.id);
  if (won) {
    flown.add(mission.id);
    localStorage.setItem(CAMPAIGN_KEY, JSON.stringify([...flown]));
    briefed = next ?? mission;
  } else briefed = mission;
  const bonus = first ? 1500 : 0;
  $('debriefText').textContent = !won ? `${mission.title}: ${reason.toLowerCase()}`
    : next ? `${mission.title}${bonus ? `. First time: +${bonus.toLocaleString()} XP` : ''}`
    : 'You have flown from the first fighter to the last. The campaign is won!';
  $('debriefScore').textContent = score.toLocaleString();
  renderTally($('debriefStats'), tally);
  bankXp(score + bonus, $('debriefUnlocked'));
  $('debriefGo').textContent = !won ? '↻\u00a0\u00a0TRY AGAIN' : next ? '▶\u00a0\u00a0NEXT MISSION' : '↻\u00a0\u00a0FLY AGAIN';
  $('debriefGo').onclick = () => {
    if (!won || !next) return startGame();
    $('debrief').classList.add('hidden');
    backToMenu();
    openCampaign();
  };
  $('debrief').classList.remove('hidden');
  updateTouchVisibility();
};

$('campaignBtn').addEventListener('click', openCampaign);
for (const [id, t] of TABS) $(id).addEventListener('click', () => {
  tab = t;
  localStorage.setItem('bluemax-campaign-tab', t);
  openCampaign();
});
$('campaignClose').addEventListener('click', () => $('campaign').classList.add('hidden'));
$('missionBtn').addEventListener('click', () => fly({ kind: 'mission', mission: briefed }));
$('debriefList').addEventListener('click', () => {
  $('debrief').classList.add('hidden');
  backToMenu();
  openCampaign();
});

// ---------------------------------------------------------------- daily challenge

function openDaily(): void {
  const d = today(), sky = d.sky;
  $('dailyDate').textContent = `${new Date(`${d.date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}: the same flight for everyone`;
  showThumb($('dailyThumb') as HTMLImageElement, d.plane);
  $('dailyPlane').textContent = PLANE_MAP[d.plane].label;
  const when = sky.time < 0.3 ? 'By day' : sky.time < 0.55 ? 'Towards dusk' : sky.time < 0.8 ? 'At night' : 'Before dawn';
  const what = sky.weather > 0.8 ? 'in a storm' : sky.weather > 0.3 ? 'under cloud' : 'in clear skies';
  const boss = { airship: 'a giant airship', fortress: 'a flying giant', battleship: 'a battleship', skywhale: 'a great airship', mothership: 'a mothership', colossus: 'a giant of rock' }[d.boss];
  $('dailyInfo').textContent = `${when}, ${what}. ${DAILY_SECONDS / 60} minutes to score as much as you can, with ${boss} on its way after ninety seconds.`;
  renderDaily($('dailyHeading'), $('dailyList'), null);
  $('daily').classList.remove('hidden');
}

$('dailyBtn').addEventListener('click', openDaily);
$('dailyClose').addEventListener('click', () => $('daily').classList.add('hidden'));
$('dailyGo').addEventListener('click', () => fly({ kind: 'daily', date: utcDay() }));

$('startBtn').addEventListener('click', () => fly({ kind: 'free' }));
$('againBtn').addEventListener('click', startGame);
function backToMenu(): void {
  flight = { kind: 'free' };
  overEl.classList.add('hidden');
  menuEl.classList.remove('hidden');
  game.choosePlane(selectedPlane); // hand back anything borrowed
  look(selectedPlane);
  showSelected();
}
$('changeBtn').addEventListener('click', backToMenu);

// ---------------------------------------------------------------- history

const historyEl = $('history');
let told: GreatBattle = GREAT_BATTLES[0];

/** What really happened, with figures, sources, and where the game departs from it. */
function showHistory(b: GreatBattle): void {
  const h = b.history, make = <K extends keyof HTMLElementTagNameMap>(tag: K, text: string): HTMLElementTagNameMap[K] => Object.assign(document.createElement(tag), { textContent: text });
  told = b;
  $('historyWhen').textContent = h.when;
  $('historyName').textContent = b.name;
  $('historyWhere').textContent = `${h.where}. ${h.between}.`;
  $('historyFigures').replaceChildren(...h.figures.map(([name, value]) => {
    const cell = document.createElement('div');
    cell.append(make('dt', name), make('dd', value));
    return cell;
  }));
  $('historyStory').replaceChildren(...h.story.map((t) => make('p', t)));
  $('historyFacts').replaceChildren(...h.facts.map((t) => make('li', t)));
  $('historyHonest').textContent = h.honest;
  $('historyLinks').replaceChildren('Read more: ', ...h.links.flatMap(([label, url], i) => {
    const a = make('a', `${label} ↗`);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return i ? [' · ', a] : [a];
  }));
  historyEl.classList.remove('hidden');
  historyEl.querySelector('.modal')!.scrollTop = 0;
}
const closeHistory = (): void => historyEl.classList.add('hidden');
const turnHistory = (step: number): void => showHistory(GREAT_BATTLES[(GREAT_BATTLES.indexOf(told) + step + GREAT_BATTLES.length) % GREAT_BATTLES.length]);
$('historyPrev').addEventListener('click', () => turnHistory(-1));
$('historyNext').addEventListener('click', () => turnHistory(1));
$('historyClose').addEventListener('click', closeHistory);
$('missionHistory').addEventListener('click', () => showHistory(battleOf(battleAt)));

const aboutEl = $('about');
/** Leafed through in the order they stand in the hangar. */
const SHELF: PlaneType[] = ERAS.flatMap((era) => planesOf(era.id).map((p) => p.id));
let reading: PlaneType = SHELF[0];

function showAbout(id: PlaneType): void {
  const def = PLANE_MAP[id], h = HISTORY[id];
  if (!def || !h) return;
  reading = id;
  showThumb($('aboutThumb') as HTMLImageElement, id);
  $('aboutEra').textContent = `${ERAS.find((e) => e.id === def.era)!.label.toUpperCase()} · ${SHELF.indexOf(id) + 1} OF ${SHELF.length}`;
  $('aboutName').textContent = def.label;
  $('aboutRole').textContent = `${h.role} by ${h.maker}, ${h.country}`;
  const speed = h.kmh ? `${h.kmh.toLocaleString()} km/h (${Math.round(h.kmh / 1.609344).toLocaleString()} mph)${h.mach ? `, Mach ${h.mach}` : ''}` : 'Unknown';
  const figures: [string, string][] = [
    ['First flight', h.flew], ['Built', h.built], ['Crew', h.crew],
    [h.pace ?? 'Top speed', speed], ['Wingspan', `${h.span} m (${Math.round(h.span / 0.3048)} ft)`], ['Engine', h.engine],
  ];
  $('aboutFigures').replaceChildren(...figures.map(([name, value]) => {
    const cell = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = name;
    dd.textContent = value;
    cell.append(dt, dd);
    return cell;
  }));
  $('aboutMark').textContent = `Speed, size, crew and engine are for the ${h.mark}.`;
  const lines = (tag: 'p' | 'li', texts: string[]) => texts.map((text) => Object.assign(document.createElement(tag), { textContent: text }));
  $('aboutStory').replaceChildren(...lines('p', h.story));
  $('aboutFacts').replaceChildren(...lines('li', h.facts));
  ($('aboutWiki') as HTMLAnchorElement).href = `https://en.wikipedia.org/wiki/${encodeURI(h.wiki)}`;
  // From a briefing the aircraft is already settled.
  const pick = $('aboutPick') as HTMLButtonElement, lent = [$('campaign'), $('daily')].some((s) => !s.classList.contains('hidden'));
  pick.classList.toggle('hidden', lent);
  pick.disabled = !unlocked(id);
  pick.textContent = pick.disabled ? `🔒 ${def.xp.toLocaleString()} XP` : 'CHOOSE THIS PLANE';
  aboutEl.classList.remove('hidden');
  aboutEl.querySelector('.modal')!.scrollTop = 0;
}

const closeAbout = (): void => aboutEl.classList.add('hidden');
const leaf = (step: number): void => showAbout(SHELF[(SHELF.indexOf(reading) + step + SHELF.length) % SHELF.length]);
$('aboutPrev').addEventListener('click', () => leaf(-1));
$('aboutNext').addEventListener('click', () => leaf(1));
$('aboutClose').addEventListener('click', closeAbout);
$('aboutPick').addEventListener('click', () => {
  pickPlane(reading);
  closeAbout();
  showSelected();
});
$('missionAbout').addEventListener('click', () => showAbout(briefed.plane));
$('dailyAbout').addEventListener('click', () => showAbout(today().plane));

function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen();
}
$('fsBtn').addEventListener('click', toggleFullscreen);

window.addEventListener('keydown', (e) => {
  if ((e.target as HTMLElement | null)?.tagName === 'INPUT') return;
  if (!historyEl.classList.contains('hidden')) {
    if (e.key === 'Escape') closeHistory();
    else if (e.key === 'ArrowLeft') turnHistory(-1);
    else if (e.key === 'ArrowRight') turnHistory(1);
    return;
  }
  if (!aboutEl.classList.contains('hidden')) {
    if (e.key === 'Escape') closeAbout();
    else if (e.key === 'ArrowLeft') leaf(-1);
    else if (e.key === 'ArrowRight') leaf(1);
    return;
  }
  const sheets = [helpEl, $('keys'), $('campaign'), $('daily')];
  if (e.key === 'Escape') for (const s of sheets) s.classList.add('hidden');
  if (sheets.some((s) => !s.classList.contains('hidden')) || !$('debrief').classList.contains('hidden')) return; // a dialog is open
  const inHangar = !menuEl.classList.contains('hidden');
  if (inHangar && e.key.startsWith('Arrow')) return walkHangar(e.key);
  if (inHangar && e.key === 'Enter' && (e.target as HTMLElement | null)?.classList.contains('plane-card')) {
    e.preventDefault(); // the card is chosen already, so Enter flies it
    if (unlocked(shownPlane)) startGame();
    return;
  }
  if (e.key === 'Enter' && game.state !== 'playing' && !(inHangar && !unlocked(shownPlane)) && (e.target as HTMLElement | null)?.tagName !== 'BUTTON') startGame();
  if (e.key.toLowerCase() === 'f' && !e.repeat) toggleFullscreen();
});

// ---------------------------------------------------------------- touch controls

const touchEl = $('touch');
let touchEnabled = false;

/** Joystick and buttons appear only on touch devices, and only while flying. */
function updateTouchVisibility(): void {
  const peace = flight.kind === 'mission' ? flight.mission.peace : undefined, odd = flight.kind === 'mission' ? flight.mission.strange : undefined, unarmed = !!peace || (!!odd && !odd.armed);
  touchEl.classList.toggle('hidden', !(touchEnabled && game.state === 'playing'));
  const hunt = !!odd && !!RULES[odd.land].hunt;
  $('specialBtn').textContent = hunt ? '🚀' : '✨';
  $('specialBtn').classList.toggle('hidden', hunt ? false : odd && (unarmed || odd.land === 'jungle' || odd.land === 'side') ? !RULES[odd.land].x : peace ? peace.kind !== 'drops' && peace.kind !== 'fires' : (SPECIALS[flownPlane()]?.kind ?? 'gunners') === 'gunners' && !isCivil(PLANE_MAP[flownPlane()]));
  // In the levels in full 3D the two triggers are the throttle; a shooter keeps its guns, and has a brake for the bombs.
  const free = !!odd && !!RULES[odd.land].free;
  for (const [id, sign, pedal, name] of [['bombBtn', '💣', '🐢', 'Slower'], ['fireBtn', '🔥', '⏩', 'Faster']]) {
    $(id).classList.toggle('hidden', unarmed && !free);
    const throttle = free && !(hunt && id === 'fireBtn');
    $(id).textContent = throttle ? pedal : sign;
    $(id).setAttribute('aria-label', throttle ? name : id === 'bombBtn' ? 'Drop a bomb' : 'Fire the guns');
  }
}

function enableTouch(): void {
  if (touchEnabled) return;
  touchEnabled = true;
  wireTouch();
  updateTouchVisibility();
}

if (
  'ontouchstart' in window ||
  navigator.maxTouchPoints > 0 ||
  window.matchMedia('(pointer: coarse)').matches
) {
  enableTouch();
} else {
  // Fallback: the first real touch anywhere proves this is a touch device.
  window.addEventListener('touchstart', enableTouch, { once: true });
}

function wireTouch(): void {
  const stick = $('stick');
  const nub = $('stickNub');

  const DEAD = 14; // px of drag before a direction engages
  const held = new Set<string>();
  const setDir = (key: string, on: boolean) => {
    if (on && !held.has(key)) {
      held.add(key);
      game.press(key);
    } else if (!on && held.has(key)) {
      held.delete(key);
      game.release(key);
    }
  };

  let origin: { x: number; y: number } | null = null;
  const handle = (e: TouchEvent) => {
    e.preventDefault();
    const t = e.targetTouches[0];
    if (!t) return;
    if (!origin) origin = { x: t.clientX, y: t.clientY };
    const dx = t.clientX - origin.x;
    const dy = t.clientY - origin.y;
    const clamp = (v: number) => Math.max(-44, Math.min(44, v));
    nub.style.transform = `translate(${clamp(dx)}px, ${clamp(dy)}px)`;
    setDir('ArrowLeft', dx < -DEAD);
    setDir('ArrowRight', dx > DEAD);
    setDir('ArrowUp', dy < -DEAD);   // drag up = climb
    setDir('ArrowDown', dy > DEAD);
  };
  stick.addEventListener('touchstart', handle, { passive: false });
  stick.addEventListener('touchmove', handle, { passive: false });
  stick.addEventListener('touchend', (e) => {
    e.preventDefault();
    origin = null;
    nub.style.transform = '';
    for (const key of [...held]) setDir(key, false);
  });

  const bindButton = (id: string, key: string) => {
    const el = $(id);
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      game.press(key);
    }, { passive: false });
    el.addEventListener('touchend', (e) => {
      e.preventDefault();
      game.release(key);
    });
  };
  bindButton('fireBtn', ' ');
  bindButton('bombBtn', 'b');
  bindButton('zoomBtn', 'z');
  bindButton('specialBtn', 'x');
}

// Fixed-ish timestep loop with a delta clamp so tab-switches don't teleport things.
let last = performance.now();
function frame(now: number): void {
  // A frame's timestamp can predate `last` after a slow start; never run time backwards.
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
  last = now;
  game.update(dt, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
