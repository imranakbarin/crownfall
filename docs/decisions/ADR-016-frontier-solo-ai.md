# ADR-016 — Frontier solo AI v1 experiment

Status: bounded experimental implementation requested by owner on 2026-12-21. Not G1/G6 approval, a production release, competitive rule amendment or publication approval.

**Context.** The Frontier transport-spike branch contains a seven-round deterministic local ruleset, but playing it required an online guest. The canonical GDD and G0 multiplayer feasibility gate remain unchanged.

**Decision.** An opt-in, separate solo practice route uses the existing two-seat Frontier engine and an in-memory session. AI v1 enumerates exactly the engine-legal orders and samples up to seven deterministic hypothetical opponent responses (hold, up to three distinct target intentions, plus affordable maximum bids for claims). It evaluates resulting public positions with integer personality-specific weights for own score, rival score, gold, Crown approach and exposed supply paths; it penalizes repeated equal bids using the public chronicle. All simulated and actual resolutions use the existing engine. Lower cost and lexical action keys break ties. No ambient random source, actual opponent order, hidden information, remote AI API, extra resource, dependency or new transport. Existing multiplayer adapter and reducer are unchanged.

**Trade-offs.** Heuristic estimates are neither probabilities nor a full-game optimal search. Two seats only in v1; no bot-fill in multiplayer. No save/reload or durable shared state. Persona weights and tie penalty are reversible prototype defaults, not approved competitive parameters. Deterministic mirror matches may still tie. Browser responsiveness, usability and balance require human evaluation.

**Verification.** Node 24, `node --test play/*.test.js`: existing multiplayer/engine regressions plus new AI and solo DOM-contract fixtures. Actual browser launch was blocked by missing Chromium binary; connected browser extension unavailable. No deployment or live room check. Static UI contract tests are not browser layout tests.

**Next.** Review and approve branch publication separately, then test a human against each profile in desktop/mobile browsers and gather repeatable gameplay feedback before tuning. Do not merge or deploy automatically; rollback is removal of the optional practice route and its entry links.
