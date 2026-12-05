// Starfall Frontier — the crew of the Kestrel.
// Five named crew with roles and voices. They speak in the discovery log:
// one of them comments on every completed survey, so the log reads like a
// ship's company, not a spreadsheet.

export const CREW = [
  { name: 'Capt. Ilya Voss', role: 'Expedition Lead', voice: 'steady',
    quote: 'Log it, chart it, move on. The frontier does not wait for applause.' },
  { name: 'Dr. Sen Okafor', role: 'Xenogeologist', voice: 'excited',
    quote: 'Do you see these strata? Nobody has ever seen these strata!' },
  { name: 'Rin Takara', role: 'Pilot', voice: 'dry',
    quote: 'Fuel is life, Captain. I fly like it, because it is.' },
  { name: 'Maro Venn', role: 'Engineer', voice: 'gruff',
    quote: 'She held together. She always holds together. Mostly.' },
  { name: 'Ada Quill', role: 'Archivist', voice: 'quiet',
    quote: 'Every relic is a sentence. I am learning the language.' },
];

// A crew member's remark on a completed survey, chosen by world.
export function surveyRemark(worldId) {
  const hash = [...worldId].reduce((a, c) => a + c.charCodeAt(0), 0);
  const member = CREW[hash % CREW.length];
  const lines = {
    cinderfall: 'Voss: "Calderas mapped. The geysers alone pay for this leg."',
    pyralis: 'Okafor: "Smelter stamps! Pre-Collapse, and not in any archive I know."',
    'ashen-relay': 'Quill: "The last broadcast names the Leviathan. I wish it did not."',
    mirehold: 'Venn: "Spores under the ice. We are NOT thawing them aboard."',
    vessk: 'Okafor: "The caves are singing in B-flat. Record everything."',
    halcyon: 'Quill: "The manifest is real. The hold is real. Take the data and go."',
    'tempest9': 'Takara: "Flew the storm eye. Once. Never again, Captain. Once."',
    frostmere: 'Venn: "The glint moved between passes. I am logging that and moving on."',
    'the-maw': 'Voss: "Charted. Logged. Leaving. That is an order, not a suggestion."',
  };
  return lines[worldId] || `${member.name}: "Another world in the book."`;
}

export function crewRosterText() {
  return CREW.map((c) => `${c.name} — ${c.role}`).join('  ·  ');
}
