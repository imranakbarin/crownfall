# Crownfall XI — The War Council
Experimental isolated GitHub Pages preview. Built from the saved Crownfall-XI.html (original SHA-256 ef6f217f615ef1ae01f3bd9580e8d1763ed42a410e3549a8df4bb94e85bf4b7d). Retains its War Council, threat intelligence, tactical groups, objective progress and route overlays. Restores the already-approved V10 beginner guide, invitation links, diagnostics, local test transport and command acknowledgement without changing game balance. Uses a separate local save slot and V11 room protocol/namespace; portable save schema remains compatible with V9/V10. Groups are session-local.
 
Six original embedded images match V9 exactly; reuse the compressed WebP assets from V10 to deliver a smaller package. The original Library file remains unchanged.
 
Online co-op retains the existing PeerJS signaling dependency. Cross-device WebRTC was not verified by the test harness; restrictive networks may require a relay, which has not been added. Same-browser mode is for local testing only. No always-on backend or cloud save.
 
## QA
- Existing repository tests: `node --test preview/*.test.mjs play/*.test.js room/*.test.js` — 43 passed.
- In this directory, run `node qa/campaign.test.cjs` and `node qa/connection.test.cjs` with Node and @napi-rs/canvas on the module path. Both passed. Campaign test covers image decoding, first milestones, tactical groups, fog-aware council, route overlay toggle, save and command validation. Connection test covers authoritative guest council orders, acknowledgement, third-player rejection, disconnect/rejoin and stale command rejection across simulated browser contexts using BroadcastChannel.
- Reverting the isolated publication commit removes V11. Prior versions and root remain unchanged.
