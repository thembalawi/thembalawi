# thembalawi

The GitHub profile readme of `github.com/thembalawi`. `readme.md` is generated: never edit or format it by hand. `biome.json` excludes it. Why: a reformatted readme differs from the generator's output, so the weekly run would commit every time.

## How it works

- `bun run readme` (`src/readme.ts`) reads `https://mbalawi.com/projects.md` and each listed project's markdown twin (`<page>.md`), keeps only projects whose `Status` is `Live`, and writes `readme.md`. Why: the site's catalog is the one source; the profile follows it without edits here.
- Stats come from `https://mbalawi.com/stats.json` when it answers JSON version 1, else from each page's facts rows. The detail beside each name shows a project's stats rows (`Users`, `Rating`, `Stars`, `Downloads a week`, `Deliveries`, `Calls`, `Servers`) when its facts carry them, else its GitHub language, stars and latest release when it links a GitHub repo, else `Live`. The stats rows come from mbalawi.com's project stats (`../../tome/plans/project-stats.md`); `parseStats` in `src/catalog.ts` must match their format.
- Each product icon is copied into `assets/icons/` and linked from there; an icon no longer listed is deleted. Why: GitHub draws a grey box behind images it proxies from other sites, not behind the repo's own.
- Products are a list under one heading per section, never a table. Why: github.com draws a table only as wide as its text, so it never matches the header's width; a `width` on a cell is ignored there even though the markdown API keeps it.
- `.github/workflows/readme.yml` runs it every Monday, on a manual run and on a push to `src/`, and commits only when `readme.md` or `assets/icons/` changed. A failed fetch fails the run and writes nothing.
- GitHub disables a scheduled workflow after 60 days without repository activity; a manual run turns it back on.
- `bun run header` draws `assets/header-light.svg` and `assets/header-dark.svg` from `../../tome/brand/vector/` and mbalawi.com's Schibsted Grotesk file. Run it locally after a brand master changes; the workflow never runs it.
- `bun run preview` writes `preview.html` (ignored) through GitHub's markdown renderer. It does not match github.com's styles: check a layout change on the live profile page in a browser after the push.

## Rules

- Public copy follows `../../tome/brand/words.md`: the owner speaks as "I", never the full name.
- Never push without the owner's yes (`../../CLAUDE.md`).

## Verify

`bun run verify` runs typecheck, Biome and the tests.
