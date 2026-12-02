# Authorship

A factual note on who did what. Update it as the facts change.

## Product direction: Sean Gillespie

Sean wrote the product brief (v0.1) and the build prompt (v0.1) that this repository implements. Those documents set:

- the thesis and audience, with the seller as primary learner and the program builder as the main authoring surface
- the single account journey and its signature moment, "the customer changes the brief"
- the synthetic scenario: Meridian Works, the seat and activity figures, the Marketing membership ranges, the Finance counterexample and the two seller profiles
- the assessment rules: five seller criteria, typed learner assessments, custom content that needs review, attempts kept by version
- the honesty boundaries: synthetic labels, scenario coaching, no fabricated outcomes, export as a local download
- the art direction: tokens, type roles, layout proportions, motion limits and the Pip character brief

## Implementation: assisted by Claude Code

The application, tests and documentation in this repository were written by Claude Code in one session on 2026-11-25, working from the brief and prompt. That includes:

- the architecture: fixtures, pure rules, one reducer, providers and components
- the choices recorded in `DECISIONS.md`
- all scenario copy that the brief did not supply: lesson text, exercise drafts and feedback, the sponsor's lines other than the constraint statement, coaching notes and Pip's messages
- the visual implementation, including the Pip drawing and the chart palette

Sean has not yet reviewed or edited that copy. Anything he rewrites should be noted here.

Version 0.2 was built by Claude Code on 2026-11-30 from Sean's review of the hosted build. Sean set the direction: a clean welcome banner, Smart Reports as the grounding feature, progressive pages, a better mascot, subtle motion, a standing prompt box and visit analytics, with four reference sites for the visual feel. Claude Code wrote the welcome page, the synthetic Smart Report and its copy, the guide dock and its fifteen answers, and the redrawn Pip, using the frontend-design plugin's guidance. Two requests were not carried out as asked, and `DECISIONS.md` rows 33 and 34 say why: the Claude logo was not used, and the prompt box does not call Claude yet.

## Local application revision

On 2026-12-01 Sean requested a UI and UX revision for self-guided hiring review. Codex redesigned the workspace and practice views, generated the mountain illustration, added a separate worked example, and packaged the source, local preview and screenshots. The original scenario and product direction remain Sean’s work.

Sean chose the Palm Springs setting for the animated cover. Codex generated a new field-guide engraving inspired by Mount San Jacinto and the Coachella Valley and drew the animated tramway and wind turbines as vector artwork. The desert illustration is bundled in `public/images/san-jacinto.webp`.

## Palette and label revision

On 2026-12-02 Sean said the hiring-review revision read as the output of a different tool, and asked for the interface to sit naturally in Anthropic's visual language. Claude Code restored the colour tokens from the original brief, mapped the revision's hardcoded greens onto those tokens by role, recoloured the mark, moved the labels to sentence case and returned the charts to the terracotta and blue pair. `DECISIONS.md` rows 39 to 44 give the reasons.

Nothing else from the Codex revision was changed. Its layout, the engraving, the animated cover and the worked example are as Codex made them.

## Testing

The original v0.2 automated tests ran on 2026-11-30. The local revision passed 119 unit tests and 12 browser tests, including an axe-core accessibility check and an isolation check for the worked example. The palette and label revision passed 119 unit tests and 14 browser tests on 2026-12-02. The current results are in `EVIDENCE.md`.

No person has tested the application. No screen reader, Safari, Firefox or physical touch device was used.

## Publication

On 2026-11-25 Sean approved hosting the build on GitHub Pages so he could review it live. On the same day he supplied the text of the role posting and asked for the product to be checked against it. The changes that followed are listed in `ROLE_FIT.md` and in decisions 26 to 29 of `DECISIONS.md`.

## Reviewer feedback

None recorded.

The brief calls for two relevant reviewers to attempt the same task, and for one meaningful revision based on what they actually do. When that happens, record it here.

| Date | Reviewer role | Task attempted | What was observed | Change made |
| ---- | ------------- | -------------- | ----------------- | ----------- |
|      |               |                |                   |             |

## Claims this repository supports

- Sean directed a working prototype built with Claude Code. One interface revision and the cover illustration were made with Codex, as recorded above.
- The prototype runs one complete journey on synthetic data with scripted coaching.

## Claims it does not support

- That Sean shipped this product in a previous role.
- That it uses Claude for adaptive coaching at runtime.
- That it has been tested with users or improved any business result.
