# AgentDock — Demo Footage (silent screen recording)

`agentdock-demo-footage.mp4` is a **52.96-second silent screen recording** of the live AgentDock site, captured 2026-12-27 at 1440x1000.

## What it shows

- Hero/directory load.
- Live Manifest Auditor: a valid example at 100/100 PASS and a risky draft at 28/100 FAIL with the named failures.
- Starter Manifest Generator (Pedal Loop Bikes / `pedal_loop_bikes` / `pedal_loop_assistant` / `get_bikes, reserve_bike`).
- Ask AgentDock panel with the “connect an AI provider” / BYOK settings.
- `agent-manifest.json` and `.well-known/nsdeploy.json` served live over HTTPS.

Rough cue sheet (extract frames with `ffmpeg -i agentdock-demo-footage.mp4 -vf fps=1/5 frame_%02d.png`):

| Time | What you see |
|---|---|
| 0:00–0:05 | Hero, exposed web actions, directory |
| 0:05–0:20 | Live Manifest Auditor: valid 100/100 PASS, then risky 28/100 FAIL |
| 0:20–0:35 | Starter Manifest Generator and generated output/_headers |
| 0:35–0:45 | Ask AgentDock / AI provider BYOK settings |
| 0:45–0:53 | Live `agent-manifest.json` and `.well-known/nsdeploy.json` |

## This is not the final Devpost video

The event requires the video to include **the entrant explaining the project**, and the rules say the explanation must not be AI-generated. This file has no voice. Use it as screen footage and:

1. Record your own voiceover while watching it (or re-record the flow live with your voice), or
2. Record a fresh take live with the script in `../DEMO_SCRIPT.md`.

Do not upload this silent file as the submission video. If you use it as the base, mux your own voice track and verify the final is under 2:00 and public on YouTube.

## Re-recording

The page is static apart from the assistant's BYOK state. A clean re-record can use the same flow:

1. Open `https://agentdock-two.vercel.app/`.
2. Scroll to Live Manifest Auditor; load risky, run, show 28/100 FAIL; load valid, run, show 100/100 PASS.
3. Scroll to Starter Manifest Generator; use Pedal Loop Bikes / `pedal_loop_bikes` / `pedal_loop_assistant` / `get_bikes, reserve_bike`; generate.
4. Scroll to Ask AgentDock; show the BYOK provider settings.
5. Open `/agent-manifest.json` and `/.well-known/nsdeploy.json`.

The recording was made with Playwright/Chromium and converted with FFmpeg; no audio track is present.