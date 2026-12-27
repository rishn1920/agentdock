# AgentDock — Open Agentic Web Directory & Manifest Studio

**AgentDock** is a 100% static, open-source, browser-native Open Agentic Web site built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) (MVP Profile 0.3).

## What It Does

- **Directory:** Browse and filter curated Open Agentic Web reference examples, infrastructure tools, and specification documents.
- **Live Manifest Auditor:** Paste any `agent-manifest.json` (or load sample presets) to run a deterministic client-side audit covering placeholders, required schema fields, HTTPS/BYOK router setup, `peer_policy` hygiene, linking exports, and action bridge readiness.
- **Starter Manifest Generator:** Generate a spec-compliant `agent-manifest.json`, static-host CORS `_headers` snippet, and `build_network.mjs` command.
- **Workspace & Bookmarks:** Save/remove directory entries, track audit runs, export your workspace as JSON, or clear it with a confirmed irreversible action.
- **Embedded BYOK Assistant:** Runs Neuro SAN's `agentdock_assistant` network purely in the visitor's browser using their own LLM API key (Otari by default, or OpenRouter / OpenAI / Anthropic / Google AI Studio / any CORS-enabled endpoint).
- **Cross-Site Public Read Bridge:** `bridge/action-bridge.html` + `bridge/bridge-actions.js` share `get_site_state` and `audit_manifest` (read-only, public data only) with any origin (`*`).

## Local Run

Requires Node.js 22+ (no npm install needed).

```shell
node /path/to/agentic-web/skills/agentify-website/scripts/serve_site.mjs . --port 8080
```

Open `http://127.0.0.1:8080/`.

## Files

- `agentdock.hocon` — source of truth for the Neuro SAN network
- `agentdock.network.json` — compiled network JSON (generated)
- `agent-manifest.json` — public manifest
- `agent-mcp.json`, `.well-known/nsdeploy*.json` — discovery files (generated)
- `site-actions.js` — page-local `website_*` action wrappers
- `bridge/bridge-actions.js` — shared read-only actions for partner agent sites
- `bridge/action-bridge.html`, `bridge/agent-manifest.json` — bridge files (generated)
- `runtime/` — official browser runtime from `cognizant-ai-labs/agentic-web`
- `js/directory-data.js`, `js/auditor.js`, `js/generator.js` — pure client-side data & logic
- `tests/agentdock.test.mjs` — Node unit tests

## License

Apache 2.0 (runtime licensed under Apache 2.0 from `nsdeploy`).
