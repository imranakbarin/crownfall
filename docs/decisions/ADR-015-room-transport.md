# ADR-015 — room-based multiplayer experiment
Status: owner approved bounded room-based transport experiment (2026-12-17); not approval for external database or production deployment architecture.

Context: public GitHub issue intake was technically demonstrated but created poor player experience. Two submissions under one GitHub account cannot establish distinct identities. Desired UX is create room, join via invite, guest display names, no GitHub accounts. Original G0 transport experiment archived.

Decision: GitHub Pages remains application hosting. Prototype WebRTC via PeerJS Cloud signaling, pinned client library, trusted host browser authority. Dedicated server and database remain out of scope. Keep deterministic reducer independent of transport; host validates connection-bound guest identity, broadcasts sequenced snapshots. Preserve GDD, original baseline and unapproved competitive rules.

Trade-offs: managed signaling/CDN is an external dependency; some networks need TURN; host must remain online, can cheat, and cannot provide durable asynchronous daily turns while offline. Guest display names are not verified identities. This experiment does not solve long-lived persistence. Revisit approved managed storage or other always-available authority if daily offline continuity is required. Do not call P2P always-online or trustless.

Acceptance: two browser contexts can create/join without accounts, ready/start, exchange marker updates and reconnect, both observe same revision; clear network and host-offline behavior. Test across different devices/networks before claiming general connectivity. No new infrastructure beyond signaling/CDN without owner approval. No actual live room test yet. Branch g0/transport-spike contains revised experiment; main design baseline unchanged.
