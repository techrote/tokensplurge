# Soft Landing

Offline arcade lander. Open `index.html` directly in a browser; it loads only the local `engine.js` and `missions.js` contracts.

Press **Start Flight** to begin: a short burn visibly extends the engine flame and reduces the VY closing-speed readout. Controls: **Left/Right** (or A/D) steer, **Up/Space** (or W) burns, **R** retries. Touch devices can hold multiple on-screen controls at once.

The simulation runs at the engine’s fixed `1/120` step. All three routes are explicitly labelled **Practice** and selectable from the outset; a successful route’s Next Route button advances to the following one. Telemetry makes horizontal drift (VX), vertical closing speed (VY), attitude, fuel, pad location, and permissible contact limits visible.
