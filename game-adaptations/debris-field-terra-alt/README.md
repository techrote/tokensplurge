# Debris Field

Offline responsive game interface for the reviewer-owned `engine.js` and `missions.js` contract.

Open `index.html` directly. It expects plain-script globals `DebrisSectors` and `DebrisSim`. Controls: arrows/WASD, Space, or the touch buttons; hold a pointer in the canvas for the gravity well.

Run the isolated no-network verification with `node tests/browser.cjs`. It validates the plain-script contract, the first mission’s visible split result, and local-only references.
