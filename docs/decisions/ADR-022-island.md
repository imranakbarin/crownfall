# ADR-022 — Kingsbridge island

G0. Owner authorized overwriting the 2.1 preview with 3.0. Replace the preview entry and retain classic.html as a fallback. No change to the main site, rooms, reference design or game reducer. No new network dependencies or persistence.

A generated low-poly terrain mesh maps every original site to dry ground. The river and bridges are scenery. Strategic adjacency, scores and trade remain identical. Troops illustrate confirmed moves. The camera projects accessible HTML buttons over geometry. A Canvas painter fallback runs when WebGL is unavailable, with lower fidelity and slower camera redraws. The opening message sets a narrative objective within the seven-round game. No diplomacy or new win condition.

Single-author checks with node --test preview/*.test.mjs play/*.test.js room/*.test.js include deterministic geometry, a simulated UI campaign, replay, restart and trade. Phone testing and independent evaluation are open. Revert the preview change for rollback.
