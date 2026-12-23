# ADR 023 — Living kingdom preview

G0 visual prototype for the separate preview. Connected holdings including the capital unlock cosmetic walls at three and gold spires at five. Workers, building activity, arrows and weather convey life and battle context. They have no authority over production, damage or scoring. The existing order log determines replay outcomes.

Use local procedural geometry and a transparent effects layer. Automatic light and weather loop every two minutes. Manual sky settings and pause motion work independently. A single opt-in Web Audio context synthesizes music and ambience without external assets. Refresh resets preferences and the solo session. The software fallback omits shader wind.

Single-agent implementation and review. Run node --test preview/*.test.mjs play/*.test.js room/*.test.js from the repository root. All 43 checks passed on Linux. Browser wrapper lacked its local executable. Device performance and audio mix require separate checks. Revert this preview commit to roll back. No saved state migration.
