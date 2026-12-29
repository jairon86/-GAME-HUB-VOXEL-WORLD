# GAME HUB: VOXEL WORLD

A small, colorful, browser-based voxel sandbox made for touch screens and desktop.

## Alpha 0.1
- Procedurally generated block terrain with trees, hills and water.
- First-person camera with keyboard and touch movement/look controls.
- Break and place blocks.
- Creative/survival mode selector (the survival rules are not implemented yet).
- Save and restore the edited world in the current browser using local storage.
- Responsive HUD and a lightweight Three.js renderer.

## Play
After GitHub Pages is enabled with **GitHub Actions** as the build and deployment source, open:

https://jairon86.github.io/-GAME-HUB-VOXEL-WORLD/

## Controls
- Desktop: WASD to move, mouse/touch drag to look, Space to jump, 1–5 to select a block.
- Touch: use the directional pad, drag the world to look, and tap Break / Place.
- Use Save to store the current world on that device/browser.

## Known alpha limitations
- The survival button is currently a mode label only; crafting, health, hunger and resource limits are future work.
- The world is a compact prototype, not an infinite Minecraft-sized world.
- Saved worlds stay in the same browser and device.
- Three.js is loaded from jsDelivr, so the first launch needs an internet connection.

## Development
The game is plain HTML, CSS and JavaScript using Three.js. No local build step is required.
