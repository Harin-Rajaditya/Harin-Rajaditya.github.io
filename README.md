# Harin Rajaditya — Editorial Portfolio V4

Self-contained static editorial portfolio built with plain HTML, CSS, and JavaScript—no React, no frontend framework, and no build step.

## Overview & Design System

- **Architecture:** Static single-page editorial layout (`index.html`, `styles.css`, `script.js`) served directly as-is.
- **Typography:**
  - **Newsreader** — headings, display titles, and editorial standfirst/reading copy
  - **DM Sans** — body copy and UI controls
  - **IBM Plex Mono** — technical labels, section eyebrows, and code/stack metadata
  - **Caveat** — portrait popover greeting (`Hi! Aditya here.`)
- **Portrait:** Genuine profile photograph at `assets/profile-photo.png`, rendered inside the hero identity trigger.

## Project Structure

```text
PORTFOLIO-V4/
├── index.html
├── styles.css
├── script.js
├── favicon.svg
├── README.md
└── assets/
    ├── profile-photo.png
    └── project-previews/
        ├── careerpilot-preview.png
        ├── clinixsafe-preview.png
        ├── echofence-preview.png
        ├── edumentor-preview.png
        ├── lifeos-preview.png
        └── sentinel-preview.png
```

## Featured Case Studies

Each featured case study pairs a simplified sticky left project brief with a full-page, normal-flow 9-part engineering narrative (problem, build summary, system architecture diagram, engineering decision, guardrail, contribution, validation, limitations, and demo/source links):

1. **CareerPilot** — Individual flagship project. Browser-based career preparation and placement-readiness workspace (`Next.js`, `React`, `TypeScript`, `LocalStorage`).
   - Live demo: `https://career-pilot-dev.vercel.app/`
   - Repository: `https://github.com/Harin-Rajaditya/CareerPilot`
2. **EduMentor AI** — Collaborative team project. Adaptive AI teacher with document ingestion, `pgvector` RAG retrieval, deterministic adaptation thresholds, and voice/visual delivery.
   - Live demo: `https://edumentor-ai-rouge.vercel.app/`
   - Repository: `https://github.com/Campus-Coders/edumentor-ai`
3. **ClinixSafe** — Collaborative medication-safety research prototype for Indian healthcare workflows with brand/generic normalization, deterministic interaction rules, evidence traces, and PDF reporting.
   - Live frontend: `https://clinix-safe.vercel.app/`
   - Repository: `https://github.com/Harin-Rajaditya/ClinixSafe`

## Project Archive

Three additional engineering systems in the archive section:

- **Sentinel** (`https://github.com/Harin-Rajaditya/Sentinel-Runtime-Safety`) — AI runtime safety supervisor turning OpenTelemetry and SigNoz telemetry into explainable runtime intelligence.
- **LifeOS** (`https://github.com/Harin-Rajaditya/LifeOS-persistent-memory`) — Persistent-memory agent for LLMs combining semantic recall, file/URL ingestion, and knowledge-graph exploration.
- **EchoFence** (`https://github.com/Campus-Coders/EchoFence`) — Race-safe conversational voice agent using generation ownership and a Generation Fence. Attributed to **Team project · Campus Coders**, with a live console link at `https://echo-fence.vercel.app/console`.

## Interaction Layer

Implemented in `script.js` and `styles.css`:

- **Project Peek:** Floating preview card (`#project-peek`) displaying `assets/project-previews/*.png` on hover or keyboard focus for featured live-demo buttons and archive project links.
- **Glossary Reveals:** Shared editorial popover (`#editorial-popover`) triggered by hover, focus, or click/tap for inline technical terms (`LocalStorage`, `RAG`, `pgvector`, `OpenTelemetry`, `Generation Fence`).
- **Footnote Popovers:** Contextual notes (`Note 1` – `Note 3`) using the shared editorial popover for readiness score scope, external API dependencies, and Rime TTS `RIME_API_KEY` configuration.
- **Avatar Hover Popover:** Interactive portrait trigger (`#identity-stage` / `#identity-popover`) revealing the `Caveat` greeting and LinkedIn/Instagram links on hover, focus, or tap, with viewport clamping and Escape dismissal.
- **Copy Button Morph:** Contact email button (`Copy email address`) copies `harinrajadity.dev@gmail.com` and morphs to `Copied ✓` before resetting, alongside an `aria-live="polite"` status message.
- **Link Micro-Interactions:** Underline-draw (`scaleX` reveal on `.text-link::after`) and arrow-nudge (`translateX(3px)` on `.text-link` and `.archive-console` arrows), plus mobile navigation toggle and `IntersectionObserver` active-section nav highlighting.

## Working Notes

The portfolio documents three core engineering principles in `#notes`:

1. **Explainable over impressive**
2. **A live demo over a claim**
3. **Fundamentals first**

## Running Locally

Serve `PORTFOLIO-V4` on port `4176` and open `http://localhost:4176/`:

```powershell
python -m http.server 4176 --directory "C:\Users\adamf\Downloads\PORTFOLIO\PORTFOLIO-V4"
```

Or with Node:

```powershell
npx --yes http-server "C:\Users\adamf\Downloads\PORTFOLIO\PORTFOLIO-V4" -p 4176 -c-1
```
