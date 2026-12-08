# Lanterns of Aelmoor — Title Screen & Menu System

A dark, souls-like title screen and menu system for **Lanterns of Aelmoor: Go-Quest**, built as a single self-contained HTML page.

## Features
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
