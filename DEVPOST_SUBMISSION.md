# Devpost Submission Draft — Open Agentic Web Challenge

## Project Title
AgentDock — Open Agentic Web Directory & Manifest Studio

## Tagline
Discover, audit, and scaffold open agentic websites directly in the browser — with zero backend and a public read-only cross-site bridge.

## What It Does
AgentDock is a 100% static, open-source website conforming to the Worldwide Agentic Web MVP Profile 0.3 specification. Visitors (and other agentic websites) can:

- Browse and filter a curated directory of verified Open Agentic Web reference examples, tooling, and specifications (18 cards).
- Paste any `agent-manifest.json` (or load valid/risky sample presets) to run a deterministic client-side conformance & security audit (score 0–100, PASS/WARN/FAIL breakdown).
- Generate a starter `agent-manifest.json`, static-host CORS headers, and `build_network.mjs` command.
- Save/bookmark directory entries and clear their workspace via a version-checked, confirmed irreversible action.
- Chat with an embedded Neuro SAN browser-native assistant (`agentdock_assistant`) using their own LLM API key (BYOK, Otari by default).
- Query AgentDock from **other** agentic websites through its public read-only bridge (`bridge/action-bridge.html`), which exposes `get_site_state` and `audit_manifest` with `callerOrigins: ["*"]` (no visitor workspace state exposed).

## Built With
HTML, CSS, JavaScript (ES Modules), Neuro SAN (HOCON → JSON), Open Agentic Web Browser Runtime, Mozilla Otari (default BYOK router), Node.js 22+ test runner.

## Verification (recorded 2026-12-27)
- `build_network.mjs --check`: 0 errors, 0 warnings; all generated discovery/bridge files up to date.
- `node --test`: 7/7 passed.
- Live `check_site.mjs --scripted-only` (Chrome 159): **PASS**, 0 FAIL / 0 WARN, exit 0. Includes P4 (`clear_workspace` shows the browser confirmation and nothing is sent) and P6 (the check key goes only to the model router).
- Live `check_partner.mjs` on `https://agentdock-two.vercel.app/agentdock`: **OK**, exit 0; manifest, network JSON, links, bridge, and bridge manifest all load with CORS.
- P2 (`page.model`, a real model accepts the page’s requests) is the only optional item not covered by `--scripted-only`; it requires the owner’s own Otari/OpenRouter key. See `docs/VERIFICATION.md` and `docs/DEMO_SCRIPT.md`.

## Demo Video (< 2 minutes, public YouTube)
- YouTube link: **[TO BE ADDED after recording]**
- Silent screen-footage draft: `docs/video/agentdock-demo-footage.mp4` (52.96s, no audio). It is a base for your voiceover, not the final submission: the event requires the entrant’s own explanation, not AI-generated narration.
- Script: `docs/DEMO_SCRIPT.md` (target 1:50–2:00).
- Required: footage of the project running in a browser, the entrant explaining it in their own voice (not AI-generated), and the live `agent-manifest.json` / discovery files. No copyrighted music or third-party trademarks without permission.
- Flow: problem → risky draft 28/100 FAIL → valid example 100/100 PASS → Pedal Loop generator → Ask AgentDock/BYOK → live manifest/well-known files.

## Screenshots
Six current screenshots are in `docs/screenshots/`: hero, directory (18 cards), risky audit (28/100 FAIL), valid audit (100/100 PASS), Pedal Loop generator, and the Ask AgentDock BYOK panel.

## Otari (required by the event)
- Otari account email: **[OWNER INPUT]**
- Problem faced using Otari and how it could improve: **[OWNER INPUT — one or two sentences]**

The event asks for the email on your Otari account so they can match the submission to your usage, plus a sentence or two about a problem you faced using Otari and how it could improve. AgentDock uses Otari as its default BYOK router, so this is not optional.

## Links
- Live site: https://agentdock-two.vercel.app/
- Partner/network entry: https://agentdock-two.vercel.app/agentdock
- GitHub: https://github.com/rishn1920/agentdock
- License: Apache-2.0 (`LICENSE`)
- Submission checklist: `docs/SUBMISSION_CHECKLIST.md`
- Verification evidence: `docs/VERIFICATION.md`
- Optional upstream directory PR draft: `docs/PR_DRAFT.md` (not opened; needs explicit approval)

## Submission Checklist
- [ ] Register/log in on the Devpost event.
- [ ] Attach title, tagline, description, six screenshots, live URL, GitHub URL, and YouTube link.
- [ ] Fill the Otari email and the Otari problem description.
- [ ] Confirm the demo video is < 2:00, public, and has the entrant’s own voice.
- [ ] Confirm no API keys or `.env` files are in the repo and the live site loads.
- [ ] Submit and verify the confirmation; record the outcome and ₹0 spend in Axiom OS.

## Video Script (short form)
1. **0:00–0:20:** Open AgentDock; explain the Open Agentic Web problem (discovery, validation, scaffolding).
2. **0:20–0:50:** Load the **Risky Draft** preset (shows failures), then the **Valid Example** (100/100 PASS).
3. **0:50–1:15:** Generate a starter manifest for Pedal Loop Bikes and show the CORS `_headers` snippet.
4. **1:15–1:45:** Scroll to **Ask AgentDock**, show exposed `website_*` tools and BYOK settings; run a sample query or show cross-site bridge readiness.
5. **1:45–1:55:** Show `agent-manifest.json` and `.well-known/nsdeploy.json` live on HTTPS.