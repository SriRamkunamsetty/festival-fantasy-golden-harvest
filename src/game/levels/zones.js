// Data-driven level blueprints for all playable zones of Kingdom of Golden Harvest

export const GROUND_Y = 585;

export const ZONES = {
  golden_fields: {
    id: 'golden_fields',
    theme: 'golden',
    width: 2900,
    spawn: { x: 150, y: 500 },
    groundColor: 0x5c3c1e,
    grassColor: 0x67b546,
    grassHighlight: 0xc2db51,
    hasWaterChannel: { x: 1380, w: 280 },
    platforms: [
      { x: 420, y: 475, w: 150, h: 24, style: 'wood' },
      { x: 640, y: 410, w: 165, h: 24, style: 'earth' },
      { x: 960, y: 460, w: 150, h: 24, style: 'stone' },
      { x: 1380, y: 515, w: 280, h: 20, style: 'bridge' }, // wooden bridge across river channel!
      { x: 1750, y: 465, w: 175, h: 24, style: 'earth' },
      { x: 2020, y: 390, w: 165, h: 24, style: 'stone' },
      { x: 2300, y: 455, w: 155, h: 24, style: 'wood' }
    ],
    growthNodes: [
      { id: 'gf_vine_1', x: 1185, y: 555, targetY: 420, w: 120 }
    ],
    decor: {
      huts: [
        { x: 240, y: GROUND_Y, s: 0.95 },
        { x: 850, y: GROUND_Y, s: 0.88 },
        { x: 1920, y: GROUND_Y, s: 0.92 }
      ],
      windmills: [{ x: 1210, y: GROUND_Y, s: 1.05 }],
      palms: [
        { x: 120, y: GROUND_Y, h: 170, lean: -22 },
        { x: 690, y: GROUND_Y, h: 195, lean: 24 },
        { x: 1690, y: GROUND_Y, h: 185, lean: -18 },
        { x: 2560, y: GROUND_Y, h: 200, lean: 22 }
      ],
      sugarcane: [
        { x: 1090, y: GROUND_Y, h: 145, c: 4 },
        { x: 2150, y: GROUND_Y, h: 165, c: 5 },
        { x: 2470, y: GROUND_Y, h: 155, c: 4 }
      ],
      lamps: [315, 760, 1825, 2670]
    },
    jumpPads: [{ x: 1890, y: GROUND_Y - 12 }],
    cropPatches: [
      { id: 'crop_gf_1', x: 520, y: GROUND_Y },
      { id: 'crop_gf_2', x: 1030, y: GROUND_Y },
      { id: 'crop_gf_3', x: 1840, y: GROUND_Y }
    ],
    crystals: [
      { id: 'c_gf_1', x: 420, y: 430 },
      { id: 'c_gf_2', x: 685, y: 365 },
      { id: 'c_gf_3', x: 960, y: 412 },
      { id: 'c_gf_4', x: 1480, y: 465 },
      { id: 'c_gf_5', x: 1560, y: 465 },
      { id: 'c_gf_6', x: 1765, y: 418 },
      { id: 'c_gf_7', x: 2020, y: 342 },
      { id: 'c_gf_8', x: 2300, y: 405 },
      { id: 'c_gf_9', x: 2520, y: 510 },
      { id: 'c_gf_10', x: 1185, y: 370 }
    ],
    ingredients: [
      { id: 'ing_rice', key: 'rice', name: 'Golden Rice', icon: '🌾', x: 645, y: 368 },
      { id: 'ing_milk', key: 'milk', name: 'Fresh Milk', icon: '🥛', x: 855, y: 530 },
      { id: 'ing_sugarcane', key: 'sugarcane', name: 'Sacred Sugarcane', icon: '🎋', x: 2060, y: 342 }
    ],
    npcs: [
      {
        kind: 'elder',
        name: 'Elder Kavya',
        role: 'Village Keeper',
        x: 330,
        y: GROUND_Y,
        badge: '!',
        dialogue: [
          'Blessings, young Aru! The Wither has stolen warmth from our Sun Crystal and dimmed the golden paddy.',
          'Use Life Pulse [J] to revive the three withered crop plots across the village fields.',
          'Gather Rice, Milk, and Sacred Sugarcane so we can prepare the Magical Pongal Pot at the village hearth!',
          'And please — check on Velli, our sacred white bull, trapped by dark vines east of the bridge.'
        ]
      },
      {
        kind: 'farmer',
        name: 'Velan',
        role: 'Harvest Farmer',
        x: 1620,
        y: GROUND_Y,
        badge: '?',
        dialogue: [
          'Thank the Sun you arrived! The wooden bridge held strong, and our ancient Kolam altar still awaits a true weaver.',
          'Try pressing [K] near the emerald soil nodes to grow living vine platforms!'
        ]
      },
      {
        id: 'velli_npc',
        kind: 'velli',
        name: 'Velli',
        role: 'Sacred Pongal Bull',
        x: 2410,
        y: GROUND_Y,
        trapped: true,
        badge: '♡',
        dialogue: [
          'Moo! Velli shakes his brass bell joyfully as the dark vines melt into blossoms!',
          'Thank you for freeing me, Aru. Accept this Golden Bell Relic — may it guide you to the Sun Temple!'
        ]
      }
    ],
    kolamAltars: [
      { id: 'kolam_fields', x: 1120, y: GROUND_Y, title: 'Village Harvest Kolam', count: 7, rewardCrystals: 6 }
    ],
    pongalPot: { id: 'pongal_pot', x: 750, y: GROUND_Y },
    checkpoints: [
      { id: 'cp_gf_1', x: 1320, y: GROUND_Y },
      { id: 'cp_gf_2', x: 2230, y: GROUND_Y }
    ],
    enemies: [
      { type: 'vine', x: 965, y: 550 },
      { type: 'sprite', x: 1710, y: 405, patrolRange: 95 },
      { type: 'sprite', x: 2180, y: 390, patrolRange: 110 }
    ],
    portal: { x: 2785, y: GROUND_Y, targetZone: 'sugarcane_forest', label: 'Mystic Sugarcane Forest' }
  },

  sugarcane_forest: {
    id: 'sugarcane_forest',
    theme: 'forest',
    width: 2600,
    spawn: { x: 140, y: 500 },
    groundColor: 0x263f2a,
    grassColor: 0x3da862,
    grassHighlight: 0x8ef09c,
    platforms: [
      { x: 420, y: 480, w: 155, h: 24, style: 'wood' },
      { x: 660, y: 405, w: 150, h: 24, style: 'wood' },
      { x: 930, y: 345, w: 165, h: 24, style: 'stone' },
      { x: 1260, y: 445, w: 185, h: 24, style: 'stone' },
      { x: 1580, y: 385, w: 165, h: 24, style: 'wood' },
      { x: 1870, y: 470, w: 175, h: 24, style: 'earth' },
      { x: 2140, y: 395, w: 165, h: 24, style: 'stone' }
    ],
    growthNodes: [
      { id: 'sf_vine_1', x: 540, y: 555, targetY: 420, w: 120 },
      { id: 'sf_vine_2', x: 1120, y: 555, targetY: 365, w: 120 },
      { id: 'sf_vine_3', x: 1730, y: 555, targetY: 410, w: 120 }
    ],
    decor: {
      huts: [],
      windmills: [],
      palms: [
        { x: 300, y: GROUND_Y, h: 220, lean: 14 },
        { x: 1050, y: GROUND_Y, h: 235, lean: -18 },
        { x: 2050, y: GROUND_Y, h: 220, lean: 16 }
      ],
      sugarcane: [
        { x: 210, y: GROUND_Y, h: 225, c: 5 },
        { x: 780, y: GROUND_Y, h: 250, c: 6 },
        { x: 1420, y: GROUND_Y, h: 240, c: 5 },
        { x: 1960, y: GROUND_Y, h: 230, c: 6 },
        { x: 2360, y: GROUND_Y, h: 220, c: 5 }
      ],
      mushrooms: [360, 620, 990, 1460, 1820, 2240],
      lamps: [1260, 2400]
    },
    cropPatches: [
      { id: 'crop_sf_1', x: 480, y: GROUND_Y },
      { id: 'crop_sf_2', x: 1490, y: GROUND_Y }
    ],
    shrine: { id: 'sunburst_shrine', x: 1260, y: 445 - 12 },
    crystals: [
      { id: 'c_sf_1', x: 420, y: 432 },
      { id: 'c_sf_2', x: 660, y: 358 },
      { id: 'c_sf_3', x: 930, y: 298 },
      { id: 'c_sf_4', x: 1580, y: 338 },
      { id: 'c_sf_5', x: 1870, y: 420 },
      { id: 'c_sf_6', x: 2140, y: 348 },
      { id: 'c_sf_7', x: 2320, y: 515 }
    ],
    ingredients: [],
    npcs: [
      {
        kind: 'villager',
        name: 'Kani',
        role: 'Forest Botanist',
        x: 270,
        y: GROUND_Y,
        badge: '✦',
        dialogue: [
          'This sacred grove grew tall during every Pongal festival, but Withered Guardians prowl the roots now.',
          'Break their shadow shields with Life Pulse [J], and climb the growing vines [K] to reach the Sunlight Burst Shrine!'
        ]
      }
    ],
    kolamAltars: [],
    checkpoints: [{ id: 'cp_sf_1', x: 1180, y: GROUND_Y }],
    enemies: [
      { type: 'vine', x: 700, y: 550 },
      { type: 'guardian', x: 990, y: GROUND_Y - 34, patrolRange: 100 },
      { type: 'sprite', x: 1460, y: 360, patrolRange: 110 },
      { type: 'vine', x: 1680, y: 550 },
      { type: 'guardian', x: 2040, y: GROUND_Y - 34, patrolRange: 95 },
      { type: 'sprite', x: 2260, y: 360, patrolRange: 90 }
    ],
    portal: { x: 2480, y: GROUND_Y, targetZone: 'sun_temple', label: 'Ancient Sun Temple' }
  },

  sun_temple: {
    id: 'sun_temple',
    theme: 'temple',
    width: 2500,
    spawn: { x: 140, y: 500 },
    groundColor: 0x4b2f1c,
    grassColor: 0xd99b43,
    grassHighlight: 0xffdf80,
    platforms: [
      { x: 460, y: 460, w: 160, h: 26, style: 'stone' },
      { x: 760, y: 390, w: 160, h: 26, style: 'stone' },
      { x: 1120, y: 390, w: 160, h: 26, style: 'stone' },
      { x: 1480, y: 390, w: 160, h: 26, style: 'stone' },
      { x: 1850, y: 460, w: 170, h: 26, style: 'stone' }
    ],
    growthNodes: [],
    decor: {
      huts: [],
      windmills: [],
      palms: [],
      sugarcane: [],
      pillars: [260, 620, 940, 1300, 1660, 2060, 2320],
      lamps: [220, 940, 1660, 2240]
    },
    cropPatches: [
      { id: 'crop_st_1', x: 580, y: GROUND_Y }
    ],
    sunPuzzle: {
      emitter: { x: 760, y: 240 },
      mirrors: [
        { id: 'm1', x: 760, y: 365, angleIdx: 1 }, // target: 0 (right)
        { id: 'm2', x: 1120, y: 365, angleIdx: 2 }, // target: 0 (right)
        { id: 'm3', x: 1480, y: 365, angleIdx: 3 }  // target: 0 (down-right into receptor)
      ],
      receptor: { x: 1660, y: 365 }
    },
    kolamAltars: [
      { id: 'kolam_temple', x: 2020, y: GROUND_Y, title: 'Solar Mandala Kolam', count: 8, rewardCrystals: 8 }
    ],
    crystals: [
      { id: 'c_st_1', x: 460, y: 412 },
      { id: 'c_st_2', x: 760, y: 300 },
      { id: 'c_st_3', x: 1120, y: 300 },
      { id: 'c_st_4', x: 1480, y: 300 },
      { id: 'c_st_5', x: 1850, y: 412 },
      { id: 'c_st_6', x: 2210, y: 515 }
    ],
    ingredients: [],
    npcs: [
      {
        kind: 'elder',
        name: 'Archivist Meera',
        role: 'Temple Scholar',
        x: 310,
        y: GROUND_Y,
        badge: '☼',
        dialogue: [
          'The Ancient Sun Temple holds a dormant Sun Crystal shard behind three golden prism mirrors.',
          'Jump across the pillars and press [E] (or fire Sunlight Burst [L]) at each mirror until all three turn radiant gold and connect the beam!'
        ]
      }
    ],
    checkpoints: [{ id: 'cp_st_1', x: 1750, y: GROUND_Y }],
    enemies: [
      { type: 'sprite', x: 600, y: 350, patrolRange: 90 },
      { type: 'guardian', x: 1120, y: GROUND_Y - 34, patrolRange: 130 },
      { type: 'guardian', x: 1520, y: GROUND_Y - 34, patrolRange: 120 },
      { type: 'sprite', x: 1940, y: 340, patrolRange: 100 }
    ],
    portal: { x: 2380, y: GROUND_Y, targetZone: 'harvest_river', label: 'River of Harvest' }
  },

  harvest_river: {
    id: 'harvest_river',
    theme: 'river',
    width: 2650,
    spawn: { x: 140, y: 500 },
    groundColor: 0x38574f,
    grassColor: 0x3fb89a,
    grassHighlight: 0x9cf7e0,
    hasWaterChannel: { x: 1280, w: 1500 },
    platforms: [
      { x: 420, y: 485, w: 180, h: 24, style: 'stone' },
      { x: 760, y: 465, w: 180, h: 24, style: 'wood' },
      { x: 1080, y: 480, w: 165, h: 24, style: 'lotus', moving: { axis: 'y', dist: 45, speed: 1.4 } },
      { x: 1390, y: 440, w: 165, h: 24, style: 'lotus', moving: { axis: 'x', dist: 65, speed: 1.1 } },
      { x: 1720, y: 485, w: 165, h: 24, style: 'lotus', moving: { axis: 'y', dist: 50, speed: 1.5 } },
      { x: 2040, y: 455, w: 175, h: 24, style: 'stone' },
      { x: 2340, y: 505, w: 220, h: 26, style: 'stone' }
    ],
    growthNodes: [
      { id: 'hr_vine_1', x: 1560, y: 560, targetY: 380, w: 120 }
    ],
    waterWheels: [
      { id: 'ww_1', x: 640, y: 505 },
      { id: 'ww_2', x: 2040, y: 505 }
    ],
    decor: {
      huts: [{ x: 250, y: GROUND_Y, s: 0.9 }],
      windmills: [],
      palms: [
        { x: 180, y: GROUND_Y, h: 195, lean: -16 },
        { x: 960, y: GROUND_Y, h: 185, lean: 18 }
      ],
      sugarcane: [{ x: 480, y: GROUND_Y, h: 150, c: 4 }],
      lamps: [315, 2260, 2490]
    },
    cropPatches: [{ id: 'crop_hr_1', x: 340, y: GROUND_Y }],
    crystals: [
      { id: 'c_hr_1', x: 420, y: 435 },
      { id: 'c_hr_2', x: 760, y: 412 },
      { id: 'c_hr_3', x: 1080, y: 390 },
      { id: 'c_hr_4', x: 1390, y: 388 },
      { id: 'c_hr_5', x: 1560, y: 335 },
      { id: 'c_hr_6', x: 1720, y: 395 },
      { id: 'c_hr_7', x: 2040, y: 405 },
      { id: 'c_hr_8', x: 2340, y: 455 }
    ],
    ingredients: [],
    npcs: [
      {
        kind: 'villager',
        name: 'Tamarai',
        role: 'River Guardian',
        x: 270,
        y: GROUND_Y,
        badge: '🪷',
        dialogue: [
          'Our turquoise waterfalls slowed to a trickle when the ancient water wheels froze.',
          'Pulse [J] or interact [E] beside both giant water wheels to restore the River of Harvest, then step onto the floating lotus leaves to reach the Sun Sanctuary!'
        ]
      }
    ],
    kolamAltars: [],
    checkpoints: [{ id: 'cp_hr_1', x: 920, y: GROUND_Y }],
    enemies: [
      { type: 'sprite', x: 840, y: 350, patrolRange: 105 },
      { type: 'sprite', x: 1440, y: 340, patrolRange: 120 },
      { type: 'guardian', x: 2040, y: 420, patrolRange: 55 },
      { type: 'sprite', x: 2220, y: 355, patrolRange: 95 }
    ],
    portal: { x: 2520, y: 505, targetZone: 'monsoon_terraces', label: 'Twilight Monsoon Terraces' },
    jumpPads: [{ x: 640, y: GROUND_Y - 12 }]
  },

  monsoon_terraces: {
    id: 'monsoon_terraces',
    theme: 'monsoon',
    width: 2750,
    spawn: { x: 140, y: 500 },
    groundColor: 0x26293d,
    grassColor: 0x3b8f74,
    grassHighlight: 0x74f0c4,
    hasRain: true,
    hasWaterChannel: { x: 1380, w: 460 },
    platforms: [
      { x: 420, y: 470, w: 165, h: 24, style: 'stone' },
      { x: 700, y: 390, w: 165, h: 24, style: 'stone' },
      { x: 980, y: 455, w: 170, h: 24, style: 'stone' },
      { x: 1260, y: 420, w: 145, h: 24, style: 'lotus', moving: { axis: 'y', dist: 65, speed: 1.75 } },
      { x: 1510, y: 380, w: 150, h: 24, style: 'lotus', moving: { axis: 'x', dist: 60, speed: 1.45 } },
      { x: 1810, y: 445, w: 175, h: 24, style: 'stone' },
      { x: 2110, y: 375, w: 175, h: 24, style: 'stone' },
      { x: 2410, y: 470, w: 220, h: 26, style: 'stone' }
    ],
    jumpPads: [
      { x: 560, y: GROUND_Y - 12 },
      { x: 1940, y: GROUND_Y - 12 }
    ],
    growthNodes: [
      { id: 'mt_vine_1', x: 840, y: 555, targetY: 365, w: 120 },
      { id: 'mt_vine_2', x: 2230, y: 555, targetY: 390, w: 120 }
    ],
    braziers: [
      { id: 'br_1', x: 700, y: 390 - 12 },
      { id: 'br_2', x: 2110, y: 375 - 12 }
    ],
    kolamAltars: [
      { id: 'kolam_monsoon', x: 1810, y: GROUND_Y, title: 'Storm Lotus Kolam', count: 9, rewardCrystals: 10 }
    ],
    decor: {
      huts: [],
      windmills: [],
      palms: [{ x: 230, y: GROUND_Y, h: 195, lean: 24 }],
      sugarcane: [{ x: 460, y: GROUND_Y, h: 160, c: 4 }, { x: 2320, y: GROUND_Y, h: 170, c: 4 }],
      pillars: [1040, 1740, 2520],
      mushrooms: [330, 620, 910, 1890, 2180],
      lamps: [280, 1110, 1650, 2480]
    },
    cropPatches: [
      { id: 'crop_mt_1', x: 370, y: GROUND_Y },
      { id: 'crop_mt_2', x: 2030, y: GROUND_Y }
    ],
    crystals: [
      { id: 'c_mt_1', x: 420, y: 420 },
      { id: 'c_mt_2', x: 700, y: 325 },
      { id: 'c_mt_3', x: 840, y: 315 },
      { id: 'c_mt_4', x: 1260, y: 320 },
      { id: 'c_mt_5', x: 1510, y: 315 },
      { id: 'c_mt_6', x: 1810, y: 392 },
      { id: 'c_mt_7', x: 2110, y: 310 },
      { id: 'c_mt_8', x: 2410, y: 418 }
    ],
    ingredients: [],
    npcs: [
      {
        kind: 'elder',
        name: 'Seer Nila',
        role: 'Monsoon Keeper',
        x: 260,
        y: GROUND_Y,
        badge: '⛈',
        dialogue: [
          'Twilight rains have drenched the ancient cliffs, dimming the two Storm Braziers above.',
          'Use the blooming lotus jump pads to leap high, ignite both braziers with [J], [L], or [E], and earn the Storm Lotus Relic!'
        ]
      }
    ],
    checkpoints: [{ id: 'cp_mt_1', x: 1710, y: GROUND_Y }],
    enemies: [
      { type: 'sprite', x: 580, y: 350, patrolRange: 120 },
      { type: 'guardian', x: 980, y: GROUND_Y - 34, patrolRange: 95 },
      { type: 'vine', x: 1120, y: 550 },
      { type: 'sprite', x: 1410, y: 295, patrolRange: 135 },
      { type: 'guardian', x: 1860, y: 412, patrolRange: 55 },
      { type: 'sprite', x: 2230, y: 325, patrolRange: 115 }
    ],
    portal: { x: 2610, y: GROUND_Y, targetZone: 'sky_citadel', label: 'Floating Sky Citadel' }
  },

  sky_citadel: {
    id: 'sky_citadel',
    theme: 'citadel',
    width: 2700,
    spawn: { x: 140, y: 495 },
    groundColor: 0x5c3e26,
    grassColor: 0xe3b149,
    grassHighlight: 0xfff0a3,
    hasWaterChannel: { x: 1360, w: 1200 },
    platforms: [
      { x: 420, y: 465, w: 165, h: 24, style: 'stone' },
      { x: 740, y: 390, w: 175, h: 26, style: 'stone' },
      { x: 1090, y: 390, w: 165, h: 26, style: 'stone' },
      { x: 1440, y: 390, w: 165, h: 26, style: 'stone' },
      { x: 1790, y: 430, w: 175, h: 24, style: 'lotus', moving: { axis: 'y', dist: 58, speed: 1.55 } },
      { x: 2140, y: 465, w: 220, h: 26, style: 'stone' },
      { x: 2460, y: 515, w: 260, h: 28, style: 'stone' }
    ],
    jumpPads: [
      { x: 540, y: GROUND_Y - 12 },
      { x: 2140, y: 465 - 12 }
    ],
    growthNodes: [
      { id: 'sc_vine_1', x: 600, y: 555, targetY: 395, w: 120 }
    ],
    sunPuzzle: {
      puzzleId: 'citadel_mirrors',
      relicKey: 'skyCrown',
      achievement: 'sky_ascendant',
      questId: 'claim_sky_crown',
      emitter: { x: 740, y: 230 },
      mirrors: [
        { id: 'cm1', x: 740, y: 365, angleIdx: 2 },
        { id: 'cm2', x: 1090, y: 365, angleIdx: 3 },
        { id: 'cm3', x: 1440, y: 365, angleIdx: 1 }
      ],
      receptor: { x: 1640, y: 365 }
    },
    decor: {
      huts: [],
      windmills: [{ x: 230, y: GROUND_Y, s: 0.85 }],
      palms: [],
      sugarcane: [],
      pillars: [320, 740, 1090, 1440, 2140, 2520],
      lamps: [220, 2060, 2400]
    },
    cropPatches: [],
    crystals: [
      { id: 'c_sc_1', x: 420, y: 415 },
      { id: 'c_sc_2', x: 740, y: 295 },
      { id: 'c_sc_3', x: 1090, y: 295 },
      { id: 'c_sc_4', x: 1440, y: 295 },
      { id: 'c_sc_5', x: 1790, y: 325 },
      { id: 'c_sc_6', x: 2140, y: 350 },
      { id: 'c_sc_7', x: 2350, y: 455 },
      { id: 'c_sc_8', x: 2490, y: 455 }
    ],
    ingredients: [],
    npcs: [
      {
        kind: 'elder',
        name: 'Celestial Sage',
        role: 'Citadel Warden',
        x: 270,
        y: GROUND_Y,
        badge: '☁',
        dialogue: [
          'You have risen above the harvest clouds! Ahead floats the Sky Citadel.',
          'Align the three Cloud Mirrors with [E] or Sunlight Burst [L] to claim the Sky Crown Relic, then step through the golden gate to confront The Withered Sun Guardian!'
        ]
      }
    ],
    kolamAltars: [],
    checkpoints: [{ id: 'cp_sc_1', x: 2050, y: 465 }],
    enemies: [
      { type: 'sprite', x: 560, y: 320, patrolRange: 115 },
      { type: 'sprite', x: 930, y: 310, patrolRange: 120 },
      { type: 'guardian', x: 1090, y: 355, patrolRange: 55 },
      { type: 'sprite', x: 1590, y: 310, patrolRange: 115 },
      { type: 'guardian', x: 2180, y: 432, patrolRange: 65 }
    ],
    portal: { x: 2540, y: 515, targetZone: 'sun_sanctuary', label: 'Sun Guardian Sanctuary' }
  }
};
