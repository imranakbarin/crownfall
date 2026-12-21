# ADR-019 — First-time player onboarding

**Status:** owner requested a fresh-player perspective and explicitly approved deployment to the existing prototype after testing (2026-12-21). Scope is the G0 Frontier sandbox; no GDD or competitive rules amendment.

**Problem:** the previous welcome page and full-board coach assume the visitor understands a room, orders, territory and scoring before taking any action.

**Decision:** replace the welcome funnel with a plain-language goal, original terrain artwork and a primary training link. Provide a separate seven-step, five-round deterministic practice scenario. Initially use four actual tiles and only introduce gold, score, full map, defense and forts when useful. The scripted rival uses valid orders, disclosed in relevant lessons; the existing reducer validates and resolves both players' orders. A wrong selection is non-destructive. Teach the crown and connected points with actual outcomes; finish after five rounds (not a match victory). No account, external service, persistence, gameplay, AI or multiplayer changes. Preserve the previous same-rules coach under `#coach`, redirect legacy `#learn` to training, retain direct solo/multiplayer/lab routes.

**Alternative:** the old full-map coach alone is less suitable for a completely unfamiliar player. A fake UI-only simulation would be easier to build but could contradict the actual rules.

**Verification:** `node --test play/*.test.js room/*.test.js`: 31 tests passed, none failed. Test exact engine outcomes and state isolation plus DOM-contract interactions, routes, and restart. Browser/device usability and understanding by genuinely new players require separate evidence. No production-ready or accessibility certification claim.

**Rollback:** revert this onboarding-only commit from the deployment branch without force-pushing; leave the existing engine, network protocol, atlas and original GDD intact.
