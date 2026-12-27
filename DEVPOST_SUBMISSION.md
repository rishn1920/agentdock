# Devpost Submission Draft — Open Agentic Web Challenge

## Project Title
AgentDock — Open Agentic Web Directory & Manifest Studio

## Tagline
Discover, audit, and scaffold open agentic websites directly in the browser — with zero backend and a public read-only cross-site bridge.

## What It Does
AgentDock is a 100% static, open-source website conforming to the Worldwide Agentic Web MVP Profile 0.3 specification. Visitors (and other agentic websites) can:
- Browse and filter a curated directory of verified Open Agentic Web reference examples, tooling, and specifications.
- Paste any `agent-manifest.json` (or load valid/risky sample presets) to run a deterministic client-side conformance & security audit (score 0–100, PASS/WARN/FAIL breakdown).
- Generate a starter `agent-manifest.json`, static-host CORS headers, and `build_network.mjs` command.
- Save/bookmark directory entries and clear their workspace via a version-checked, confirmed irreversible action.
- Chat with an embedded Neuro SAN browser-native assistant (`agentdock_assistant`) using their own LLM API key (BYOK).
- Query AgentDock from **other** agentic websites through its public read-only bridge (`bridge/action-bridge.html`), which exposes `get_site_state` and `audit_manifest` with `callerOrigins: ["*"]` (no visitor workspace state exposed).

## Built With
HTML, CSS, JavaScript (ES Modules), Neuro SAN (HOCON → JSON), Open Agentic Web Browser Runtime, Mozilla Otari (default BYOK router), Node.js 22+ test runner.

## Video Script (< 2 minutes)
1. **0:00–0:20:** Open AgentDock, explain the Open Agentic Web problem (discovery, validation, scaffolding).
2. **0:20–0:50:** Load the **Risky Draft** preset in the Live Manifest Auditor (shows failures), then load the **Valid Example** (100/100 PASS).
3. **0:50–1:15:** Generate a starter manifest for a sample site in the Studio Generator and show the CORS `_headers` snippet.
4. **1:15–1:45:** Scroll to **Ask AgentDock**, show exposed `website_*` tools and BYOK settings, run a sample query or show cross-site bridge readiness (`check_partner.mjs`).
5. **1:45–1:55:** Show `agent-manifest.json` and `.well-known/nsdeploy.json` live on HTTPS.
