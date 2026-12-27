# Misty Swamp • The Abyss

This is the three-world browser edition. The swamp, lava world and Abyss lead to Nagrock. Open his treasure and choose **Fight Da Nag Dabloon** as host. Defeating the giant completes the campaign. You can rematch, stay in the arena or return to the swamp.

## GitHub Pages and Cloudflare

1. Extract the ZIP. Keep the folders intact. Commit the contents at the root of the game repository with index.html beside w1, w3, p2 and vendor. Use a clean branch or remove leftover w4 content from the published branch. Do not upload the ZIP as the website.
2. Publish the root as a static GitHub Pages site. This package needs no frontend build. Keep the original repository address if you want existing links to work.
3. The existing Worker address in relay.txt is swamp.popogjo420.workers.dev. If that Worker is still running, leave it in place. The original lobby protocol and worker.js are unchanged.
4. For a replacement Cloudflare Worker, deploy worker.js using the included wrangler.jsonc from the repository root. Retain the LOBBY Durable Object binding and Lobby class. Match the configured Worker name to your project. Set GAME_URL in worker.js to your Pages URL if it differs from https://popogjo420-creator.github.io/Swamp/ and put your Worker hostname alone in relay.txt.
5. Check the Worker /health path for ok. Open the Pages URL in two separate browsers with this same build. Create a lobby in one and join its code in the other. Check movement and a shared attack before a campaign run.

## Controls

WASD moves, Space jumps, F opens doors and portals, left click attacks, right click aims, Q dodges, Tab opens the weapon wheel, and Esc releases the mouse or opens settings. For testing, Settings includes shortcuts to worlds 2 and 3 and Nagrock's death sequence.

## Graphics

The browser renderer is Three.js r128. astra.js adds world-space surface shaders, particles, trails and attack effects. The Abyss sky and telegraphs are in w3/abyss.js. The original sound and models are included. Google Fonts is optional. Serve the game over HTTP or HTTPS so the model files load.

Ultra HD is the only preset. It uses 1024 px surfaces, sharpening, contact shading, supersampling and 4096 px shadows on supported devices. Older quality preferences are ignored. Render resolution stays fixed at the Ultra profile for the current viewport, with a 9.4 megapixel budget. The terrain renderer is in landscape-hd.js, the post-processing and map loader are in hd.js, and hd.css styles the menus. Keep hd/, vendor/, cover.png, vista.svg and the three world asset folders in place.

Both player models use the same standing height at matching level and power state. The main game, remote avatars, cinematics and finishers share this scale. Their silhouettes and animated poses are intentionally different.
