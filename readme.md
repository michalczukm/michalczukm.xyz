# [Michał Michalczuk](https://michalczukm.xyz/)

Astro builds this static site for Cloudflare Pages. The layout is based on [Cactus](https://github.com/chrismwilliams/astro-theme-cactus).

## Development

Use Node 24 from `.nvmrc` and the pnpm version pinned in `package.json`.

```sh
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:4321/ and stop the server with `pnpm exec astro dev stop`.
Run `pnpm build` to generate `dist/`, then `pnpm preview` to serve it locally.
Stop the preview with `pnpm exec astro preview stop`.

## Checks and deployment

Run `pnpm check`, `pnpm lint` and `pnpm test` before pushing. The tests need Docker.
The workflow in [deploy.yml](.github/workflows/deploy.yml) runs the same checks on pull requests and pushes to `main`. Cloudflare deploys the tested files to production on `main`. Pull requests from this repository get previews. Fork and Dependabot pull requests run checks only.

## Visual regression tests

`pnpm test:visual` builds the site and checks all five pages in Chromium at desktop and mobile sizes, in light and dark mode. Docker pulls the matching Linux Playwright image on first use. The browser runs offline against `dist/` with fixed YouTube thumbnail placeholders. Screenshots use a fixed copyright year and omit the time-sensitive schedule. Separate tests check expiry at midnight in Warsaw.

Review failures in `test-results/visual/` or download the `visual-diffs` artifact from GitHub Actions.
For intentional changes, run `pnpm test:visual --update-snapshots`, review the changed lossless WebP images in `tests/visual.spec.ts-snapshots/`, and commit them with the change.
