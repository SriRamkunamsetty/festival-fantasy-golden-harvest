# ☼ Festival Fantasy: Kingdom of Golden Harvest

> **Restore Nature. Awaken the Sun. Save the Harvest.**

A complete, original, **Pongal-inspired 2D fantasy adventure & platformer** built with **Phaser 3**, **Vite**, **GSAP**, layered procedural Canvas artwork, and synthesized **Mohanam-raga** South Indian flute & veena Web Audio music.

---

## 📖 Table of Contents

- [Story & World](#-story--world)
- [Cultural Inspiration: Pongal](#-cultural-inspiration-pongal)
- [Main Character & Abilities](#-main-character--abilities)
- [Five Interconnected Zones](#-five-interconnected-zones)
- [Enemies & Final Boss](#-enemies--final-boss)
- [Interactive Puzzles & Minigames](#-interactive-puzzles--minigames)
- [Controls (Desktop & Mobile)](#-controls-desktop--mobile)
- [Game Systems & Features](#-game-systems--features)
- [Audio Design](#-audio-design)
- [Project Architecture](#-project-architecture)
- [Tech Stack](#-tech-stack)
- [Getting Started Locally](#-getting-started-locally)
- [Production Build & Deployment](#-production-build--deployment)
- [License & Credits](#-license--credits)

---

## 🌾 Story & World

For centuries, the **Kingdom of Golden Harvest** lived in radiant harmony with nature. Each year during the harvest celebration, the **Sun Guardian** blessed the land with warmth, crystal rivers, swaying golden rice fields, and abundance.

An ancient darkness called **The Wither** corrupted the sacred **Sun Crystal** — turning golden crops grey, slowing rivers, sealing ancient shrines, and plunging the Sun Guardian into tormented slumber.

You play as **Aru**, a young guardian carrying the forgotten power of **Nature Restoration**. Journey through five distinct realms, gather sacred Pongal offerings, rescue **Velli the Sacred White Bull**, align ancient solar mirrors, restore twin water wheels, and awaken the Sun Guardian to restore the harvest celebration.

---

## 🪔 Cultural Inspiration: Pongal

The game celebrates authentic elements of **Pongal**, the South Indian harvest festival of gratitude to the Sun, nature, farmers, and cattle:

- **Magical Pongal Pot Ceremony** — Gather **Golden Rice**, **Fresh Milk**, and **Sacred Sugarcane**, then simmer the terracotta pot over the village hearth until it overflows (*"Pongalo Pongal!"*), restoring full health, boosting energy regeneration, and lighting every village brass lamp (*Kuthu Vilakku*).
- **Living Kolam Puzzles** — Trace traditional *pulli kolam* sacred rice-flour geometric star sequences to awaken village and temple blessings.
- **Sacred Cattle (Velli)** — Free and soothe the gentle white bull adorned with painted golden horn caps, a marigold garland, brass neck bell, and crimson-and-gold ceremonial saddlecloth to receive the **Golden Bell Relic**.
- **South Indian Temple Architecture & Music** — Tiered Dravidian *gopuram* silhouettes with golden *kalasam* finials, traditional thatched village huts with mango-leaf *toranam* garlands, and procedural music composed in **Mohanam raga** (pentatonic scale: *Sa, Ri₂, Ga₃, Pa, Dha₂*).

---

## ✿ Main Character & Abilities

### **Aru**
An articulated, animated young guardian wearing traditional cream kurta & veshti with gold/crimson temple borders, flowing multi-segment **crimson cape & glowing emerald nature scarf**, expressive blinking eyes, and an orbiting nature crystal. Includes smooth idle breathing, walk/run cycles, squash-and-stretch jump & landing, double jump, magic casting, damage reactions, and victory celebration animations.

### **Nature Restoration Abilities**
| Key | Ability | Energy Cost | Gameplay Effects |
| --- | --- | --- | --- |
| `J` | **Life Pulse** | `15` | Releases an expanding emerald wave that blooms withered crops, frees Velli from dark vines, activates water wheels, shatters Guardian shields, and cleanses shadow enemies. |
| `K` | **Nature Growth** | `22` | Sprouts permanent glowing vine bridges at emerald growth nodes, or summons a temporary floating leafy platform ahead of Aru for 6 seconds. |
| `L` | **Sunlight Burst** *(Unlockable)* | `28` | Fires a radiant golden solar beam (unlocked at the Mystic Sugarcane Forest Shrine) that breaks heavy armor, rotates Sun Temple prism mirrors, and deals bonus damage to the Boss. |

---

## 🗺 Five Interconnected Zones

| Zone | Name | Highlights & Objectives |
| --- | --- | --- |
| **I** | **Golden Paddy Fields** | Lush sunrise village with thatched huts, spinning windmill, wooden bridge over a turquoise water channel, Elder Kavya & Farmer Velan, **3 withered crop patches**, **3 Pongal ingredients**, **Living Kolam Altar**, **Velli rescue quest**, **Magical Pongal Pot**, checkpoints, and Shadow Sprites. |
| **II** | **Mystic Sugarcane Forest** | Giant emerald sugarcane clumps, glowing turquoise mushrooms, fireflies, **3 vine-growth climbing nodes**, Withered Guardians, Corrupted Vines, and the **Sunlight Burst Shrine**. |
| **III** | **Ancient Sun Temple** | Carved Dravidian stone pillars, warm saffron skylights, live **3-mirror rotating light-reflection puzzle** beaming sunlight into the Sun Crystal receptor, **Solar Mandala Kolam**, and **Sun Crystal Shard**. |
| **IV** | **River of Harvest** | Sparkling turquoise river, **moving floating lotus platforms**, **twin ancient wooden water wheels** to restore with `[E]`/`[J]`, blooming lotus jump pads, and the **River Lotus Relic**. |
| **V** | **Twilight Monsoon Terraces** | Dramatic twilight rain atmosphere, wet stone cliffs, moving lifts, **blooming lotus jump pads**, **2 ancient Storm Braziers**, **9-point Storm Lotus Kolam**, and the **Storm Lotus Relic**. |
| **VI** | **Floating Sky Citadel** | High-altitude cloud islands, moving sky-lifts, Nature Growth vines, **2nd rotating Cloud Mirror puzzle**, guarded stone gauntlets, and the **Sky Crown Relic**. |
| **VII** | **Sun Guardian Sanctuary** | Dramatic sunset arena floating high in the clouds behind a towering dormant Sun Crystal. Home to the multi-phase **Withered Sun Guardian** boss battle and radiant **Pongal Festival Celebration** ending. |

---

## 🏛 Post-Game Mode: Build Your Harvest City

After defeating **The Withered Sun Guardian** (or via **🏛 Build City** on the Main Menu), enter an interactive sunlit **Harvest City Builder** where everything you collected brings the kingdom back to life:

- **Harvest Crystals (`◆`)** build & upgrade monuments (`★ → ★★★`) across **8 interactive terrace plots**.
- **Pongal Offerings & Relics** unlock special cultural wonders:
  - 🌾 *Golden Rice* → **Golden Granary Windmill**
  - 🎋 *Sacred Sugarcane* → **Sugarcane Festival Arch**
  - 🥛 *Fresh Milk* / 🔔 *Golden Bell* → **Velli Cattle Pavilion**
  - 🍲 *Pongal Blessing* → **Eternal Pongal Courtyard**
  - 🪷 *River Lotus* → **Turquoise Lotus Fountain**
  - ☼ *Sun Crystal Shard* → **Golden Sun Obelisk**
  - ⛈ *Storm Lotus* → **Monsoon Conservatory**
  - 👑 *Sky Crown* / Victory → **Grand Sky Gopuram**
- Watch **Prosperity** rise (*Harvest Hamlet → Harvest Village → Golden Township → Radiant Kingdom → Eternal Pongal Capital*) as villagers and Velli stroll past every monument you build! Automatically saved to `localStorage`.

---

## ⚔ Enemies & Final Boss

- **Shadow Sprite** — Flying dark-violet wisp that patrols and swoops toward Aru; defeated by Life Pulse (`J`), Sunlight Burst (`L`), or jump-stomping.
- **Withered Guardian** — Heavy stone-and-vine sentinel shielded against ordinary attacks; shatter its shield with Life Pulse (`J`) or Sunlight Burst (`L`).
- **Corrupted Vine** — Snapping thorn tentacle guarding ledges; cleansing it with Life Pulse (`J`) transforms it into a blooming emerald lotus stalk!
- **Final Boss: The Withered Sun Guardian** — Colossal armored sacred bull forged of obsidian-bronze stone with glowing golden cracks and sweeping horns.
  - **Phase I — Shadow Fury:** Telegraphed bull rush charge & shockwaves.
  - **Phase II — Solar Storm:** Volley of dodgeable molten solar orbs.
  - **Phase III — Earthen Wrath:** Rising hazard pillars targeting Aru's lane.
  - **Phase IV — Awakening Core:** Extended staggered vulnerability windows where `[J]` and `[L]` deal critical damage.
  - **Phase V — Restoration:** The cracks blaze pure gold, the giant Sun Crystal ignites, and the game transitions to the joyful Pongal Festival Celebration!

---

## 🧩 Interactive Puzzles & Minigames

1. **Living Kolam Puzzle (`kolam_fields` & `kolam_temple`)** — Interactive HTML5 Canvas dot-tracing puzzle connecting sacred star points in ascending order (`1 → 7` or `1 → 8`) to draw glowing rice-flour ribbons and earn crystal blessings.
2. **Magical Pongal Pot Cooking Ritual** — Real-time rhythmic flame-control minigame! Press `Space` or click **Fan the Flame** while the golden marker sweeps through the emerald sweet spot to simmer the Pongal to 100% overflow.
3. **Sun Temple Light-Reflection Puzzle** — Rotate 3 golden prism mirrors (`[E]` or `[L]`) to bounce a live animated sunbeam across the temple hall into the dormant Sun Crystal receptor.
4. **River of Harvest Water-Wheel Puzzle** — Restore both frozen wooden water wheels to spin them back to life, earn the River Lotus relic, and unlock the eastern passage.

---

## 🎮 Controls (Desktop & Mobile)

### Desktop
| Key | Action |
| --- | --- |
| `A` / `D` or `←` / `→` | Move left / right |
| `Space` / `W` / `↑` | Jump & Double Jump (with coyote time & jump buffer) |
| `J` | **Life Pulse** |
| `K` | **Nature Growth** |
| `L` | **Sunlight Burst** (unlockable) |
| `E` | Interact (NPCs, Kolam, Pongal Pot, Mirrors, Water Wheels, Portals) |
| `I` | Toggle Inventory, Quests & Achievements |
| `M` | Toggle Illustrated World Map (fast travel to unlocked zones) |
| `Esc` / `P` | Toggle Pause Menu / Close active modal |
| `Enter` | Advance NPC dialogue |

### Mobile / Touch
Responsive on-screen **D-pad, Jump, Ability, and Interact buttons** appear automatically on touch devices and can also be toggled manually inside **Settings**.

---

## ⚙ Game Systems & Features

- **Main Menu & Cinematic Story Intro** — Animated kingdom panorama with a 4-chapter illustrated story sequence and **Skip Story** button.
- **Persistent Save System (`localStorage`)** — Auto-saves current zone, checkpoint, HP, crystals, ingredients, relics, unlocked abilities, restored plots, solved puzzles, quests, achievements, play time, and audio/touch settings. Enables **Continue Journey** directly from the Main Menu.
- **Quest & Achievement Tracking** — 8 structured main & side quests and 8 unlockable achievements with toast notifications.
- **World Map Fast Travel** — Illustrated realm overview letting you jump back to any unlocked zone at any time.
- **Live HUD** — Custom procedural portrait of Aru, health hearts, regenerating Nature Energy bar, crystal & restoration `%` counters, Pongal ingredient indicators, dynamic quest objective, clickable ability slots with cooldown overlays, and mute/pause/map/bag utility buttons.
- **Zero External Asset Failures** — All sprites, parallax worlds, UI portraits, and sound effects are procedurally rendered/synthesized in-browser for instant loading and offline reliability.

---

## ♫ Audio Design

Built with the **Web Audio API** (`src/game/systems/AudioSystem.js`):
- **Dynamic Background Music** tuned to **Mohanam raga** (*Sa, Ri₂, Ga₃, Pa, Dha₂*) with soft flute melodies, veena-inspired plucked chords, a subtle tanpura drone, and gentle mridangam-inspired percussion — shifting mood across Menu, Paddy Fields, Sugarcane Forest, Sun Temple, Harvest River, Boss Sanctuary, and Victory Celebration.
- **Procedural Sound Effects** for footsteps, jumps, double jumps, landings, crystal chimes, Life Pulse blooms, vine growth, Sunlight Burst beams, mirror rotations, water wheels, cattle bell, enemy hits, boss roars, and victory fanfare.
- **Controls**: Independent Music & SFX volume sliders plus instant Mute toggle.

---

## 🏗 Project Architecture

```text
festival-fantasy-golden-harvest/
├── index.html                        # App shell & semantic UI overlays
├── package.json                      # Vite, Phaser 3, GSAP dependencies & scripts
├── vite.config.js                    # Vite config (base: './', dist/ output)
├── vercel.json                       # Vercel static deployment configuration
├── LICENSE                           # MIT License
├── README.md                         # Project documentation
└── src/
    ├── main.js                       # Phaser game boot & UIManager initialization
    ├── styles/
    │   └── main.css                  # Ornate gold/parchment/emerald responsive theme
    ├── ui/
    │   └── UIManager.js              # Menus, HUD, Kolam, Pongal minigame, Map, Bag, Touch
    └── game/
        ├── constants.js              # Dimensions, zones, abilities, achievements, story
        ├── state/
        │   └── GameState.js          # Reactive state manager & quest/energy/save logic
        ├── systems/
        │   ├── AudioSystem.js        # Procedural Mohanam-raga music & SFX engine
        │   └── SaveSystem.js         # localStorage save/load/settings persistence
        ├── effects/
        │   ├── EnvironmentPainter.js # Parallax sky, gopurams, huts, palms, water wheels
        │   ├── Particles.js          # Motes, butterflies, pulse rings, bursts, banners
        │   └── PortraitPainter.js    # Procedural illustrated Aru HUD portrait
        ├── entities/
        │   ├── Player.js             # Articulated Aru rig, scarf physics & controls
        │   ├── Enemy.js              # Shadow Sprite, Withered Guardian, Corrupted Vine
        │   ├── NPC.js                # Elder Kavya, Farmer Velan, Velli the Sacred Bull
        │   └── Boss.js               # 5-phase Withered Sun Guardian boss AI & visuals
        ├── levels/
        │   └── zones.js              # Data blueprints for Zones I–IV
        └── scenes/
            ├── BootScene.js
            ├── PreloadScene.js
            ├── MenuScene.js          # Animated Golden Harvest live menu panorama
            ├── GameScene.js          # Side-scrolling engine for Zones I–IV
            ├── BossScene.js          # Zone V Sun Guardian Sanctuary boss arena
            └── VictoryScene.js       # Restored Pongal festival celebration scene
```

---

## 🛠 Tech Stack

- **[Phaser 3](https://phaser.io/)** (`^3.88.2`) — 2D game engine, scene management, Arcade Physics, camera, and Canvas/WebGL rendering
- **[Vite](https://vite.dev/)** (`^6.2.0`) — Fast dev server & optimized production bundler
- **[GSAP](https://gsap.com/)** (`^3.12.7`) — Smooth animation tooling
- **Web Audio API** — Zero-dependency procedural Indian-inspired music & SFX
- **HTML5 Canvas & CSS3** — Interactive Kolam puzzle, HUD portrait, ornate overlays & responsive layout
- **localStorage** — Client-side save & settings persistence

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js** 18+ and **npm**

### Install & Run
```bash
git clone https://github.com/SriRamkunamsetty/festival-fantasy-golden-harvest.git
cd festival-fantasy-golden-harvest
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

---

## ☁ Production Build & Deployment

```bash
npm run build     # Outputs optimized static bundle to dist/
npm run preview   # Previews the production build locally
```

### Deploy to Vercel
This repository includes a preconfigured `vercel.json`:
```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```
1. Visit [vercel.com/new](https://vercel.com/new) and import `SriRamkunamsetty/festival-fantasy-golden-harvest`.
2. Vercel auto-detects **Vite** (`npm run build` → `dist/`).
3. Click **Deploy** to receive your live public HTTPS link!

Or deploy directly via CLI:
```bash
npx vercel --prod
```

---

## 📜 License & Credits

- **Concept, Design & Development**: SriRam Kunamsetty
- **Inspiration**: Created with reverence for **Pongal**, the South Indian harvest festival of gratitude to nature, sunlight, farmers, and sacred cattle.
- **License**: Released under the [MIT License](LICENSE).
