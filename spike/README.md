# G0 Transport Lab — bounded dummy experiment
This branch is NOT the game, nor proof of live multiplayer. It contains a static two-seat marker world and a manual operator tool. It uses only GitHub Pages and local commands. No team data, game rules, credentials, production deployments or external services. Public issue authorship is visible. Test with consenting distinct accounts only.

## Enable the test site
Owner: in Crownfall repository Settings > Pages select Deploy from a branch, branch g0/transport-spike, folder / (root), Save. Open the GitHub-provided site URL with /spike/ appended. Pages settings cannot be configured via the current connector. Do not change Toy Town. If Pages fails, record the error rather than claiming availability. Only the owner should enable deployment. Test branch will be retired after G0.

## Test procedure
1. Two distinct signed-in GitHub accounts, separate browser profiles. Referee privately maps A/B to GitHub numeric user IDs. Confirm both browsers show same R0 and hash. Agree UTC open/close; record timings locally.
2. Each selects its assigned seat and generates an order, then submits the prefilled GitHub issue using its own account. If URL/form fails, copy JSON into a new issue. Do not edit an issue; submit replacement as a new issue. Never include passwords, tokens or real names.
3. Referee verifies GitHub-authenticated author ID, issue number, created_at and exact body via GitHub UI/API before cutoff, and saves a trusted private receipt record (see referee.mjs). A generic updated_at is not proof of body integrity. This spike uses manual pre-cutoff capture, not automatic authoritative issue history. Do not use client-provided identity/time. Do not commit private receipts.
4. Run local referee after cutoff; it validates bounded envelopes, seat binding, revision, timestamps and duplicate IDs, picks latest valid receipt by timestamp and issue number, and produces a new immutable dummy snapshot and manifest. Inspect rejected reasons, commit only public generated snapshot/manifest together on the spike branch, push normally, never force push. Verify Pages publishes. Two browsers refresh and compare revision/hash. Record actual effort and latency.
5. Test stale and invalid manifests, late/wrong seat/duplicate/invalid orders, replacement, and edited issue (compare to frozen private receipt). Repeat with a clean test revision. A second account and actual Pages deployment are essential; local test is not a substitute.

## Local tool
Node.js 20+ recommended. Clone the spike branch. From repo root run:
    node spike/referee.mjs --test
    node spike/referee.mjs /absolute/private/receipts.json

Private JSON shape:
    {"open":"2026-12-18T12:00:00Z","close":"2026-12-18T13:00:00Z","accounts":{"A":123,"B":456},"receipts":[{"issue":1,"authorId":123,"createdAt":"2026-12-18T12:15:00Z","capturedAt":"2026-12-18T12:16:00Z","body":"<exact JSON copied from GitHub>"}]}

Example IDs/times are placeholders. Use real verified metadata and new agreed cutoff, keep file outside repo. Referee must check remote head and actual publication state before running; script does not automate GitHub access, identity verification, publishing or retry. For a failed publish retry the same existing files/commit; do not rerun resolver and advance revision. Only run for an explicitly locked turn. If trust/cutoff cannot be verified, stop. For a complete G0 report follow docs/g0/TRANSPORT_SPIKE.md.

## Limitations
Transparent public orders, trusted manual referee, no background process, no live push or automatic daily scheduling, no secret-order proof, no production rules. A successful marker test demonstrates transport feasibility only. Deployment, two-browser measurements, edit handling and fairness are still to be verified.
