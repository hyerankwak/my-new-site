# Wedding production deployment

Cloudflare Pages project: `my-new-site-pages`.

- Production Git branch: **wedding-guide**.
- Build command: `node scripts/stage-wedding-github.cjs`.
- Build output directory: `_site`.
- Public domain: `https://wedding-guide.co.kr`.

Pushes to this branch now build and deploy the complete Worker and static assets.
Do not deploy the repository's `main` branch to the wedding production domain.
That branch controls a separate publisher workflow and contains an obsolete
static homepage. It previously overwrote the working wedding deployment.

Before pushing, run `node scripts/check-fair-view.cjs` and
`node --test scripts/check-notes-20261230.mjs`. Preserve the original referral
links and keep future visit notes hidden until their KST publication time.

For a recovery upload of an already validated `_site`, use the existing
Wrangler CLI with `pages deploy _site --project-name my-new-site-pages
--branch wedding-guide`. Confirm the real custom domain after deployment.
