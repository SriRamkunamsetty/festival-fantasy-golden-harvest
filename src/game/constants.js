export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const ZONE_ORDER = [
  'golden_fields',
  'sugarcane_forest',
  'sun_temple',
  'harvest_river',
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
  sun_sanctuary: {
    id: 'sun_sanctuary',
    roman: 'Zone V',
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
  { id: 'harvest_hero', title: 'Savior of the Harvest', desc: 'Awaken the Sun Guardian and restore the kingdom.' }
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
