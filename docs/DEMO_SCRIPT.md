# AgentDock — Demo Video Script (< 2 minutes)

Target runtime: **1:50–2:00**. The video must include the entrant explaining the project in their own voice; AI-generated narration does not satisfy the Devpost requirement. Record at 1080p, avoid copyrighted music, and cut setup/loading/dead air.

## Before you record

- Use the live URL `https://agentdock-two.vercel.app/`, not a local file.
- Have the directory loaded (18 cards) and the auditor ready.
- Do not show API keys, `.env` files, or personal workspace data.
- If you record screen footage separately and add your voice later, keep the below shot order and timings.

## Shot list

### 0:00–0:20 — The problem
- **Show/do:** Open `https://agentdock-two.vercel.app/`. Let the hero and directory load. Scroll slightly to show the directory cards.
- **Say (your voice):** “AgentDock is a browser-native studio for the Open Agentic Web. It helps people discover agentic websites, audit their manifests, and scaffold a starter manifest — all without a backend.”
- **On screen:** Hero headline and directory grid.

### 0:20–0:50 — Auditor: risky vs valid
- **Show/do:** Scroll to **Live Manifest Auditor**. Click **Load Risky Draft**, then **Run Audit**. Let the 28/100 FAIL result appear; point to the placeholder and peer-policy failures.
- **Say (your voice):** “This is a risky draft: it has placeholders, no sample queries, an insecure peer origin, and no actions module. The auditor fails it.”
- **Show/do:** Click **Load Valid Example**, then **Run Audit**. Let the 100/100 PASS result appear.
- **Say (your voice):** “This valid example passes all checks: defined brand, sample queries, HTTPS BYOK router, closed peer policy, and wired actions.”
- **Keep it under 30 seconds.** Do not read every check aloud.

### 0:50–1:15 — Generator
- **Show/do:** Scroll to **Starter Manifest Generator**. Set Site Name to `Pedal Loop Bikes`, Network Slug to `pedal_loop_bikes`, Front Agent to `pedal_loop_assistant`, and Action Tools to `get_bikes, reserve_bike`. Click **Generate Manifest**.
- **Say (your voice):** “The generator produces a compliant manifest, static-host CORS headers, and the exact build/validate command.”
- **Show:** The generated JSON and the `_headers` snippet. Highlight the `get_bikes` / `reserve_bike` tool names.

### 1:15–1:45 — Ask AgentDock / bridge readiness
- **Show/do:** Scroll to **Ask AgentDock**. Show the exposed `website_*` tools and the BYOK settings panel. If you have your own key, ask one sample query (for example the cross-site bridge question) and show the answer. If you do not want to use a key, show the settings and say the assistant is BYOK-only.
- **Say (your voice):** “The assistant runs in the visitor's browser on the visitor's own key. It can read public site state and audit manifests; the public bridge exposes only read-only actions to other agentic websites.”
- **Optional:** Open `/agent-manifest.json` in a new tab and show the network, BYOK router, and peer policy.

### 1:45–1:55 — Live manifest and discovery files
- **Show/do:** Open `https://agentdock-two.vercel.app/agent-manifest.json` and `https://agentdock-two.vercel.app/.well-known/nsdeploy.json` in tabs. Scroll to show the network name, front agent, sample queries, and peer policy.
- **Say (your voice):** “These are the public discovery files other agents and sites can read. The live site is the same build that passed the conformance check.”
- **Do not** show a real API key or a private workspace.

## Expected results

| Step | Expected |
|---|---|
| Risky audit | `28 / 100`, `FAIL`, with placeholder/sample-query/BYOK/peer-policy failures |
| Valid audit | `100 / 100`, `PASS`, 9 passed / 0 warnings / 0 failed |
| Generator | Valid JSON for Pedal Loop Bikes, tools `get_bikes` and `reserve_bike`, plus `_headers` and build command |
| Assistant | BYOK settings visible; no key stored in the page; irreversible clear shows a confirmation |
| Manifest | Valid `agent-manifest.json` with `agentdock_assistant` and the Otari router |

## Recording notes

- Start with the live call/site already loaded; do not spend the first 20 seconds on loading.
- Use the official live URL so judges see the same experience.
- If you use a scripted screen recording, label it as a recording and add your voiceover; do not present AI narration as the entrant.
- Upload to YouTube as **Public** (Devpost requires a public video) and copy the URL into the submission form.
- Verify the final video is under 2:00 and the audio is yours before submitting.