# thembalawi

The GitHub profile readme of `github.com/thembalawi`. `readme.md` is generated: never edit or format it by hand. `biome.json` excludes it. Why: a reformatted readme differs from the generator's output, so the weekly run would commit every time.

## How it works

- `bun run readme` (`src/readme.ts`) reads `https://mbalawi.com/projects.md` and each listed project's markdown twin (`<page>.md`), keeps only projects whose `Status` is `Live`, and writes `readme.md`. Why: the site's catalog is the one source; the profile follows it without edits here.
- Stats come from `https://mbalawi.com/stats.json` when it answers JSON version 1, else from each page's facts rows. The third column shows a project's stats rows (`Users`, `Rating`, `Stars`, `Downloads a week`, `Deliveries`, `Calls`, `Servers`) when its facts carry them, else its GitHub language, stars and latest release when it links a GitHub repo, else `Live`. The stats rows come from mbalawi.com's project stats (`../mbalawi.com/tome/ideas/project-stats.md`); `parseStats` in `src/catalog.ts` must match their format.
- `.github/workflows/readme.yml` runs it every Monday, on a manual run and on a push to `src/`, and commits only when `readme.md` changed. A failed fetch fails the run and writes nothing.
- GitHub disables a scheduled workflow after 60 days without repository activity; a manual run turns it back on.
- `bun run header` draws `assets/header-light.svg` and `assets/header-dark.svg` from `../brand/vector/` and mbalawi.com's Schibsted Grotesk file. Run it locally after a brand master changes; the workflow never runs it.
- `bun run preview` writes `preview.html` (ignored) through GitHub's markdown renderer, to check the page locally before a push.

## Rules

- Public copy follows the `mbalawi-voice` skill: the owner speaks as "I", never the full name.
- Never push without the owner's yes (`../CLAUDE.md`).

## Verify

`bun run verify` runs typecheck, Biome and the tests.
