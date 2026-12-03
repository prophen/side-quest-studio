# Side Quest Studio

A cozy pixel-art studio for small creative beginnings. Walk to the desk, put something on the page, and unlock a notebook that keeps your passages together. Use the workbench to keep a local project log. No streak penalties or word-count targets.

## Run locally

Use Git, Node.js 22.12+ (or a newer supported release), and npm. The local app needs no account, backend, API keys, or environment file. Installing dependencies and Chromium requires network access unless they are already cached.

In a terminal, obtain the public repository and enter its directory:

```sh
git clone https://github.com/prophen/side-quest-studio.git
cd side-quest-studio
npm ci
npm run dev
```

Open the localhost URL printed by Vite. The dev server stays running in that terminal; press **Ctrl+C** to stop it before continuing with verification. Run the remaining commands from the same repository directory. T3's project scripts include **Run studio**, **Verify app**, **Build**, and **Install dependencies**; T3 is optional.

Install the Chromium browser required by the tests, then run the full verification:

```sh
npx playwright install chromium  # first setup; rerun after Playwright upgrades
npm run check                   # formatting, unit tests, Chromium tests, build
```

On Linux CI, use `npx playwright install --with-deps chromium` to install browser system dependencies too; installing those system packages may require administrator access. The install command may reuse an existing browser cache.

Stop any dev or preview server you started before `npm run check` or `npm run test:e2e`, and leave **port 4173 available**. Playwright starts Vite on `127.0.0.1:4173` with `--strictPort`. Locally it can reuse a server already listening there, which could test the wrong checkout or an old preview build; in CI it does not reuse an existing server. If another project's server occupies the port, ask its owner to stop it or wait until the port is free.

For individual checks or a production-build preview:

```sh
npm test                        # storage and lighting unit tests
npm run test:e2e                 # full browser flows in Chromium
npm run build                   # static output in dist/
npm run preview                 # serve the production build locally
```

Open the URL printed by the preview server, then press **Ctrl+C** in its terminal when finished. Preview normally uses port 4173, so stop it before running browser tests again. `npm run check` already includes the production build; a separate build is useful when previewing after changes.

## Optional review, deployment, and monitoring access

The commands above run and verify the app locally. The account-dependent factory steps are separate:

- **GitHub and Qodo review:** cloning the public repository needs no GitHub account. Pushing branches, opening pull requests, and using repository checks require a GitHub account with appropriate repository or fork access. Qodo review requires configured Qodo authentication and review access, plus access to the connected repository. A local test pass does not establish a completed Qodo review.
- **Vercel deployment:** requires a Vercel account or team with permission to configure the project and its GitHub integration. Configure the Vite build (`npm run build`) and output directory (`dist`). Set `VITE_SITE_URL` to the deployed public origin when building share metadata. Deployment is optional for local use; a preview URL does not prove a production deployment.
- **Checkly monitoring:** requires a Checkly account or workspace with permission to create checks, a reachable deployed URL, and configured check/alert settings. A local clone does not provision monitoring or prove a check is active. Monitoring setup and credentials are manual prerequisites, not part of `npm run check`.

Keep service credentials out of source control. None of these services is required to save writing in this browser.

## Current features

- An independent character follows a short preset path to the writing desk. An eight-frame sprite walk cycle uses complete poses with bent knees and opposing arm swings, playing two relaxed strides during the journey. Reduced-motion mode skips movement.
- Write or paste a passage, with an optional title. Only non-whitespace content is required.
- The first successful save unlocks one notebook. Later passages go inside it; reopen and edit any passage.
- Search your notebook by title or full passage text. Search ignores capitalization, resets when the notebook opens, and leaves full-collection backups unchanged. Use Clear search to immediately return to the full notebook and focus the search field.
- Download the whole collection as readable Markdown. The editor also downloads unsaved drafts.
- The workbench opens its own “Log a bit of progress” quest. Save what you worked on, with an optional project name and next step, to unlock a logbook beside the computer. Reopen, edit, and download entries from the logbook. Each station keeps its own quest panel below the room, stacking on narrow screens. The content board is marked coming soon. Free movement, furniture placement, backend/accounts, cloud sync, AI features, and later milestone decorations are not implemented.
- The studio follows the device clock: daylight (8am–5pm), dusk (5–8pm and 6–8am), and lamplight at night. The same room art is dimmed with CSS filters and a lamp glow, with no extra images. A dark system color scheme keeps it at night. Add `?phase=day`, `?phase=dusk` or `?phase=night` to the URL to preview a phase. The writing page and notebook stay lamp-lit at every hour. Fonts (Spectral, Archivo Narrow) are self-hosted, so no font requests leave the browser.
- Native keyboard-accessible dialogs, visible focus, labeled controls, status/error announcements, responsive layout, and reduced-motion support.

## Your writing and storage

Passages (title, original text, creation/update timestamps, and revision) are stored in `localStorage` under `side-quest-studio.notebook.v1`. Having at least one passage unlocks the notebook across reloads. Data stays in this browser profile and origin; it does not sync across devices. Clearing browser data, private browsing cleanup, or changing origins can remove access. **Download regular Markdown backups.** The app has no import feature yet.

Unsaved edits are recovered from per-tab `sessionStorage` on reload when available. Closing a dirty editor asks before discarding; navigating away requests the browser's unsaved-changes warning. Browsers may suppress that warning, especially on mobile, and session storage is not a durable backup. Download a draft before leaving if storage is unavailable.

Saves use browser-wide Web Locks, reload the latest collection inside the lock, and check passage revisions. Independent tab saves merge; stale edits are blocked and can be saved as a new passage to preserve both versions. Web Locks require a compatible browser and a secure context (HTTPS or localhost). Without them, saving is disabled with an explanation and draft download remains available.

Unavailable/full storage leaves the editor's text intact. Corrupt or unsupported saved data is never overwritten; **Download stored data** exports the original JSON for recovery. This recovery file can include your private writing: keep it private. Rendering uses text nodes rather than interpreting user text as HTML. Markdown exports use indented literal blocks to preserve arbitrary markup as writing.

Log entries use the separate `side-quest-studio.logbook.v1` local-storage key and Web Lock; their per-tab cache uses `side-quest-studio.log-draft.v1`. They have the same storage limits, conflict checks, literal Markdown exports, draft downloads, and raw-data recovery as writing. Open your logbook remains available before unlocking so unreadable stored logs can always be downloaded. When both draft caches exist, the writing draft opens first; closing it opens the cached log draft. A recovered cache carries a warning until successfully saved.

## Sharing and icons

The favicon is a 16×16 pixel-art desk lamp (`public/favicon.svg`, also `assets/icon.svg`). `npm run images` renders `public/og-image.jpg` (1200×630 link preview) and `public/apple-touch-icon.png` from the favicon, room art and self-hosted fonts. Rerun it after changing any of those.

Open Graph tags need the public site address. Build with `VITE_SITE_URL=https://your.domain npm run build` (no trailing slash). Without it the tags use relative paths, which some link previews (Facebook, LinkedIn) ignore.

## Verification and review

The automated suite covers empty input, persistence/restoration, edits and timestamps, repeated saves, export, quota/access failures, corruption, draft reload recovery, simultaneous tabs and stale edits, literal HTML rendering, keyboard dialogs, mobile overflow, and reduced motion. GitHub Actions runs the same check command. Visual checks use local Playwright screenshots. Vercel provides PR preview deployments; a successful preview does not establish that the change is merged into main or deployed to production.

Qodo completed its review of PR #1 at `d4c071a`, identifying two recommended fixes: stale notebook entries after storage errors and potentially outdated draft recovery. The follow-up replaces stale entries with an error state and labels recovered drafts as cached copies that may lack recent edits. Three browser regression tests cover these cases. See [docs/REVIEW-LESSONS.md](docs/REVIEW-LESSONS.md). Review of the follow-up commit must be verified separately; local test success does not establish a clean Qodo review.

## Artwork

Generated room/character assets and approved concepts are preserved in `public/art/` and `docs/art/`; prompts are in [docs/art/PROMPTS.md](docs/art/PROMPTS.md). The standing character's alpha was inspected and its compositing checked in the rendered studio. The private reference photo is not included. See [docs/DAY-1-HANDOFF.md](docs/DAY-1-HANDOFF.md) for the original Day 1 scope; it is historical context, not the current feature list.
