# Lanterns of Aelmoor — Title Screen & Menu System

A dark, souls-like title screen and menu system for **Lanterns of Aelmoor: Go-Quest**, built as a single self-contained HTML page.

## Playable game
New Game, Continue and Load Game launch `game.html`, a 2D side-scrolling dark fantasy action RPG (code in `js/data.js`, `js/art.js`, `js/game.js`; art cut from the reference sheets in `a/`).

- **Six classes:** Blade Knight, Dark Sorceress, Shadow Ranger, Abyssal Templar, Void Assassin, Blood Necromancer — each with its own weapon and play style
- **Seven zones and bosses:** Fallen Arches (Ashen Warden), Weeping Graveyard (Zal'thoris), Crimson Weald (Lilithrax), Abyssal Keep (Malthazor), Crystal Hollows (Gorgonax), Fallen Sanctum (Seraphon), Void Peak (Voralthax); two-phase boss fights; New Game+ journeys
- **14 enemy types** plus elite variants
- **Levels 1–720** across eight attributes (cap 100 each); skill tree with Arcane, Fire, Holy and Shadow paths
- **Loot:** six rarities with random bonus stats, seven equipment slots, tabbed inventory with comparison, consumables and a quick-use pouch
- **Wayshrines:** rest, level up, skill tree, smith (+1 to +10 upgrades), merchant, fast travel
- **In-game menu (Esc):** icon-tile main menu with a status card; Equipment screen with slot groups, item picker and live status preview; tabbed Inventory with an action pop-up (use, register to quick slot, equip, discard); Status screen; System screen with confirmation dialogs
- Codex, quest log, map, settings; keyboard, gamepad and touch controls; progress saves back to the title screen's slots

### Story, challenges and MMORPG systems
- **Story:** 12 acts and 50 chapters with main quests, 24 side quests and 12 hub towns (Emberwatch to The Last Lantern) with quest-givers, a bounty board, companions captain, gatekeeper and vault-keeper
- **Tower of Aelmoor:** floors 1–100 with waves, a great foe every 10th floor and milestone rewards
- **Dungeons:** 7 dungeons × Normal / Hard / Nightmare · **Raids:** 5 multi-boss raids · **Trials:** 5 rule-bending challenges
- **Companions:** 6 hireable AI allies (bring 2) with party frames · **Bounties:** daily and weekly · **Achievements:** 30 with titles · **Vault:** spend marks · **Journal:** combat, loot and system log
- **Equipment:** 12 slots · **Rarity:** 19 tiers (Common → Godforged) · **World Levels:** 1–9
- **Professions:** 18 (Mining, Herbalism, Skinning, Woodcutting, Fishing, Essence Harvesting, Blacksmithing, Armorsmithing, Leatherworking, Tailoring, Alchemy, Jewelcrafting, Enchanting, Scribing, Tinkering, Cooking, Runecarving, Lanterncraft), skill 1–100, resource nodes and 44 recipes

Game controls: A/D move · Space jump · J attack · K heavy · L or Shift roll · 1–5 spells · R/T flasks · B pouch item · V cycle pouch · E interact · I inventory · Esc menu

## Title screen features
- "Press any button" title with animated embers, falling leaves, drifting fog, lantern flicker and glow
- Main menu: Continue, New Game, Load Game, Options, Credits, Quit Game
- New Game flow: origin select (6 origins with stats and gear) → keepsake → name entry → confirm → intro scene
- Load Game: 3 save slots with load/delete, a loading screen with tips, and Continue for the most recent save
- Options: Game, Sound, Display and Controls tabs with sliders and toggles, saved in localStorage
- Scrolling credits and a quit confirmation
- Mouse, touch, keyboard (arrows/WASD, Enter, Esc, Q/E) and gamepad support
- Synthesized menu chimes and background ambience (Web Audio)
- Responsive camera for desktop, portrait phones and short landscape screens

## Play
Live on GitHub Pages: https://arkansasio.github.io/Menu-systems-/

## Run locally
Open `index.html` in a browser (keep `bg.jpg` next to it), or serve the folder:

```
python3 -m http.server
```

Sample saves, credit names and origin lore are placeholders — replace them with your own.

## Credits
Lanterns of Aelmoor: Go-Quest. Created by **ArkansasIo**.

© 2026 ArkansasIo
