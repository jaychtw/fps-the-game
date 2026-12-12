# BLACK TIDE — Operation Breakwater 2.0

An original single-player desktop FPS prototype by Jolly Chubby Studio. Pier 09 has gone silent. Clear the freight yard, refinery and south berth, restore two relays and reach the extraction beacon. The last yard contains a heavier drone.

## Play offline

Download this repository as a ZIP, extract it, and open index.html in a desktop browser with WebGL and hardware acceleration. Keep the vendor directory beside the HTML. No account, server, build step, or network connection is needed. Select 繁 for Traditional Chinese.

| Input | Action |
| --- | --- |
| W A S D, left Shift, C | Move, run, crouch |
| Mouse or arrows | Look. If pointer capture is unavailable, hold a mouse button and drag or use arrows. |
| Left mouse or Space | Fire |
| Right mouse | Aim |
| R | Reload |
| Hold E for 1.2 seconds | Link near the marked beacon once the sector is clear |
| P or Escape | Pause and adjust settings |

The diamond points toward a hidden or offscreen drone. Red pulses move through the yard and stop at cover. Health recovers after a break in damage. Each relay saves a checkpoint for the current session. Reloading the page resets the mission. Turn off Rain + Shake to suppress rain, muzzle flash and viewmodel rotation on fire.

Disable HD to reduce the rendering and reflection resolutions. Wooden crates splinter after three hits and stop blocking the route. Steel cargo containers and concrete barriers remain fixed.

## Changes in 2.0

The three sectors have new landmarks, elevated pipework, dock equipment, a moored carrier and new checkpoint viewpoints. The renderer adds a cached sun shadow map, painted metal wear, wet surface ripples and projected ground shading. Impacts spawn debris, light and smoke. No external assets or 3D authoring software are required.

Run `node pack.cjs` to generate a single offline Black-Tide-2.html file with the engine and license included.

## Development

- harbor.js generates the dock equipment, refinery, ship and skyline details.
- effects.js manages breakable cover, sparks, steam and debris.

- port.js builds the environment, water shader, reflection pass, colliders and lighting.
- mission.js owns the game loop, input, sound, drone encounters and bilingual UI.
- vendor contains Three.js r160 and its MIT license. Art and audio are procedurally constructed.

Run `node test.cjs` from this folder. The simulation checks route connectivity on a half-meter grid, checkpoint sightlines, breakable cover, debris, movement, pause, damage, retries, collisions, hit detection, objective progression, extraction and replay. It uses scripted viewpoints and substitutes browser APIs and the renderer. It does not compile GLSL or measure GPU performance.

This is one prototype mission. Scene composition was reviewed using a simplified geometry renderer. Final WebGL visual review, browser compatibility, frame pacing, audio balance and hands-on playtesting remain outstanding. It is not a commercial release.
