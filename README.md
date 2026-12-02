# Fieldwork

A practice studio for Claude. Independent portfolio concept by Sean Gillespie.

Fieldwork guides a seller or CSM from a customer's Claude Smart Report to a discovery question, a tailored enablement plan and a way to show the work got better. It runs one complete journey on one synthetic account, Meridian Works.

Smart reports are a real Claude Enterprise feature. The report in this demo is invented, and it follows the sections and units in the public help article so it is clear which feature the guide is about.

It answers a sales enablement role that asks for learning personalized to each seller's role, tenure and live deals, delivered in the flow of work and measured by what it changes. `ROLE_FIT.md` maps that posting to the product and names the gaps.

This is a working product prototype with simulated coaching. It is not an Anthropic product, it uses no customer data and it makes no model call at runtime. `EVIDENCE.md` says exactly what is synthetic, what is scripted and what has not been tested.

![Fieldwork overview with the Mount San Jacinto tramway cover and five steps in the practice journey](docs/screenshots/field-overview.webp)

## Open the prototype

For the hosted demo, open the [Field overview](https://nativebees.github.io/Fieldwork-LMS/) or jump directly to the [worked example](https://nativebees.github.io/Fieldwork-LMS/?example=worked#/review).

To preview in Cursor, open the project folder and run `npm ci` followed by `npm run build`. Choose **Tasks: Run Task → Fieldwork: start preview** to serve `dist/` with Python 3. Choose **Simple Browser: Show** and enter `http://127.0.0.1:4173`.

## Two routes through Meridian Works

**View worked example** opens a prefilled rehearsal, revised plan and sample learner attempt in the impact review. Inspect the original recommendation and what Dana said, then open Plan studio to see what changed. Return to the workspace to continue your own saved practice. Refreshing the example restores the supplied scenario.

**Open the Smart Report** starts an empty practice session. The five steps follow one adoption review.

| Step     | What to try                                                                                                                |
| -------- | -------------------------------------------------------------------------------------------------------------------------- |
| Signal   | Open Campaign briefs. Read what the usage figures support, switch seller profile and record a first call.                  |
| Rehearse | Ask Dana to walk through the last brief. Listen for the approval problem that changes the initial recommendation.          |
| Build    | Preview the suggested revisions or edit the plan yourself. Check the claim-verification lesson and who approves the brief. |
| Preview  | Try the claim check as the customer. Choose a source and inspect the feedback for each criterion.                          |
| Prove    | Compare the initial and revised plan. Inspect the proposed 14- and 28-day checks and export a customer brief.              |

Pip answers questions from a reviewed, scripted set throughout the journey.

![The account report and its workstream comparison](docs/screenshots/smart-report.webp)

![The worked example comparing the proposed intervention with the sponsor’s constraint](docs/screenshots/impact-review.webp)

## Run it locally

Node 22.12 or newer is required.

```bash
npm ci
```

```bash
npm run dev
```

The dev server runs at `http://localhost:5173`. No environment variables, credentials or network access are needed.

## Build and preview

```bash
npm run build
```

```bash
npm run preview
```

The production build is written to `dist/` and the preview server runs at `http://localhost:4173`.

## Tests

```bash
npm test
```

runs the unit tests (Vitest) for the recommendation rules, the Smart Report figures, denominator handling, scoring, state transitions, exports, the guide dock's answers, the visit-counting switch and colour contrast.

```bash
npm run test:e2e
```

builds the app and runs the browser tests (Playwright, Chromium) for the golden path, the welcome page, the guide dock, the phone layout and an axe-core accessibility check. On a fresh machine, install the browser once first:

```bash
npx playwright install chromium
```

`npm run check` runs the typecheck, the unit tests and the build together.

## Hosting

The build is a static site with hash-based navigation, so it needs no server and no rewrite rules.

### GitHub Pages

`.github/workflows/deploy-pages.yml` runs `npm ci` and `npm run check` on Node 22. A push or merge to `main` builds and deploys `dist/`. The workflow also supports manual dispatch. The repository setting is **Settings → Pages → Build and deployment → Source → GitHub Actions**. The expected project address is `https://nativebees.github.io/Fieldwork-LMS/`.

After building the production site and installing Chromium, run the Pages check locally. It starts a temporary preview under the real project path and checks bundled assets, a worked example, saved practice, and deep-link refresh.

```bash
npm run verify:pages
```

After deployment the same check accepts the public address.

```bash
npm run verify:pages -- https://nativebees.github.io/Fieldwork-LMS/
```

The page includes `noindex` for direct-link hiring review. Anyone with the URL can open a public GitHub Pages site. Search discoverability can be changed in `index.html`.

### Any other static host

For Cloudflare Pages or an equivalent:

| Setting               | Value           |
| --------------------- | --------------- |
| Build command         | `npm run build` |
| Output directory      | `dist`          |
| Node version          | 22              |
| Environment variables | None required   |

`public/_headers` sets a content security policy and cache headers in the format Cloudflare Pages reads. Other hosts, including GitHub Pages, ignore it, and the app works without it. The build uses relative asset paths, so it also runs from a subpath.

Next steps are listed at the end of `EVIDENCE.md`.

## Counting visits

Visit counting is built in and off by default. It uses GoatCounter, which is free for personal use, sets no cookies and needs no consent banner. To turn it on:

1. Create a site at goatcounter.com and note its code, which is the first part of `yourcode.goatcounter.com`.
2. In the GitHub repository, open Settings, then Secrets and variables, then Actions, then the Variables tab. Add a repository variable named `GOATCOUNTER_CODE` with that code.
3. Push to `main` or re-run the deploy workflow.

The site then sends one count per step opened, with the step name only. It stays off on localhost and for visitors who send Do Not Track or Global Privacy Control. The "How this works" drawer tells each visitor whether counting is on.

## Live answers in the guide dock

The dock answers from a scripted set in this build. `src/providers/ask.ts` also holds a live provider that turns on when `VITE_ASK_ENDPOINT` is set to an `https` server route. That route does not exist yet. It has to hold the API key and a spend limit on a server, because anything in a static site is public. `docs/LIVE_COACHING.md` describes it.

## Demo switches

Append `?simulate=analytics-unavailable` to the URL to see how the app behaves when the analytics snapshot cannot be loaded. It is a reviewer aid and is not linked from the interface.

Reset workspace is in the sidebar on desktop and the workspace menu on phones. It clears everything stored in the browser, or the program only.

## Project layout

```
src/
  types.ts          App-owned schemas. Not Anthropic API shapes.
  fixtures/         Synthetic account, members, Smart Report, lessons, assessments, script, guide answers, knowledge pack.
  rules/            Pure functions: analytics, recommendations, scoring, program edits, tailoring, exports.
  state/            One reducer, versioned local persistence, derived account data.
  providers/        Analytics, coaching and guide-dock boundaries. One working provider each.
  components/       Views and UI. No business rules live here.
  styles/           Design tokens and base styles.
tests/e2e/          Browser tests.
docs/               Integration boundaries that are documented but not built.
```

## Further reading

- `ROLE_FIT.md` maps the role posting to the product, with the gaps.
- `DESIGN.md` covers tokens, layout and interaction decisions.
- `EVIDENCE.md` separates synthetic data, scenario coaching, optional live behaviour and untested outcomes.
- `DECISIONS.md` is the log of decisions actually made during the build.
- `WALKTHROUGH.md` is a 90-second demonstration script.
- `AUTHORSHIP.md` records who did what.
- `docs/ANALYTICS_INTEGRATION.md` and `docs/LIVE_COACHING.md` describe the two proposed integrations.
