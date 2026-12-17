# Bagel Empire Tycoon

[Play Bagel Empire Tycoon](https://bagel-empire-tycoon.saleslink-9894.chatgpt.site)

Bake your first dozen near State Street in Madison, open a New Jersey deli, then run a three-story flagship in New York City.

## First shift

1. Tap **Serve order** or press **E**. Tap the yellow collection label to deposit the profit. The cash display shows your spendable balance.
2. Save $87.43 for a cashier. Spend $42.17 on the dough conveyor to keep bagels in stock. Use **Bake a batch** for a manual refill.
3. Open **Menu** to experiment with pricing. Toggle deals in **Coupons** and check **Stats → Reviews** for itemized receipts.
4. Use **Travel** to buy your next location. Staffed shops trade while you visit other stores. A manager or auto collect moves their earnings to cash.
5. New York unlocks ventures, corporate income and rebirth at $1 billion net worth. Your best completed runs appear in local rankings.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | WASD or arrows | Left joystick |
| Run | Hold Shift | Push joystick to its edge |
| Camera | Drag and scroll | Swipe and pinch |
| Jump | Space | Jump button |
| Interact | E or click a floating label | Action button or floating label |
| Return to counter | R | Travel menu |
| Management | 1–6 | Bottom toolbar |
| Settings | Esc | Gear |

## Saves and performance

All purchases use fictional currency. Saves and rankings are local to one browser and site address. Export a JSON backup in Settings to move between devices or hosts. Autosave runs every ten seconds during play. Staffed shops earn a reduced estimate for up to four hours offline. Opening Settings pauses the simulation.

A modern browser with WebGL 2 and hardware acceleration is recommended. Auto graphics reduces the render resolution on slower devices. Audio starts after a player gesture.

## Development

The client is static HTML, CSS and ES modules. All assets are included. No package installation, API keys or build step is needed. Use any static web server that serves the directory containing `index.html`. Run the simulation suite with `node test.mjs` on Node 24.

- `world.js` builds the three locations, characters, animations, navigation and camera.
- `sim.js` implements the ledger, payroll, offers, events, progression and save validation.
- `app.js` handles controls, management screens and persistence.
- `sound.js` synthesizes music, ambient sounds and feedback with Web Audio.

The 3D models and material layouts are generated in code. Title artwork was made with OpenAI image generation. See `licenses.txt` for Three.js, Lucide, Lilita One and Nunito credits and license text.
