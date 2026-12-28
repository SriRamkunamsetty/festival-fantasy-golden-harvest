# ☼ Festival Fantasy: Kingdom of Golden Harvest

> **Restore Nature. Awaken the Sun. Save the Harvest.**

A complete, original, **Pongal-inspired 2D fantasy adventure & platformer** built with **Phaser 3**, **Vite**, **GSAP**, layered procedural Canvas artwork, and synthesized **Mohanam-raga** South Indian flute & veena Web Audio music — complete with **7 interconnected realms**, interactive cultural puzzles, a **5-phase boss battle**, an upgraded **"Pongalo Pongal!" Victory Celebration**, and a post-game **Harvest City Builder**.

![Festival Fantasy: Kingdom of Golden Harvest — Main Menu](./docs/screenshots/main-menu.png)

---

## 📸 Screenshots

### Golden Paddy Fields — Active Gameplay & Living Village
![Golden Paddy Fields gameplay](./docs/screenshots/golden-fields-gameplay.png)

### Life Pulse Restoration, Trailing Ghost Energy & Achievement Toast
![Life Pulse restoration and achievement toast](./docs/screenshots/life-pulse-restoration.png)

### Post-Ending Harvest City Builder
![Harvest City Builder plateau and monument dock](./docs/screenshots/harvest-city-builder.png)

| Illustrated 7-Zone World Map | Guardian's Satchel (Inventory, Quests & Achievements) |
| --- | --- |
| ![Illustrated 7-Zone Realm Map](./docs/screenshots/world-map-7-zones.png) | ![Inventory and Quests Modal](./docs/screenshots/inventory-quests.png) |

---

## 📖 Table of Contents

- [Screenshots](#-screenshots)
- [Story & World](#-story--world)
- [Cultural Inspiration: Pongal](#-cultural-inspiration-pongal)
- [Main Character & Abilities](#-main-character--abilities)
- [Seven Interconnected Zones](#-seven-interconnected-zones)
- [Enemies, Combat Feel & Final Boss](#-enemies-combat-feel--final-boss)
- [Interactive Puzzles & Minigames](#-interactive-puzzles--minigames)
- [Post-Game Mode: Build Your Harvest City](#-post-game-mode-build-your-harvest-city)
- [Upgraded Victory Mode](#-upgraded-victory-mode)
- [Living-World Animations & UI/UX Polish](#-living-world-animations--uiux-polish)
- [Controls (Desktop & Mobile)](#-controls-desktop--mobile)
- [Game Systems & Persistence](#-game-systems--persistence)
- [Audio Design](#-audio-design)
- [Project Architecture](#-project-architecture)
- [Tech Stack](#-tech-stack)
- [Getting Started Locally](#-getting-started-locally)
- [Production Build & Deployment](#-production-build--deployment)
- [License & Credits](#-license--credits)

---

## 🌾 Story & World

For centuries, the **Kingdom of Golden Harvest** lived in radiant harmony with nature. Each year during the harvest celebration, the **Sun Guardian** blessed the valley with warm sunlight, crystal rivers, swaying golden rice fields, and abundance.

An ancient darkness called **The Wither** corrupted the sacred **Sun Crystal** — turning golden crops grey, slowing rivers to a trickle, sealing temple shrines, and trapping the Sun Guardian in tormented slumber.

You play as **Aru**, a young guardian carrying the forgotten blessing of **Nature Restoration**. Journey through **seven distinct realms**, gather sacred Pongal offerings, rescue **Velli the Sacred White Bull**, align ancient solar mirrors, restore twin water wheels, ignite storm braziers, awaken the Sun Guardian, and **rebuild the Harvest Kingdom** with the treasures you collected.

A **4-chapter illustrated Story Intro** welcomes new players (with a **Skip Story** option at any time).

---

## 🪔 Cultural Inspiration: Pongal

The game respectfully celebrates authentic elements of **Pongal**, the South Indian harvest festival of gratitude to the Sun, nature, farmers, and cattle:

- **Magical Pongal Pot Ceremony** — Gather **Golden Rice (🌾)**, **Fresh Milk (🥛)**, and **Sacred Sugarcane (🎋)**, then simmer the terracotta pot over the village hearth until it overflows (*"Pongalo Pongal!"*), restoring full vitality, accelerating Nature Energy regeneration, and lighting every brass lamp (*Kuthu Vilakku*) across the village.
- **Living Kolam Puzzles** — Trace traditional *pulli kolam* sacred rice-flour geometric star patterns (**7, 8, and 9-point sequences**) to unlock crystal blessings and reveal hidden floating golden ledges.
- **Sacred Cattle (Velli)** — Free and soothe the gentle white bull adorned with **crimson-tipped golden curved horns**, traditional **red forehead *tilak***, marigold neck garland, brass bell, and an **embroidered crimson-and-gold diamond saddlecloth** to earn the **Golden Bell Relic**.
- **South Indian Architecture & Village Life** — **6-tier cylindrical-shaded Dravidian *gopuram*** towers with flared *kapota* eaves, carved shrine niches, and 5 golden *kalasam* finials; thatched huts with mango-leaf *toranam* garlands; wooden fences; pecking chickens; scarecrows; marigold banner arches; and giant banyan trees with hanging aerial roots.
- **Mohanam-Raga Soundscape** — Procedural Web Audio melodies composed in **Mohanam raga** (*Sa, Ri₂, Ga₃, Pa, Dha₂*) with flute, veena-like plucks, tanpura drone, and soft mridangam percussion.

---

## ✿ Main Character & Abilities

### **Aru**
An articulated, animated young fantasy guardian wearing a traditional cream kurta and veshti with gold/crimson temple borders, a flowing multi-segment **crimson cape & glowing emerald nature scarf**, expressive blinking eyes, and an orbiting emerald nature crystal.

**Animations:** Idle breathing · Walk & run stride · Running dust puffs · Jump & Double Jump squash-and-stretch (with coyote time & jump buffer) · Magic casting palm glow · Invulnerability damage flash · **Victory Pose** raising the emerald crystal skyward!

### **Nature Restoration Abilities**
| Key | Ability | Energy | Cooldown | Gameplay Effects |
| --- | --- | --- | --- | --- |
| `J` | **Life Pulse** | `15` | `0.7s` | Expanding emerald energy wave that blooms withered crops, frees Velli from dark vines, restores the Zone I dry water channel, spins water wheels, ignites storm braziers, shatters Guardian shields, and cleanses shadow enemies. |
| `K` | **Nature Growth** | `22` | `1.2s` | Sprouts permanent glowing vine bridges at emerald growth nodes, or summons a temporary floating leafy platform ahead of Aru (with a **blinking warning** during its final 1.8 seconds). |
| `L` | **Sunlight Burst** *(Unlockable)* | `28` | `1.15s` | Radiant golden solar beam (unlocked at the Mystic Sugarcane Forest Shrine) that breaks heavy Guardian armor, rotates Sun/Cloud Temple prism mirrors, ignites braziers, and deals bonus damage to the Sun Guardian. |

---

## 🗺 Seven Interconnected Zones

| Zone | Name | Key Features, Puzzles & Relics |
| --- | --- | --- |
| **I** | **Golden Paddy Fields** | Sunrise village with 6-tier Gopuram silhouette, waterfall, windmill, huts, wooden fence, scarecrow, pecking chickens, marigold arch, Elder Kavya & Farmer Velan, **3 withered crop patches**, **withered→flowing water channel** under the bridge, **3 Pongal ingredients**, **Living Kolam Altar** (unlocks a **hidden floating golden ledge**!), **Velli rescue quest**, **Magical Pongal Pot**, lotus jump pad, checkpoints, Shadow Sprites & Corrupted Vine. |
| **II** | **Mystic Sugarcane Forest** | Giant emerald sugarcane clumps, banyan trees with hanging aerial roots, glowing turquoise mushrooms, fireflies, **3 vine-growth climbing nodes**, Withered Guardians, Corrupted Vines, and the **Sunlight Burst Shrine**. |
| **III** | **Ancient Sun Temple** | Carved Dravidian stone pillars, warm saffron skylights, live **3-mirror rotating light-reflection puzzle** beaming sunlight into the Sun Crystal receptor, **8-point Solar Mandala Kolam**, and the **Sun Crystal Shard**. |
| **IV** | **River of Harvest** | Twin cascading waterfalls, **moving floating lotus platforms**, **twin ancient wooden water wheels** to restore (`[E]`/`[J]`), blooming lotus jump pads, and the **River Lotus Relic**. |
| **V** | **Twilight Monsoon Terraces** | Dramatic indigo-teal twilight sky with **live slanted monsoon rain**, wet stone cliffs, moving lotus lifts, **blooming lotus jump pads**, **2 ancient Storm Braziers**, **9-point Storm Lotus Kolam**, and the **Storm Lotus Relic**. |
| **VI** | **Floating Sky Citadel** | High-altitude cloud islands, moving sky-lifts, Nature Growth vine nodes, **2nd rotating Cloud Mirror puzzle**, guarded stone gauntlets, and the **Sky Crown Relic**. |
| **VII** | **Sun Guardian Sanctuary** | Dramatic sunset arena floating high in the clouds behind a towering dormant Sun Crystal. Home to the **5-phase Withered Sun Guardian** boss battle culminating in the **Pongal Festival Celebration**. |

---

## ⚔ Enemies, Combat Feel & Final Boss

- **Shadow Sprite** — Flying dark-violet wisp that patrols, swoops toward Aru, and flashes a **crimson telegraph ring** before firing an **aimed Shadow Orb** projectile; defeated by Life Pulse (`J`), Sunlight Burst (`L`), or jump-stomping.
- **Withered Guardian** — Heavy stone-and-vine sentinel shielded against ordinary hits; flashes an **amber telegraph ring** before releasing a **jumpable ground Shockwave spike**. Shatter its shield with Life Pulse (`J`) or Sunlight Burst (`L`).
- **Corrupted Vine** — Snapping thorn tentacle guarding ledges; cleansing it with Life Pulse (`J`) transforms it into a **blooming emerald lotus stalk**!
- **Final Boss: The Withered Sun Guardian** — Colossal armored sacred bull forged of obsidian-bronze stone with glowing golden cracks and sweeping horns:
  - **Phase I — Shadow Fury:** Telegraphed bull rush charge & shockwaves.
  - **Phase II — Solar Storm:** Volley of dodgeable molten solar orbs.
  - **Phase III — Earthen Wrath:** Rising hazard pillars targeting Aru's lane.
  - **Phase IV — Awakening Core:** Extended staggered vulnerability windows where `[J]` and `[L]` deal critical damage.
  - **Phase V — Restoration:** Cracks blaze pure gold, the giant Sun Crystal ignites, and the game launches the **Pongal Festival Celebration**!

**Game-Feel Upgrades:** `45–60 ms` **hitstop freeze-frames** on impacts · **trauma² smooth camera shake** · smooth **horizontal camera look-ahead (`±72px`)** · floating damage/restore popups · particle bursts!

---

## 🧩 Interactive Puzzles & Minigames

1. **Living Kolam Puzzles (`kolam_fields`, `kolam_temple`, `kolam_monsoon`)** — Interactive HTML5 Canvas *pulli kolam* dot-tracing puzzle connecting glowing star points (`1 → 7`, `1 → 8`, `1 → 9`) to draw luminous rice-flour ribbons, earn crystal rewards, and reveal **hidden floating golden ledges**.
2. **Magical Pongal Pot Cooking Ritual** — Real-time rhythmic flame-control minigame! Press `Space` or click **Fan the Flame** inside the glowing emerald sweet spot to simmer the pot to 100% overflow (*"Pongalo Pongal!"*), filling village lamps with warm light.
3. **Sun & Cloud Mirror Light-Reflection Puzzles** — Rotate 3 golden prism mirrors (`[E]` or `[L]`) in **Zone III** and **Zone VI** to bounce a live animated golden sunbeam into the crystal receptor.
4. **River Water Wheels & Storm Braziers** — Restore frozen wooden water wheels in **Zone IV** and ignite twilight storm braziers in **Zone V** to unlock the **River Lotus** and **Storm Lotus** relics.

---

## 🏛 Post-Game Mode: Build Your Harvest City

After defeating **The Withered Sun Guardian** (via **`🏛 Build Your Harvest City`** on the Victory Screen — or anytime via **`🏛 Build City`** on the Main Menu), enter a sunlit plateau overlooking the Gopuram to rebuild the kingdom based on **everything you collected during your adventure**:

- **8 Interactive Golden Plots** — Click any unlocked monument card, then click a `+` plot to build it with elastic spring animation, golden pulse ring, and dust burst! Click any built plot to **upgrade (`★ → ★★★`)**.
- **10 Cultural Monuments Unlocked by Your Journey:**
  | Monument | Cost | Prosperity | Unlocked By |
  | --- | --- | --- | --- |
  | 🛖 **Thatched Village Hut** | `◆ 4` | `+12` | Available from start |
  | 🪔 **Brass Lamp Avenue** | `◆ 3` | `+8` | Available from start |
  | 🎋 **Sugarcane Festival Arch** | `◆ 5` | `+16` | Sacred Sugarcane (🌾 offering) |
  | 🌾 **Golden Granary Windmill** | `◆ 7` | `+22` | Golden Rice (🌾 offering) |
  | 🐄 **Velli Cattle Pavilion** | `◆ 8` | `+26` | Rescue Velli / Fresh Milk |
  | 🍲 **Eternal Pongal Courtyard** | `◆ 10` | `+32` | Cook Magical Pongal Pot |
  | 🪷 **Turquoise Lotus Fountain** | `◆ 11` | `+36` | River Lotus Relic (Zone IV) |
  | ☼ **Golden Sun Obelisk** | `◆ 12` | `+42` | Sun Crystal Shard (Zone III) |
  | ⛈ **Monsoon Conservatory** | `◆ 13` | `+46` | Storm Lotus Relic (Zone V) |
  | 🛕 **Grand Sky Gopuram** | `◆ 18` | `+65` | Sky Crown Relic (Zone VI) / Victory |
- **Kingdom Prosperity Ranks:** *Harvest Hamlet → Harvest Village → Golden Township → Radiant Kingdom → Eternal Pongal Capital*
- **Living City:** Strolling villagers and Velli walk peacefully past every monument you build! Automatically saved to `localStorage`.

---

## 🏆 Upgraded Victory Mode

Completing the Sun Guardian battle triggers the joyful **"Pongalo Pongal!"** festival celebration scene:
- Celebrating **Aru raising the glowing emerald crystal orb skyward** beneath a **marigold banner arch** surrounded by **Velli, Elder Kavya, Farmer Velan, pecking chickens, scarecrow, cascading waterfall, swaying golden paddy, lit brass lamps, and continuous petal fireworks**.
- Upgraded Victory Card displaying a **Trophy Crest**, **Final Score** (with damage penalty & `bestScore` saved), **Clear Time (`M:SS`)**, **Crystals**, **Nature Healed %**, **Milestone Chips** (*Velli Befriended, Pongal Cooked, Sun Mirrors Aligned, Storm Lotus, Sky Crown*), **Unlocked Achievement Pills**, and quick actions for **`🏛 Build Your Harvest City`**, **`Play Again`**, and **`Main Menu`**.

---

## ✨ Living-World Animations & UI/UX Polish

- **Rotating golden sun god-rays**, drifting painted clouds, and a **soaring V-formation flock of distant birds** in every zone.
- **Reactive swaying grass** that bends smoothly as Aru runs through it.
- **Bouncy blooming lotus jump pads** with squash-and-stretch petal rings.
- **Slanted twilight monsoon rain** in Zone V & shimmering fireflies/butterflies/pollen motes across realms.
- **GSAP spring entrances (`back.out`)** on parchment modals, Story Intro cards, Victory panel, and City Builder dock.
- **Golden shimmer sweep** on primary CTAs & **pop bounce** on crystal counter pickups.
- **Delayed trailing ghost energy bar** behind the emerald Nature Energy fill.
- **Low-HP crimson edge vignette pulse** (`hp <= 2`).
- **`tabIndex="-1"` + auto-`.blur()`** on HUD buttons so clicking never steals `Space` from jumping.
- **Stuck-key safety** on `window.blur` & `visibilitychange`, plus full **`@media (prefers-reduced-motion: reduce)`** support.

---

## 🎮 Controls (Desktop & Mobile)

### Desktop
| Key | Action |
| --- | --- |
| `A` / `D` or `←` / `→` | Move left / right |
| `Space` / `W` / `↑` | Jump & Double Jump (coyote time + jump buffer) |
| `J` | **Life Pulse** |
| `K` | **Nature Growth** |
| `L` | **Sunlight Burst** (unlockable) |
| `E` | Interact (NPCs, Kolam, Pongal Pot, Mirrors, Water Wheels, Braziers, Portals) |
| `I` | Toggle **Inventory, Quests & Achievements** |
| `M` | Toggle **Illustrated 7-Zone World Map** (fast travel) |
| `Esc` / `P` | Toggle **Pause Menu** / close any active modal |
| `Enter` | Advance NPC dialogue |

### Mobile / Touch
Responsive on-screen **D-pad, Jump, Ability, and Interact buttons** appear automatically on touch devices and can also be toggled anytime in **Settings**.

---

## ⚙ Game Systems & Persistence

- **Auto-Save (`localStorage`)** — Persists zone, checkpoint, HP, crystals, ingredients, relics, unlocked abilities, restored plots, solved puzzles, quests, **11 achievements**, **best score**, **built Harvest City plots & upgrade levels**, and audio/touch settings.
- **10 Structured Quests & 11 Achievements** tracked inside the Guardian's Satchel (`I`) with live toast popups positioned cleanly below the HUD.
- **100% Client-Side Reliability** — Zero external asset dependencies for sprites, music, or SFX (instant load & offline-friendly).

---

## ♫ Audio Design

Built with the **Web Audio API** (`src/game/systems/AudioSystem.js`):
- **Zone-Specific Mohanam-Raga Music** — Unique flute melodies for *Menu*, *Golden Paddy Fields*, *Sugarcane Forest*, *Sun Temple*, *Harvest River*, *Monsoon Terraces*, *Sky Citadel*, *Boss Sanctuary*, and *Victory / City Builder*, backed by veena-inspired plucks, a warm tanpura drone, and soft mridangam percussion.
- **Procedural Sound Effects** — Footsteps, jump/double jump, landing, crystal chimes, Life Pulse bloom, vine growth, Sunlight Burst beam, mirror rotation, water wheel rush, cattle bell, enemy hits, boss roars, and victory fanfare.
- **Independent Music & SFX Volume Sliders** + instant Mute toggle.

---

## 🏗 Project Architecture

```text
festival-fantasy-golden-harvest/
├── index.html                        # App shell, HUD, modals, City Builder & Victory overlays
├── package.json                      # Phaser 3, Vite, GSAP dependencies & scripts
├── vite.config.js                    # Vite config (base: './', dist/ output)
├── vercel.json                       # Vercel static deployment configuration
├── docs/
│   └── screenshots/                  # Verified gameplay & UI screenshots for README
├── LICENSE                           # MIT License
├── README.md                         # Complete project documentation
└── src/
    ├── main.js                       # Phaser game boot & UIManager initialization
    ├── styles/
    │   └── main.css                  # Ornate gold/parchment/emerald theme & animations
    ├── ui/
    │   └── UIManager.js              # Menus, HUD, Kolam, Pongal, Map, Bag, City UI, GSAP
    └── game/
        ├── constants.js              # Dimensions, 7 zones, 11 achievements, 10 city buildings
        ├── state/
        │   └── GameState.js          # Reactive state, quests, final score & save logic
        ├── systems/
        │   ├── AudioSystem.js        # Procedural Mohanam-raga music & SFX engine
        │   └── SaveSystem.js         # localStorage save/load/settings persistence
        ├── effects/
        │   ├── EnvironmentPainter.js # Rotating god-rays, 6-tier Gopuram, waterfall, props
        │   ├── Particles.js          # Motes, butterflies, pulse rings, bursts, banners
        │   └── PortraitPainter.js    # Procedural illustrated Aru HUD portrait
        ├── entities/
        │   ├── Player.js             # Articulated Aru rig, scarf physics, dust & jump feel
        │   ├── Enemy.js              # Shadow Sprite orbs, Guardian shockwaves, Corrupted Vine
        │   ├── NPC.js                # Elder Kavya, Farmer Velan & sculpted Velli bull
        │   └── Boss.js               # 5-phase Withered Sun Guardian boss AI & visuals
        ├── levels/
        │   └── zones.js              # Data blueprints for Zones I–VI
        └── scenes/
            ├── BootScene.js
            ├── PreloadScene.js
            ├── MenuScene.js          # Animated Golden Harvest title panorama
            ├── GameScene.js          # Side-scrolling engine for Zones I–VI
            ├── BossScene.js          # Zone VII Sun Guardian Sanctuary boss arena
            ├── VictoryScene.js       # Pongalo Pongal festival celebration & fireworks
            └── CityBuilderScene.js   # Post-game interactive Harvest City Builder
```

---

## 🛠 Tech Stack

- **[Phaser 3](https://phaser.io/)** (`^3.88.2`) — 2D game engine, scene management, Arcade Physics, camera & rendering
- **[Vite](https://vite.dev/)** (`^6.2.0`) — Fast dev server & optimized production bundler
- **[GSAP](https://gsap.com/)** (`^3.12.7`) — Spring modal entrances, staggered reveals & counter micro-animations
- **Web Audio API** — Procedural Mohanam-raga Indian instrumental music & sound effects
- **HTML5 Canvas & CSS3** — Interactive Kolam puzzles, Aru HUD portrait, responsive ornate UI
- **localStorage** — Client-side save, settings, best score & Harvest City persistence

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js** 18+ and **npm**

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
This repository includes a preconfigured `vercel.json` (`vite` → `npm run build` → `dist/`):
1. Visit [vercel.com/new](https://vercel.com/new) and import `SriRamkunamsetty/festival-fantasy-golden-harvest`.
2. Leave all settings at their defaults (auto-detected from `vercel.json`).
3. Click **Deploy** to publish your live HTTPS game link!

---

## 📜 License & Credits

- **Concept, Design & Development:** SriRam Kunamsetty
- **Cultural Inspiration:** Created with gratitude and reverence for **Pongal**, the South Indian harvest festival celebrating the Sun, nature, farmers, sacred cattle, and timeless *kolam* artistry.
- **License:** Released under the [MIT License](LICENSE).
