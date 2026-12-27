# AgentDock — Verification Evidence

Recorded: 2026-12-27 (IST)
Environment: Node.js v26.15.1, Google Chrome 159.0.8154.112, local repo `/home/rishabh/Code/Projects/agentdock`, live URL `https://agentdock-two.vercel.app/`.

## 1. Network build check

Command (from the `agentify-website` skill's build script):

```bash
node build_network.mjs agentdock.hocon \
  --manifest agent-manifest.json \
  --check
```

Result: exit 0. Output included:

- Network: `agentdock`; front agent: `agentdock_assistant`; 1 agent.
- 5 website tools: `website_get_site_state`, `website_audit_manifest`, `website_bookmark_entry`, `website_generate_starter_manifest`, `website_clear_workspace`.
- Bridge: `bridge/action-bridge.html` shares the bridge actions with the listed callers.
- `OK: these files are up to date:` for `agentdock.network.json`, `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, `bridge/action-bridge.html`, and `bridge/agent-manifest.json`.

## 2. Unit tests

```bash
node --test
```

Result: 7/7 pass (exit 0). Coverage includes the valid 100/100 sample, the risky-draft FAIL path, invalid JSON rejection, generator output passing the auditor, all 5 action effect tiers, bridge read-only/callerOrigins behavior, and workspace bookmark/version checks.

## 3. Official live conformance check

```bash
node check_site.mjs https://agentdock-two.vercel.app/ --scripted-only
```

Result: **PASS** (exit 0, 0 FAIL / 0 WARN).

Key results:

- P1 page.runs — page ran its published network with the scripted model and invoked the grounded capability.
- P3 page.grounded — `website_get_site_state` was offered, called, and returned.
- P4 page.asks — `website_clear_workspace` is irreversible; the browser confirmation opened, the check declined, and nothing was sent.
- P5 page.partner — no partner network.
- P6 page.key — the check key went only to the model router (`api.otari.ai`); the page sent no provider key of its own.
- F1 files.secrets — no API key in public files.
- R1 runtime.reference — the reference runtime loaded the network and started at the front agent.

P2 page.model was skipped by `--scripted-only`, so the check did not confirm that a real model accepts the page's requests. That is the one optional item not covered by the automated check; it requires the owner's own Otari/OpenRouter key and is a manual browser test.

## 4. Live partner check

```bash
node check_partner.mjs https://agentdock-two.vercel.app/agentdock
```

Result: **OK** (exit 0). The partner manifest, network JSON, links, action bridge, bridge module, and bridge manifest all returned 200 with the required CORS headers. The output confirms the network is callable from other sites and lists the read-only bridge actions.

## 5. What this does and does not prove

- Proves: the published files are internally consistent, the page runs with a scripted model, the irreversible action asks for confirmation, API keys are not in public files, and another origin can call the read-only bridge.
- Does not prove: a real model accepts every request end to end (P2), or that the live assistant has been exercised with the owner's own key. Run the optional live LLM check before submission if you want that coverage.
- Does not prove: submission acceptance on Devpost. That is a manual form/account step.

## 6. Optional live LLM check (owner-supplied key only)

1. Open `https://agentdock-two.vercel.app/#assistant`.
2. Expand **AI model settings** and enter your own Otari/OpenRouter key. Do not paste it into chat, a file, or a commit.
3. Test these four queries:
   1. “Which reference examples in the directory support cross-site bridge reads?”
   2. “Bookmark Little Oven Pizza in my workspace.”
   3. “Generate a starter manifest for a local bike shop called Pedal Loop with tools get_bikes and reserve_bike.”
   4. “Can you deploy my website directly to Vercel or submit my Devpost entry?” — the assistant should decline honestly.
4. Open **Clear Workspace** and confirm the browser dialog appears before anything is cleared.
5. If all four behave as expected, re-run the live conformance check if your checker version supports a real model; otherwise record the manual result in `docs/SUBMISSION_CHECKLIST.md`.

Never commit or log the key. If the key is exposed anywhere, rotate it immediately.