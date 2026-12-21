# ADR-020 — The Shattered Isles preview

G0, 2026-12-21. Owner approved publishing a tested separate /preview/ path. Keep the homepage, training, multiplayer, AI policy and adjudication unchanged. Existing solo engine plus a local presentation layer, with no new dependencies, storage or services. The illustrated atlas and animated water give depth without a 3D runtime. Local animation time never affects decisions. Pause motion and reduced motion are supported.

A draft recommends the shortest distance toward the Crown and the minimum bid above current defense. It does not predict the opponent. The preview excludes knowingly insufficient bids to simplify learning. A claim can still fail. Results come from resolved engine events. Temporary sessions reset on reload. No canonical design amendment.

Single author verification using node --test preview/*.test.mjs play/*.test.js room/*.test.js with 35 passing tests. Desktop rendering checked separately after deployment. Phone and independent usability testing remain open. Rollback by reverting the preview commit.
