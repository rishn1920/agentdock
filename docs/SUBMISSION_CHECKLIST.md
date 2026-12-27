# AgentDock — Devpost Submission Checklist

## Event
Open Agentic Web Challenge — https://cognizant-agenticweb.devpost.com/
Deadline: **2027-01-11 21:30 IST** (16:00 UTC).

## Form fields

| Field | Value |
|---|---|
| Project title | AgentDock — Open Agentic Web Directory & Manifest Studio |
| Tagline | Discover, audit, and scaffold open agentic websites directly in the browser — with zero backend and a public read-only cross-site bridge. |
| Description | Use `DEVPOST_SUBMISSION.md` (What It Does, Built With, Video Script) plus the verification notes below. |
| Live URL | https://agentdock-two.vercel.app/ |
| GitHub URL | https://github.com/rishn1920/agentdock |
| Video | Public YouTube URL, < 2 minutes, entrant’s own voice |
| Screenshots | 6 files in `docs/screenshots/` |
| Otari email | **[OWNER INPUT: email on your Otari account]** |
| Otari problem | **[OWNER INPUT: one or two sentences about a problem you faced using Otari and how it could improve]** |

The event page says: if your project uses Mozilla Otari, provide the email on your Otari account so they can match your submission to your usage, and include a sentence or two about a problem you faced when using Otari and how it could improve. AgentDock uses Otari as its default BYOK router, so this is required.

## Screenshots

| File | Shows |
|---|---|
| `01-hero.png` | Hero, exposed web actions, directory entry |
| `02-directory.png` | 18 directory cards with categories/capabilities |
| `03-auditor-risky.png` | Risky draft audit: 28/100 FAIL with named failures |
| `04-auditor-valid.png` | Valid example audit: 100/100 PASS |
| `05-generator.png` | Pedal Loop Bikes starter manifest + `_headers` + build command |
| `06-assistant.png` | Ask AgentDock panel with BYOK settings and confirmation note |

## Verification evidence
See `docs/VERIFICATION.md`. Summary: build check 0 errors/0 warnings and all generated files up to date; `node --test` 7/7; live `check_site.mjs --scripted-only` PASS (0 FAIL/0 WARN, exit 0), including P4 confirmation dialog and P6 key isolation; live `check_partner.mjs` OK (exit 0). P2 real-model check is the only optional item not covered and requires the owner’s own key.

## Pre-submission checks
- [ ] Live URL loads over HTTPS and shows the directory/auditor/generator/assistant.
- [ ] `https://agentdock-two.vercel.app/agent-manifest.json` returns valid JSON.
- [ ] `https://agentdock-two.vercel.app/agentdock` is callable by another origin (already verified).
- [ ] GitHub repo is public, has Apache-2.0 LICENSE at the root, and the README links the live site.
- [ ] No API keys or `.env` files are committed (`git status` / repo search).
- [ ] Demo video is < 2:00, public on YouTube, has the entrant’s own voice, shows the browser, and includes the live manifest/well-known files.
- [ ] Screenshots are current and visible (not blank/loading).
- [ ] Otari email and problem text are filled in.
- [ ] Submission form accepts the live URL, GitHub URL, video URL, and screenshots.
- [ ] Submission confirmation is saved; outcome and ₹0 spend recorded in Axiom OS.

## Manual steps (require your account/approval)
1. Register/log in to the Devpost event.
2. Fill the form with the values above; attach the six screenshots and the YouTube link.
3. Add the Otari email and the problem you faced.
4. Submit and verify the confirmation page/email.
5. Optional: open the upstream directory-listing PR only after your explicit approval (see `docs/PR_DRAFT.md`).

## Optional upstream directory PR (not opened)
Draft: `docs/PR_DRAFT.md`. It adds one row to `cognizant-ai-labs/agentic-web`’s `docs/agentic_websites.md`. Do not open it without explicit approval for external comms.