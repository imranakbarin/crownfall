# ADR-018 — Expressive Frontier terrain and semantic map marks

**Status:** owner requested tiles that teach visually and explicitly approved deploying the tested visual update to existing GitHub Pages (2026-12-21). Bounded G0 prototype improvement; no competitive rule or canonical GDD amendment.

**Decision:** original generated miniature medieval terrain atlas, optimized and self-hosted. Distinguish plains, forest, quarry, home capital, Crown and fort by silhouette. Use separate state marks (YOU/P#, connected border, CUT, D# defense, F# fort level, gold dot for engine-legal target) based only on confirmed board and legal order checks. Keep a readable terrain key and selected-tile description, with simplified on-map text at narrow widths; focus, accessible names, and ordinary keyboard selection stay intact. The visual projection is pure and independently tested. Both multiplayer and solo use this presentation; existing rules/AI/room adapters remain unchanged. No extra resources, units or new services. Fort art is a badge, not a terrain replacement.

**Verification:** `node --test play/*.test.js room/*.test.js`; fixtures cover exact supplied VP, capital protection, quarry defense, fort, isolated ownership, six-seat labels, DOM-valid target markers, and shared asset presence. Desktop live review after deployment; actual mobile-device usability and balance remain separate validation. Asset provenance recorded in play README; the optimized atlas is 234,558 bytes. No new runtime dependency.

**Rollback:** revert presentation-only commit(s) from the Pages branch; do not force-push or alter the deterministic engine. Main design baseline stays untouched.
