# Crownfall IX — The Allied Crown (separate preview)

Owner-approved publication to the existing Pages branch, isolated under /v9/. This is a playable RTS experiment, not a replacement of the canonical G0 design or the existing preview. No root, play, room, or preview file changes.

## Launch
Open https://imranakbarin.github.io/crownfall/v9/ after the Pages deployment completes. Choose Explorer for a guided opening. Start a campaign. For cooperative online play, choose Co-op > Create room, share the 16-character invitation code, and have an ally open the same version in another browser and choose Join a co-op room. Both command one kingdom; host controls the simulation/economy. The guest sends validated military orders. Host must remain connected. No PvP, ranking, verified identities, durable rooms, host migration, or guaranteed WebRTC connectivity. Existing approved PeerJS 1.5.5 / PeerJS Cloud signaling is loaded only upon room creation/join; no other backend or relay added.

## Packaging decision
The standalone V9 HTML was already tested as a separate prototype. For Pages, six embedded original PNGs are external same-origin WebP assets (quality 90, source dimensions and transparency preserved). The only game HTML/script change is the image URLs. Approximate total download 3.5 MiB rather than 22.9 MiB of inline HTML. The source assets are original generated Crownfall art. No new music or external asset requests except the existing optional signaling library. No new game rules.

## Verification
- Source comparison: only six image URL replacements; dimensions and alpha channels verified.
- node --check extracted script: pass.
- Local Node Canvas smoke: decoded all five game image resources, started guided opening, completed cottage, captured Millford, rendered field, restored snapshot and checked guest command validator: pass.
- node --test preview/*.test.mjs play/*.test.js room/*.test.js: 43/43 pass.
- Full live interactive browser and real two-device WebRTC are not established by these tests.

## Rollback
Revert the additive V9 deployment commit or remove /v9/ in a new commit, without changing the other live routes or existing branch history. Preserve the older branch and main baseline.