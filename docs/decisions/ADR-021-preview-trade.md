# ADR-021 — Optional trade and battlefield playback

G0. Owner approved the separate preview release and a symmetric optional trade economy on 2026-12-21. Classic remains the default. No changes to the primary game, rooms, engine, canonical design, services or storage.

After normal round settlement, connected plains, forests and quarries each produce one grain, timber or stone respectively. Automatically consume each complete set for two gold, including on the final round. Excess over 12 gold is lost. Unsold stock persists until reset. Scoring is unchanged. AI receives the same income and uses available gold but does not plan for future sets. Balance is exploratory.

The canvas illustrations show a representative march from a supplied neighbor. Figures are symbolic, not additional units. Ordinary territories display a hamlet, watchtower or keep according to fort level. A replay reads the latest resolved transaction without resubmitting it. Skip, pause and reduced motion are supported. Refresh resets the session.

Single-author automated review using node --test preview/*.test.mjs play/*.test.js room/*.test.js passed 38 tests. Real phone and independent player testing remain open. Roll back by reverting only this commit.
