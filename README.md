# GAME HUB: VOXEL WORLD

A colorful procedural voxel sandbox designed for mobile browsers and desktop.

## Current alpha
- Procedural terrain generated from a world-coordinate height function.
- Chunk streaming: nearby 16×16 regions load around the player and distant regions are removed from the scene.
- Deterministic terrain, hills, mountain ridges, biome color variations, trees, water.
- First-person movement, jumping, touch movement pad and drag-to-look.
- Block breaking and placement.
- Creative / survival selector (survival mechanics are not implemented yet).
- Save only player edits and position in browser local storage; the procedural base world is regenerated.

## World size
The terrain is not a 35×35 bounded map anymore. It is generated from world coordinates and streamed in chunks as the player travels. The playable world is effectively open-ended within JavaScript number precision and browser/device resource limits. Only a limited neighborhood of chunks is kept in memory.

## Controls
- Desktop: WASD, mouse drag, Space to jump, Shift to move faster, keys 1–5 to select blocks.
- Touch: directional pad, drag on the world to look, and Break / Place / Jump buttons.
- Save stores player position and edits in this browser on this device.

## Known limitations
- This is an early prototype, not a finished Minecraft replacement.
- Survival mode currently changes the mode label only; crafting, inventory, health, hunger and resource collection remain future work.
- Chunk terrain is regenerated procedurally; saved data contains only player edits and position.
- Three.js is loaded from jsDelivr and needs internet access.
- Large render distances can be demanding; mobile uses a smaller chunk radius.
- GitHub Pages deployment requires Pages to be available for this repository and account. The workflow attempts to enable it automatically; repository plan and permissions may restrict this.

## Deploy
GitHub Actions validates the source and attempts to enable and deploy GitHub Pages on pushes to main.
