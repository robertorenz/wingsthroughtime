/** Finding an aircraft in the hangar: by name, maker, country, year, era or kind. */
import { HISTORY } from './history';
import { ERAS, PLANES, isCivil, type PlaneDef, type PlaneType } from './planes';

/** Other words for a country, by a word that stands in `History.country`. */
const PEOPLES: [RegExp, string][] = [
  [/United States/, 'usa america american'], [/United Kingdom/, 'uk britain great british england english'], [/German/, 'german deutschland'],
  [/Soviet Union|Russia/, 'russia russian ussr soviet'], [/Ukraine/, 'ukrainian'], [/France/, 'french'], [/Ital/, 'italian'], [/Japan/, 'japanese'],
  [/Canada/, 'canadian'], [/Sweden/, 'swedish'], [/Spain/, 'spanish'], [/Poland/, 'polish'], [/Switzerland/, 'swiss'], [/China/, 'chinese'],
  [/Netherlands/, 'dutch holland'], [/Australia/, 'australian'], [/Austria/, 'austrian hungarian'], [/Mexico/, 'mexican'],
  [/Argentina/, 'argentine argentinian argentinean'], [/Europe/, 'european france germany united kingdom spain'],
];

/** What the history does not say in so many words: whose colours it wears, a nickname, or the kind of aircraft. */
const ALSO: Partial<Record<PlaneType, string>> = {
  supercub: 'pa18 l18 l21 bush', pawnee: 'pa25 agricultural ag', comanche: 'pa24 max conrad', navajo: 'pa31 chieftain', seneca: 'pa34', malibu: 'pa46 m350 mirage meridian', aztec: 'pa23 pa27 apache', tomahawk: 'pa38', cheyenne: 'pa42', enforcer: 'pa48 mustang',
  lvlls: 'lv lls argentina argentine argentinian matanza pa28 140 cruiser', birddog: 'o1 l19 vietnam korea', a37: 'super tweet t37 tweet vietnam', skymaster: '337 o2 push pull vietnam', c150: '152 aerobat', citation: '500', citationx: '750 ten', c195: '190 lc126', c310: 'sky king songbird u3 blue canoe', c185: '180 u17 bush', agwagon: '188 agtruck agricultural ag',
  superetendard: 'argentina argentine argentinian navy', qed: 'mexico mexican gee bee sarabia q.e.d. r6 sky conqueror', sonora: 'serie e tololoche quetzalcoatl mexico', microplano: 'serie c', parasol: 'serie h',
  calquin: 'royal eagle', nancu: 'eagle', boyero: 'shepherd', tauro: 'bull agricultural', aura: 'vulture buzzard', halcon: 'falcon', ia38: 'horten orange naranjero', huanquero: 'kurt tank', dl22: 'gaucho', pampa: 'at63', p40: 'china chinese flying tigers', mig17: 'vietnam vietnamese', wright: 'kitty hawk', spirit: 'lindbergh',
  bf109: 'me109', me262: 'swallow schwalbe', pulqui2: 'arrow kurt tank', fw190: 'kurt tank', ho229: 'flying wing', yb49: 'flying wing', ki61: 'tony', ki43: 'oscar', g4m: 'betty', me323: 'giant', a26: 'b26',
};
const BIPLANES = ['wright', 'camel', 'albatros', 'spad', 'bristol', 'd7', 'gladiator', 'nieuport17', 'swordfish', 'se5a', 'gotha', 'rapide', 'an2', 'tigermoth', 'jenny', 'stearman', 'fury', 'vimy',
  'staggerwing', 'pitts', 'dh2', 'muromets', 'be2', 'pup', 'nieuport28', 'breguet14', 'dh4', 'junkersj1', 'hp400', 'felixstowe', 'staaken', 'bis14', 'junebug', 'cody1', 'silverdart', 'farman3', 'coanda',
  'curtissd', 'vinfiz', 'po2', 'cr42', 'tnca', 'azcarate', 'microplano'];
const TRIPLANES = ['dr1', 'soptri', 'ca3', 'roe1', 'ca60'];

/** Lower case, without accents, apostrophes or full stops: "Coandă" is "coanda", "S.E.5a" is "se5a". */
const plain = (text: string): string => text.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f'’.]/g, '');

/** Every word, and every two neighbours run together, so that "Bf 109", "bf-109" and "bf109" are all the same. */
function words(text: string): string[] {
  const w = plain(text).split(/[^a-z0-9]+/).filter(Boolean);
  return [...w, ...w.slice(1).map((next, i) => w[i] + next)];
}

/** What the aircraft is moved by, in the word a person would type. */
function power(engine: string): string {
  if (/turbojet|turbofan|\bjets?\b|afterburner/i.test(engine)) return 'jet';
  if (/turboprop/i.test(engine)) return 'turboprop propeller';
  if (/rocket/i.test(engine)) return 'rocket';
  if (/electric motor/i.test(engine)) return 'electric solar propeller';
  return /^none/i.test(engine) ? 'glider' : 'propeller piston';
}

function index(def: PlaneDef): string[] {
  const h = HISTORY[def.id], era = ERAS.find((e) => e.id === def.era)!;
  const text = [
    def.label, def.id, era.label, String(def.year), `${def.year - (def.year % 10)}s`, ALSO[def.id],
    def.era === 'ww1' && 'ww1 first', def.era === 'ww2' && 'ww2 second', def.era === 'coldwar' && 'cold war', def.era === 'proto' && 'experimental', def.era === 'record' && 'records',
    isCivil(def) && 'civilian', def.floats && 'seaplane flying boat floatplane', BIPLANES.includes(def.id) && 'biplane', TRIPLANES.includes(def.id) && 'triplane',
    h && [h.maker, h.country, h.role, h.mark, power(h.engine), /airliner/i.test(h.role) && 'passenger'].filter(Boolean).join(' '),
    ...PEOPLES.filter(([name]) => h && name.test(h.country)).map(([, more]) => more),
  ];
  return text.filter((t): t is string => !!t).flatMap(words);
}

let shelf: Map<PlaneType, string[]> | undefined;

/** Short codes that begin some other word, and wars with their numbers written out. */
const SAME: [RegExp, string][] = [
  [/\b(?:world war|ww) ?(?:ii|2|two)\b|\bsecond world war\b/g, 'ww2'], [/\b(?:world war|ww) ?(?:i|1|one)\b|\bfirst world war\b/g, 'ww1'],
  [/\bus\b/g, 'usa'], [/\buk\b/g, 'britain'],
];

/** The aircraft that answer to every word of `query`, or null when there is nothing to look for. */
export function findPlanes(query: string): Set<PlaneType> | null {
  const asked = SAME.reduce((q, [from, to]) => q.replace(from, to), plain(query).replace(/[-/]/g, '').replace(/[^a-z0-9]+/g, ' ').trim());
  if (!asked) return null;
  shelf ??= new Map(PLANES.map((p) => [p.id, index(p)]));
  const has = (known: string[], w: string): boolean => known.some((k) => k.startsWith(w)) || (w.length > 3 && w.endsWith('s') && has(known, w.slice(0, -1)));
  return new Set(PLANES.filter((p) => asked.split(' ').every((w) => has(shelf!.get(p.id)!, w))).map((p) => p.id));
}
