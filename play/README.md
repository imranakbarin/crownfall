# Frontier sandbox
Experimental strategy loop on g0/transport-spike. Separate from the canonical GDD and original /room/ marker lab. Not a G1 release, competitive rules approval, or completed G0 live proof.

Open /play/, create a room, invite a guest using another private browser or device, both ready, host starts. Each player selects one action and locks it; the host resolves after every seat locks. Room guests see readiness and confirmed state, not pending orders. The trusted host can inspect pending orders. There is no durable storage or automatic offline play. Host closes = room lost. Guests who disconnect must reconnect in the same session. A room cannot resolve until everyone locks. Multiplayer remains human-only. An independent solo practice mode is available at /play/solo.html.

Prototype-only rules: radius-3 37 hex map, protected capitals, 2–6 seats, one order per round, 7 rounds, 4 initial gold, cap 12. Claim adjacent to supplied territory with bid 1–5; unique highest must exceed defense (1 + fort + quarry bonus). All commitments spent. Fortify supplied noncapital for 2 gold up to level 2; fort applied before claims, reset after capture. Supply is connectivity to home, income 1 + min(3, supplied noncapital count). Score supplied noncapital tiles 1 each, Crown 4. No units, formations, permanent research, full GDD economy, ranked puzzles or asymmetric factions. Five-seat layout is not rotationally symmetric. Terrain symmetry and balance are untested; prototype values must not become approved rules implicitly.

engine.js is independent of transport and DOM. core.js handles room state and projects locked seat IDs without order contents. app.js adapts PeerJS; board.js renders the public read model. Host validates connection-bound identity and locked-round rules. No GitHub accounts needed. External PeerJS/CDN dependency approved for this experiment. Live browser and deployment verification remain outstanding.

Run `node --test play/*.test.js` from the repository root (Node 20+). 17 engine assertions passed on the initial reducer before increasing the bid ceiling from 3 to 5 to avoid invulnerable fortified quarries. Regression tests are included; consult verification results for execution status. Integrated UI/transport has not been verified in browsers.


## Frontier AI v1 (local-only prototype)

Open `/play/solo.html` (or select **Play against AI** from the Frontier multiplayer entry). Choose The Conqueror, The Guardian, or The Strategist. Play all seven rounds without an account or a signaling connection; the same engine validates and resolves the human and AI orders together. The AI order is disclosed after resolution. Standings and victory use unmodified Frontier scoring. A new campaign resets all state; there is no persistence.

- `ai.js`: deterministic candidate generation, hypothetical opponent-response search, public board evaluation (score, gold, Crown proximity, exposed supply routes) and repeated-tie avoidance based on resolved history. It does not read pending orders.
- `solo.js`: separate two-seat, in-memory application state. Both orders go through `gameAction`; invalid submissions are atomic failures. No multiplayer protocol changes.
- `solo.html`, `solo-app.js`, `frontier.css`: shared board renderer and local personality selector, final outcome and restart. No external scripts on the solo page.
- `ai.test.js`, `solo-ui.test.js`: legal/deterministic proposals, sealed human-order independence, Crown and supply-bridge targets, repeated tie adaptation, differing personality choices, seven-round replay and budget invariants, DOM-contract smoke test.

The AI is a bounded one-round heuristic search, not a trained model or a proven optimal opponent. Its personality weights are provisional; the Guardian has a stronger defensive/downside preference rather than different rules or extra resources. Competitive balance is not established. No advanced troops, new terrain mechanics, networking, saved campaigns or canonical GDD changes are included.

Browser verification remains outstanding: the executor had a Chromium launcher but no Chromium binary, and the connected browser extension was unavailable. The DOM-contract test does not validate actual layout, accessibility, frame timing or cross-browser behavior. See `docs/decisions/ADR-016-frontier-solo-ai.md`.

## Guided tutorial (Frontier practice)

The original round-by-round coach remains available at `/play/solo.html#coach` for immediate guided practice against the default Guardian profile. The normal solo entry offers both guided and unguided campaigns. The old `#learn` link redirects to the new standalone training ground (below). Seven contextual lessons introduce claims, supply, Crown scoring, forts, enemy defense, gold, and final scoring. Legal-target dots indicate valid submissions, not guaranteed captures. The coach recommends an editable order and never commits it automatically. Confirmed post-round feedback explains outcomes, gold and scoring, including disconnected holdings. Turn the guide off at any point without losing the campaign. No rule, resource, opponent ability or multiplayer protocol is changed. Guidance is based on public state and can be wrong; it is not a solved strategy or easier difficulty mode.

## Expressive terrain board v1

The same 37-cell map now uses a self-hosted illustrated terrain atlas (`assets/frontier-terrain-v1.webp`, 960 × 640, 234,558 bytes). Plains, forest, quarry, capital, Crown Citadel and fort illustrations are original generated art, not copied game assets. Asset source: OpenAI ImageGen, requested by the owner 2026-12-21, original 1536 × 1024 atlas optimized to WebP for the web bundle. Three columns × two rows, cropped in CSS: plains, forest, quarry / capital, crown, fort. No runtime external asset request or new library.

Tile data remains a projection of the real rules: colored border plus YOU/P# owner marker, thicker border for connected land, CUT for disconnected land, D# for current defense, F# for fort level, and a gold dot for a legal submission (not guaranteed capture). A gold outline/dot identifies the tutorial suggestion. The Crown is worth 4 VP only when connected; other noncapital tiles are worth 1. Click/tap a tile to inspect the same confirmed data. On narrow boards, nonessential text is reduced but selectable tiles, captions in the map key and the selected-territory explanation remain available. Both solo and multiplayer use the same renderer; no game rules, hidden orders or transport semantics changed. `node --test play/*.test.js room/*.test.js` covers read-model and rendered DOM contracts, not actual phone usability.


## First-time training ground

The site root now explains the goal visually, with **Learn by playing** as the primary action. `/play/training.html` is a separate, disposable seven-step lesson using the actual Frontier reducer and unchanged board. It starts with a four-tile corner, reveals gold and points after they become meaningful, then reveals the full map as the learner connects a route to the Crown. Five actual game rounds demonstrate two ordinary claims, the Crown, a fort that blocks a scripted rival attack, and a rival capture requiring more than its defense. The rival actions are fixed for reproducibility, not an adaptive AI; players are told when it will attack or hold. The tutorial ends after five resolved rounds, with no fabricated match win. The next action starts the full AI campaign with hints, or opens the multiplayer room entry. Nothing is saved or shared. All routes use the same self-hosted terrain atlas; no engine, AI strategy, competitive rule or transport changes.

`training.test.js` checks exact state, income, score, fort/capture events, invalid action atomicity and restart. `training-ui.test.js` checks navigation and simulated DOM controls through all seven steps. On 2026-12-21, `node --test play/*.test.js room/*.test.js` passed 31/31; real beginner comprehension, assistive technology and phone-device review still require human testing. See ADR-019.
