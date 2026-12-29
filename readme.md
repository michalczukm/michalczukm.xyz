# My personal site

You can find it on [michalczukm.xyz](https://michalczukm.xyz/)

- Hosted on GitHub pages
- Build with [Astro](https://astro.build/), based on [cactus](https://github.com/chrismwilliams/astro-theme-cactus) theme

## Visual regression tests

With Docker running, run `pnpm install --frozen-lockfile` and `pnpm test:visual`.
This builds the site and compares all five pages in Chromium at desktop and mobile sizes, in light and dark mode.
Docker pulls the matching Linux Playwright image on first use. The browser runs offline against `dist/`, with fixed YouTube thumbnail placeholders and a fixed copyright year.

Review failures in `test-results/visual/` or download the `visual-diffs` artifact from GitHub Actions.
For intentional changes, run `pnpm test:visual --update-snapshots`, review the changed lossless WebP images in `tests/visual.spec.ts-snapshots/`, and commit them with the change.
