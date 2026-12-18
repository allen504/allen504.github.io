# Desire Street — New Orleans Explorer

A first-person exploration game built with Three.js r160. Start near a stylized
version of 1932 Desire St in New Orleans, Louisiana and explore an original
neighborhood with three discovery points. The layout and buildings are artistic
interpretations, not a geographic survey.

## GitHub Pages (free)

1. Create a new public GitHub repository, e.g. `desire-street-game`.
2. Extract this ZIP and upload **all the extracted files** into the repository
   root (the same directory as index.html), retaining their names.
3. Under **Settings > Pages**, choose **Deploy from a branch** as the source.
4. Select **main** and **/ (root)**, then **Save**.
5. When Pages finishes deploying, open the URL displayed in Settings > Pages,
   typically `https://YOUR-USERNAME.github.io/desire-street-game/`.

You can also place all files in a named folder on an existing GitHub Pages site
and navigate to that folder. All JavaScript/CSS paths are relative. No npm,
server, credentials, API keys, external assets or build commands are needed.

## Local development

Serve this folder using a basic static HTTP server, e.g.
`python -m http.server 8000` and open `http://localhost:8000/`. Opening index.html
directly via file:// may fail because the game uses JavaScript modules.

## Controls

- WASD: walk and strafe
- Shift: sprint
- Mouse: look; click-drag or arrow keys if pointer lock is unavailable
- Escape: pause
- R or Home button: return to 1932 Desire Street
- L or Light button: cycle golden hour, midday, and blue hour
- Touchscreen: left joystick, drag the scene to look, and RUN button

Discover Desire Corner Market, Live Oak Park and Neighborhood Mural near the
gold markers. Track discoveries on the minimap.

WebGL with hardware acceleration is recommended. The game uses procedural meshes
and textures and may be slower on low-powered or software-rendered browsers.

## Files

- index.html: application markup
- style.css: HUD and screen styling
- game.js: world generation, walking physics, rendering and game UI
- three.module.js: bundled Three.js engine (MIT license)
- THREE-LICENSE.txt: the Three.js license

The game is an original project; the Three.js library is distributed under its
MIT license.
