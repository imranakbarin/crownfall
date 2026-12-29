# Crownfall X — Kingdoms in Command

Separate, experimental GitHub Pages preview. V9 is unchanged. This is a versioned UX/transport upgrade, not a new canonical rule set. Reuses the V9 campaign rules, assets and portable save schema. V10 uses an independent local save slot and room namespace so V9 saves or room codes aren't silently overwritten or mixed. Import a portable V9 save if desired.

## Changes
- Seven-step campaign roadmap, progress indicator and explicit victory requirements.
- Stage-specific co-op diagnostics, invitation links, retained retry code, 35-second timeout, host snapshot freshness and order acknowledgements.
- Optional same-browser two-tab test using BroadcastChannel. This is an isolated local diagnostic, not cross-device multiplayer.
- Existing pinned PeerJS Cloud signaling remains the online option, with no new relay/backend or persistence. The host remains authoritative and must keep its tab visible to advance the simulation. Restrictive networks may require a relay; no relay has been authorized or added.

## Evidence
- Existing repository: 43/43 tests, with `node --test preview/*.test.mjs play/*.test.js room/*.test.js` from root.
- Preview: from this directory, run `node qa/campaign.test.cjs` and `node qa/connection.test.cjs` with Node and @napi-rs/canvas available on the module path. Both passed before publishing; the dependency is for the test harness only, not the game.
- The local test covers synchronization, guest command validation and acknowledgement, rejection of a third player, leave/rejoin, and stale-state command blocking. It does not establish internet WebRTC connectivity.
- Assets reused byte-for-byte from V9. Existing balance and victory conditions unchanged.
- Rollback: revert the isolated V10 publication commit; existing root and V9 need no changes.
