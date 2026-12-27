export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const ZONE_ORDER = [
  'golden_fields',
  'sugarcane_forest',
  'sun_temple',
  'harvest_river',
  'monsoon_terraces',
  'sky_citadel',
  'sun_sanctuary'
];

export const ZONE_META = {
  golden_fields: {
    id: 'golden_fields',
    roman: 'Zone I',
    name: 'Golden Paddy Fields',
    shortName: 'Paddy Fields',
    icon: '🌾',
    tagline: 'Restore withered crops, solve the Living Kolam & cook Pongal.',
    color: '#e6a82e'
  },
  sugarcane_forest: {
    id: 'sugarcane_forest',
    roman: 'Zone II',
    name: 'Mystic Sugarcane Forest',
    shortName: 'Sugarcane Grove',
    icon: '🎋',
    tagline: 'Climb living vines, defeat Withered Guardians & awaken Sunlight Burst.',
    color: '#34a868'
  },
  sun_temple: {
    id: 'sun_temple',
    roman: 'Zone III',
    name: 'Ancient Sun Temple',
    shortName: 'Sun Temple',
    icon: '🛕',
    tagline: 'Align the golden prism mirrors & recover the Sun Crystal shard.',
    color: '#f0b842'
  },
  harvest_river: {
    id: 'harvest_river',
    roman: 'Zone IV',
    name: 'River of Harvest',
    shortName: 'Harvest River',
    icon: 'LOTUS',
    displayIcon: '🪷',
    tagline: 'Spin the ancient water wheels & cross floating lotus islands.',
    color: '#3cc8b4'
  },
  monsoon_terraces: {
    id: 'monsoon_terraces',
    roman: 'Zone V',
    name: 'Twilight Monsoon Terraces',
    shortName: 'Monsoon Cliffs',
    icon: '⛈',
    tagline: 'Brave twilight rain, ignite storm braziers & weave the 9-point Kolam.',
    color: '#6ca6f5'
  },
  sky_citadel: {
    id: 'sky_citadel',
    roman: 'Zone VI',
    name: 'Floating Sky Citadel',
    shortName: 'Sky Citadel',
    icon: '☁',
    tagline: 'Leap across sky islands, align the Cloud Mirrors & claim the Sky Crown.',
    color: '#ffbe66'
  },
  sun_sanctuary: {
    id: 'sun_sanctuary',
    roman: 'Zone VII',
    name: 'Sun Guardian Sanctuary',
    shortName: 'Sun Sanctuary',
    icon: '☼',
    tagline: 'Confront the Withered Sun Guardian & restore the Sun Crystal.',
    color: '#ff963b'
  }
};

export const ACHIEVEMENTS = [
  { id: 'first_bloom', title: 'First Bloom', desc: 'Restore your first withered crop or vine.' },
  { id: 'kolam_master', title: 'Kolam Weaver', desc: 'Complete a sacred Living Kolam puzzle.' },
  { id: 'pongal_chef', title: 'Pongalo Pongal!', desc: 'Cook the Magical Pongal Pot over the hearth.' },
  { id: 'cattle_friend', title: 'Friend of Velli', desc: 'Rescue and soothe the Sacred White Cattle.' },
  { id: 'sun_bearer', title: 'Bearer of Sunlight', desc: 'Unlock the Sunlight Burst ability.' },
  { id: 'prism_sage', title: 'Light Bender', desc: 'Solve the Ancient Sun Temple mirror puzzle.' },
  { id: 'river_keeper', title: 'Keeper of the Flow', desc: 'Restore the water wheels at the River of Harvest.' },
  { id: 'storm_tamer', title: 'Monsoon Tamer', desc: 'Light the ancient storm braziers in Twilight Monsoon Terraces.' },
  { id: 'sky_ascendant', title: 'Sky Ascendant', desc: 'Claim the Sky Crown inside Floating Sky Citadel.' },
  { id: 'harvest_hero', title: 'Savior of the Harvest', desc: 'Awaken the Sun Guardian and restore the kingdom.' },
  { id: 'city_architect', title: 'Royal Architect', desc: 'Build 5 or more structures in the Harvest Kingdom City.' }
];

export const CITY_BUILDINGS = [
  {
    id: 'hut',
    name: 'Thatched Village Hut',
    icon: '🛖',
    cost: 4,
    prosperity: 12,
    desc: 'Cozy home with marigold garland & glowing lantern.',
    unlock: () => true
  },
  {
    id: 'lamp_row',
    name: 'Brass Lamp Avenue',
    icon: '🪔',
    cost: 3,
    prosperity: 8,
    desc: 'Radiant Kuthu Vilakku lamps illuminating the plaza.',
    unlock: () => true
  },
  {
    id: 'sugarcane_arch',
    name: 'Sugarcane Festival Arch',
    icon: '🎋',
    cost: 5,
    prosperity: 16,
    desc: 'Celebratory Pongal gateway woven with fresh cane.',
    unlock: (s) => s.ingredients.sugarcane || s.victory
  },
  {
    id: 'windmill',
    name: 'Golden Granary Windmill',
    icon: '🌾',
    cost: 7,
    prosperity: 22,
    desc: 'Spinning mill storing bumper golden rice harvests.',
    unlock: (s) => s.ingredients.rice || s.victory
  },
  {
    id: 'velli_shrine',
    name: 'Velli Cattle Pavilion',
    icon: '🐄',
    cost: 8,
    prosperity: 26,
    desc: 'Ornate ceremonial shelter honoring sacred cattle.',
    unlock: (s) => s.relics.goldenBell || s.ingredients.milk || s.victory
  },
  {
    id: 'pongal_plaza',
    name: 'Eternal Pongal Courtyard',
    icon: '🍲',
    cost: 10,
    prosperity: 32,
    desc: 'Grand hearth monument steaming with festival joy.',
    unlock: (s) => s.relics.pongalBlessing || s.solvedPuzzles.pongal_pot
  },
  {
    id: 'lotus_fountain',
    name: 'Turquoise Lotus Fountain',
    icon: '🪷',
    cost: 11,
    prosperity: 36,
    desc: 'Shimmering water sanctuary blooming with lotus.',
    unlock: (s) => s.relics.riverLotus
  },
  {
    id: 'sun_obelisk',
    name: 'Golden Sun Obelisk',
    icon: '☼',
    cost: 12,
    prosperity: 42,
    desc: 'Carved spire channeling pure solar harmony.',
    unlock: (s) => s.relics.sunShard
  },
  {
    id: 'storm_conservatory',
    name: 'Monsoon Conservatory',
    icon: '⛈',
    cost: 13,
    prosperity: 46,
    desc: 'Lush glass-and-stone garden watered by twilight rain.',
    unlock: (s) => s.relics.stormLotus
  },
  {
    id: 'sky_gopuram',
    name: 'Grand Sky Gopuram',
    icon: '🛕',
    cost: 18,
    prosperity: 65,
    desc: 'Crown jewel Dravidian tower touching the golden clouds!',
    unlock: (s) => s.relics.skyCrown || s.victory
  }
];

export const ABILITIES = {
  pulse: {
    key: 'J',
    name: 'Life Pulse',
    cost: 15,
    cooldown: 0.7
  },
  growth: {
    key: 'K',
    name: 'Nature Growth',
    cost: 22,
    cooldown: 1.2
  },
  sunburst: {
    key: 'L',
    name: 'Sunlight Burst',
    cost: 28,
    cooldown: 1.15
  }
};

export const STORAGE_KEY = 'festival_fantasy_golden_harvest_v1';

export const STORY_SLIDES = [
  {
    chapter: 'Chapter I',
    heading: 'The Golden Harmony',
    body: 'For centuries, the Kingdom of Golden Harvest thrived under the Sun Guardian’s warmth. Every Pongal, villagers offered golden rice, sugarcane, milk, and glowing kolams in joyful gratitude.',
    palette: ['#ffdf78', '#f19c2e', '#5a2d0c'],
    motif: 'sun_village'
  },
  {
    chapter: 'Chapter II',
    heading: 'The Coming of The Wither',
    body: 'An ancient shadow called The Wither crept into the Sun Temple and corrupted the sacred Sun Crystal. Golden fields turned grey, rivers ran dry, and the Sun Guardian fell into tormented slumber.',
    palette: ['#5c4266', '#2b1e36', '#110a16'],
    motif: 'wither_shadow'
  },
  {
    chapter: 'Chapter III',
    heading: 'Aru, Keeper of Life',
    body: 'Young Aru awakens with the forgotten blessing of Nature Restoration — a living emerald pulse capable of blooming dead crops, growing sacred vines, and mending corrupted earth.',
    palette: ['#72f5a6', '#1d8a50', '#12291c'],
    motif: 'aru_pulse'
  },
  {
    chapter: 'Chapter IV',
    heading: 'Restore the Harvest',
    body: 'Gather the Pongal offerings, reunite with Velli the sacred white bull, recover the Sun Crystal fragments across the realm, and awaken the Sun Guardian before the festival twilight ends!',
    palette: ['#ffe694', '#38c7b0', '#2b170b'],
    motif: 'temple_call'
  }
];
