# DOCK

Offline precision-RCS docking game. Open `index.html` in a modern browser.

## Controls
- **A/D** or **Left/Right**: rotate
- **W/S** or **Up/Down**: forward/reverse thrust
- **Q/E**: lateral RCS
- **Space**: brake
- On touch devices, use the on-screen controls.

Dock gently, square to the port, and match its drift. Three missions escalate from a static port to moving, rotated approaches.

`engine.js` and `courses.js` are simulation/data modules supplied separately; `app.js` renders and drives them at a fixed 120 Hz tick.

Touch releases that end a flight cannot activate a newly shown retry button; begin a fresh tap on the visible button instead.
