// Starfall Frontier — game configuration and world data.
// Every named place, resource, threat and upgrade in the game lives here
// so the dossier outline reads like a star chart, not a code dump.

export const GAME_TITLE = 'STARFALL FRONTIER';
export const GAME_SUBTITLE = '3 systems · 9 worlds · 5 resources · 3 named threats';
export const SHIP_NAME = 'Kestrel';
export const EXPEDITION_DAYS = 30;
export const START_FUEL = 100;
export const START_CREDITS = 120;

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// --- Resources ---------------------------------------------------------------
export const RESOURCES = {
  helium3:      { name: 'Helium-3',     short: 'He-3',  color: '#7fe7ff', value: 40,  use: 'Reactor fuel — sells high at any station' },
  titanium:     { name: 'Titanium',     short: 'Ti',    color: '#c8d2dc', value: 25,  use: 'Hull plating and repairs' },
  xenocrystals: { name: 'Xenocrystals', short: 'Xe',    color: '#c07fff', value: 90,  use: 'Jump-drive focusing lenses' },
  waterIce:     { name: 'Water Ice',    short: 'H₂O',   color: '#9fd8ff', value: 18,  use: 'Life support and reaction mass' },
  relicData:    { name: 'Relic Data',   short: 'REL',   color: '#ffd76a', value: 150, use: 'Precursor archive fragments — priceless' },
};
export const RESOURCE_KEYS = Object.keys(RESOURCES);

// --- Star systems ------------------------------------------------------------
export const SYSTEMS = [
  {
    id: 'ember', name: 'Ember Reach', color: '#ff9a3d', star: 'Ember Prime',
    desc: 'A young red giant still burning off its birth cloud. Ash drifts between the worlds.',
    hazard: 'Ashen Storm', x: 300, y: 300,
  },
  {
    id: 'veiled', name: 'the Veiled Belt', color: '#7fd8a4', star: 'Veilstar',
    desc: 'A dense asteroid belt hides a swamp moon and a dead ship. Scanners lie here.',
    hazard: 'Belt Static', x: 940, y: 250,
  },
  {
    id: 'hollow', name: 'Hollow Star', color: '#b78cff', star: 'The Hollow Star',
    desc: 'A white dwarf with a hollow note in its song. Something vast sleeps in the dark.',
    hazard: 'The Leviathan', x: 640, y: 610,
  },
];

// --- Worlds: 9 named planets / sites -----------------------------------------
// x,y are map coordinates; orbit radius is cosmetic; survey yields resources.
export const WORLDS = [
  {
    id: 'cinderfall', name: 'Cinderfall', system: 'ember', kind: 'Lava World',
    color: '#ff5a2a', radius: 26, x: 205, y: 205,
    blurb: 'Rivers of glass run under a sky of ash. Helium-3 vents hiss from the calderas.',
    resources: { helium3: 4, titanium: 2 }, credits: 90,
    discovery: 'Caldera vent mapped — He-3 geysers charted for the first time.',
    sites: ['Caldera Vent', 'Glass River', 'Obsidian Field'],
  },
  {
    id: 'pyralis', name: 'Pyralis', system: 'ember', kind: 'Forge World',
    color: '#ffb347', radius: 22, x: 400, y: 380,
    blurb: 'An ancient foundry-world, its smelters cold for a thousand years. Titanium ingots litter the yards.',
    resources: { titanium: 5, helium3: 1 }, credits: 70,
    discovery: 'Foundry yard surveyed — pre-collapse smelter stamps recovered.',
    sites: ['Smelter Yard', 'Ingot Field', 'Furnace Gate'],
  },
  {
    id: 'ashen-relay', name: 'Ashen Relay', system: 'ember', kind: 'Listening Station',
    color: '#e8e8e8', radius: 15, x: 320, y: 140,
    blurb: 'A listening post that went silent mid-sentence. Its dishes still track the Hollow Star.',
    resources: { relicData: 1, titanium: 1 }, credits: 110,
    discovery: 'Relay logs recovered — the last broadcast names the Leviathan.',
    sites: ['Dish Array', 'Comms Deck', 'Archive Vault'],
  },
  {
    id: 'mirehold', name: 'Mirehold', system: 'veiled', kind: 'Swamp Moon',
    color: '#6fbf5a', radius: 20, x: 850, y: 170,
    blurb: 'A moon of black water and floating reed-islands. Water ice hides under the mire.',
    resources: { waterIce: 5, xenocrystals: 1 }, credits: 60,
    discovery: 'Mire core sampled — ice lenses under the swamp hold old spores.',
    sites: ['Reed Islands', 'Black Mire', 'Ice Lens'],
  },
  {
    id: 'vessk', name: 'Vessk', system: 'veiled', kind: 'Crystal Caves',
    color: '#c07fff', radius: 24, x: 1030, y: 330,
    blurb: 'A hollow planetoid grown through with singing xenocrystals. The caves hum in B-flat.',
    resources: { xenocrystals: 4, waterIce: 1 }, credits: 130,
    discovery: 'Crystal choir recorded — the caves sing a pre-collapse scale.',
    sites: ['Choir Cavern', 'Prism Shaft', 'Echo Gallery'],
  },
  {
    id: 'halcyon', name: 'SS Halcyon', system: 'veiled', kind: 'Derelict Ark',
    color: '#9fb4c8', radius: 17, x: 930, y: 130,
    blurb: 'A generation ark, dead in the belt for 214 years. Her manifest lists a cargo that was never delivered.',
    resources: { relicData: 2, titanium: 2 }, credits: 160,
    discovery: 'Ark manifest decrypted — Relic Data cache in the sealed hold.',
    sites: ['Bridge', 'Sealed Hold', 'Hydroponics'],
  },
  {
    id: 'tempest9', name: 'Tempest-9', system: 'hollow', kind: 'Storm Seas',
    color: '#4dc3ff', radius: 25, x: 540, y: 520,
    blurb: 'An ocean world under permanent hurricane. Lightning walks the waves; ice bergs the size of cities drift.',
    resources: { waterIce: 4, helium3: 2 }, credits: 80,
    discovery: 'Storm eye entered — lightning harvest logged, berg charts updated.',
    sites: ['Storm Eye', 'Berg Field', 'Lightning Shelf'],
  },
  {
    id: 'frostmere', name: 'Frostmere', system: 'hollow', kind: 'Ice World',
    color: '#bfe9ff', radius: 21, x: 760, y: 700,
    blurb: 'A white world of pressure ridges and frozen methane lakes. Something glints under the ice.',
    resources: { waterIce: 3, xenocrystals: 2 }, credits: 100,
    discovery: 'Sub-glacial glint excavated — a xenocrystal seam under the methane lake.',
    sites: ['Methane Lake', 'Pressure Ridge', 'Glint Seam'],
  },
  {
    id: 'the-maw', name: 'The Maw', system: 'hollow', kind: 'Leviathan Lair',
    color: '#8a5cff', radius: 28, x: 640, y: 470,
    blurb: 'Not a planet. A mouth. The Leviathan of Hollow Star nests here, and it collects ships.',
    resources: { relicData: 3, xenocrystals: 2 }, credits: 220,
    discovery: 'Leviathan nesting ground charted — and survived. Barely.',
    sites: ['Nesting Ground', 'Bone Field', 'The Gullet'],
  },
];

// --- Threats -----------------------------------------------------------------
export const THREATS = [
  { id: 'reavers', name: 'Void Reavers', kind: 'Pirate raiders',
    desc: 'Cut-throat raiders in patched hulls. They take fuel or cargo — never both, never nothing.' },
  { id: 'storm', name: 'the Ashen Storm', kind: 'Stellar weather',
    desc: 'A wall of burning ash sweeping Ember Reach. It eats fuel and blinds scanners.' },
  { id: 'leviathan', name: 'the Leviathan of Hollow Star', kind: 'Apex predator',
    desc: 'A creature the size of a station. It does not chase. It waits — and the Maw is where it waits.' },
];

// --- Upgrades ----------------------------------------------------------------
export const UPGRADES = [
  { id: 'tanks',   name: 'Extended Tanks',  cost: 150, desc: '+40 max fuel. More range, fewer hard choices.', apply: 'fuel' },
  { id: 'scanner', name: 'Deep Scanner',    cost: 180, desc: 'Scan reveals 2 worlds at once and doubles scan range.', apply: 'scan' },
  { id: 'shield',  name: 'Shield Plating',  cost: 200, desc: 'Survive one Void Reaver raid with no loss.', apply: 'shield' },
  { id: 'thrusters', name: 'Ion Thrusters', cost: 220, desc: 'Hops cost 25% less fuel. The Kestrel sips instead of gulps.', apply: 'fuel-eff' },
  { id: 'hold',    name: 'Expanded Hold',   cost: 120, desc: '+50% credits from every survey. Room for one more crate.', apply: 'hold' },
];

// --- Random events -----------------------------------------------------------
export const EVENTS = [
  { id: 'flare', name: 'Solar Flare', text: 'A flare from Ember Prime washes over the Kestrel. Scanners reboot; fuel lines hold.', fuel: -6, credits: 0 },
  { id: 'reavers', name: 'Void Reaver Ambush', text: 'Reaver cutters drop out of the dark and demand a toll.', fuel: -12, credits: -40 },
  { id: 'asteroids', name: 'Asteroid Field', text: 'The Kestrel threads a tumbling field. Hull grazed, cargo intact.', fuel: -8, credits: 0 },
  { id: 'cache', name: 'Drifting Cache', text: 'A sealed supply pod, still warm. Someone lost it; you found it.', fuel: 10, credits: 60 },
  { id: 'signal', name: 'Ghost Signal', text: 'A repeating signal in an old code. It decodes to a star chart fragment.', fuel: 0, credits: 90 },
  { id: 'storm', name: 'Ashen Storm Front', text: 'Burning ash scours the hull. The storm passes; the Kestrel endures.', fuel: -10, credits: 0 },
];

// --- Scoring -----------------------------------------------------------------
export const SCORE = {
  worldSurveyed: 300,
  relicBonus: 150,
  resourceCredit: 1, // per credit earned
  dayBonus: 25,      // per day left at win
  threatSurvived: 120,
};
