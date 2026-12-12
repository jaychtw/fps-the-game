# BLACK TIDE — Operation Breakwater

An original single-player desktop FPS prototype by Jolly Chubby Studio. Pier 09 has gone silent. Clear three container yards, restore two relays and reach the extraction beacon. The last yard contains a heavier drone.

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

## Development

- port.js builds the environment, water shader, reflection pass, colliders and lighting.
- mission.js owns the game loop, input, sound, drone encounters and bilingual UI.
- vendor contains Three.js r160 and its MIT license. Art and audio are procedurally constructed.

Run `node test.cjs` from this folder. The simulation checks route connectivity on a half-meter grid, movement, pause, damage, retries, collisions, hit detection, objective progression, extraction and replay. It uses scripted viewpoints and substitutes browser APIs and the renderer. It does not compile GLSL or measure GPU performance.

This is one prototype mission. Visual review, browser compatibility, frame pacing, audio balance and hands-on playtesting remain outstanding. It is not a commercial release.
