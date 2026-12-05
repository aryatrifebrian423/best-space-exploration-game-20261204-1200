// Starfall Frontier — the ship's codex.
// Every world, threat and resource has a lore entry the player can read
// in game (press H on the star map). The codex is the game's memory of
// the frontier: what the first surveyors wrote down, and what they warned
// about. It is real game content — the H key opens it, and the survey
// screen quotes it.

export const CODEX_WORLDS = {
  cinderfall: 'First surveyed 214 years ago by the drone-ship Vantage. Its calderas vent helium-3 in geysers tall enough to see from orbit. The glass rivers are not water: they are silicon, melted and re-frozen a thousand times.',
  pyralis: 'A foundry-world. Someone built smelters here before the Collapse and stamped every ingot with a sigil no archive recognises. The furnaces are cold, but the ingot field is still worth a fortune in titanium.',
  'ashen-relay': 'A listening post that went silent mid-sentence, 41 years ago. Its last broadcast, decoded from the archive vault, is three words: "it hears us". Its dishes still track the Hollow Star.',
  mirehold: 'A moon of black water. The reed-islands drift; the charts of them are never right twice. Under the mire, ice lenses hold spores older than the expedition — do not thaw them aboard.',
  vessk: 'A hollow planetoid grown through with xenocrystals that hum in B-flat when the star wind rises. The caves sing a scale no human music uses. Record it; the archive pays for it.',
  halcyon: 'Generation ark SS Halcyon, dead in the belt for 214 years. Her manifest lists a cargo that was never delivered: sealed Relic Data, precursor archive fragments. Her crew is gone. Her hold is not empty.',
  'tempest9': 'An ocean world under permanent hurricane. Lightning walks the waves in sheets, and icebergs the size of cities drift the storm seas. The storm eye is calm, and the lightning harvest there is the richest in the Reach.',
  frostmere: 'A white world of pressure ridges and frozen methane lakes. Something glints under the ice near the southern ridge — a xenocrystal seam, the surveyors think, but the glint moves between passes.',
  'the-maw': 'Not a planet. A mouth. The Leviathan of Hollow Star nests here, and it collects ships the way other creatures collect shells. Chart it, log it, and leave. Do not linger. Do not knock.',
};

export const CODEX_THREATS = {
  reavers: 'Void Reavers: cut-throat raiders in patched hulls, flying ships held together with spite and welding. They take fuel or cargo — never both, never nothing. Shield Plating turns them away.',
  storm: 'The Ashen Storm: a wall of burning ash sweeping Ember Reach, born in Ember Prime\'s corona. It eats fuel, blinds scanners, and does not negotiate. Give it a wide berth.',
  leviathan: 'The Leviathan of Hollow Star: a creature the size of a station, older than the colonies. It does not chase. It waits — and the Maw is where it waits. Every chart of the Maw is also a warning.',
};

export const CODEX_RESOURCES = {
  helium3: 'Helium-3: reactor fuel, vented from calderas and storm seas. The Kestrel burns it by the tonne; the stations pay 40 credits a unit.',
  titanium: 'Titanium: hull plating, smelted on forge worlds. Every repair, every upgrade, starts with titanium.',
  xenocrystals: 'Xenocrystals: jump-drive focusing lenses, grown only in singing caves and under frozen lakes. 90 credits a unit, and worth every one.',
  waterIce: 'Water Ice: life support and reaction mass. Cheap, heavy, and the difference between a crew that drinks and one that does not.',
  relicData: 'Relic Data: precursor archive fragments. Nobody knows who the precursors were. Everybody knows what their data is worth: 150 credits a fragment.',
};

export const CODEX_SYSTEMS = {
  ember: 'Ember Reach: a young red giant still burning off its birth cloud. Ash drifts between the worlds, and the storm front never truly leaves.',
  veiled: 'The Veiled Belt: a dense asteroid belt that hides a swamp moon, a crystal planetoid and a dead ark. Scanners lie here; trust your eyes.',
  hollow: 'Hollow Star: a white dwarf with a hollow note in its song. Something vast sleeps in the dark between its worlds. Chart them anyway.',
};

export function codexEntries() {
  return [
    { title: 'THE THREE SYSTEMS', kind: 'system', items: Object.entries(CODEX_SYSTEMS) },
    { title: 'THE NINE WORLDS', kind: 'world', items: Object.entries(CODEX_WORLDS) },
    { title: 'THE THREE THREATS', kind: 'threat', items: Object.entries(CODEX_THREATS) },
    { title: 'THE FIVE RESOURCES', kind: 'resource', items: Object.entries(CODEX_RESOURCES) },
  ];
}
