# AgentDock — Optional Upstream Directory PR DRAFT

Not opened. This is a draft only; opening a PR to `cognizant-ai-labs/agentic-web` is external comms and requires Mark's explicit approval.

## Target

- Repo: `cognizant-ai-labs/agentic-web`
- File: `docs/agentic_websites.md`
- Change: add one row to the existing table.

## Proposed row

```markdown
|https://agentdock-two.vercel.app/|AgentDock|Directory and manifest studio for the Open Agentic Web: browse verified examples, audit agent-manifest.json files in the browser, generate starter manifests, and manage a private workspace; a browser-native Neuro SAN assistant with BYOK and a public read-only cross-site bridge.|Rishabh|[Link](https://agentdock-two.vercel.app/agentdock)|
```

Place it with the other agentic-site rows, roughly in the existing order (after the established entries, before any newer entries if you prefer). Keep the table’s five columns: URL, Name, Description, DevPost Team, Agent URL.

## Suggested PR metadata

- Title: `Add AgentDock to the agentic websites directory`
- Body:
  ```markdown
  Adds AgentDock (https://agentdock-two.vercel.app/) to the list of agentic websites.

  AgentDock is a static, browser-native directory and manifest studio for the Open Agentic Web. It includes a live manifest auditor, a starter-manifest generator, a workspace, and a browser-native Neuro SAN assistant with BYOK. It also exposes a public read-only cross-site bridge for `get_site_state` and `audit_manifest`.

  Verification: live conformance check PASS (0 FAIL/0 WARN, exit 0), partner check OK (exit 0), 7/7 unit tests passing.
  ```

## Before opening

- Confirm the upstream file’s current table format and column order.
- Confirm the team name (currently `Rishabh` in the draft) and whether the maintainers prefer a different display name.
- Confirm the Agent URL: `https://agentdock-two.vercel.app/agentdock` is the network entry used by `check_partner.mjs`.
- Get explicit approval for the PR and any committer identity/email used.