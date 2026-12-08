# தமிழ் வேந்தன் கலெக்‌ஷன்ஸ் · Tamil Vendhan Collections

Source for https://tamilvendhancollections.pages.dev — 89 active designs, mobile-friendly catalogue and WhatsApp enquiries.

## Everyday updates

1. Edit `src/catalogue.json` for products, prices, contact details and business policies.
2. Edit `src/index.html` for page text, `src/styles.css` for appearance, or `src/app.js` for interactions.
3. Put product photos in `src/assets/` and update their paths in the catalogue. Keep design IDs stable so shared links continue working.
4. Commit to `main` (or merge a reviewed pull request). GitHub Actions builds and tests the website, then deploys it to the existing Cloudflare address.
5. Check the Actions tab for success and open the live site.

Do not edit `dist/`; it is generated. Only publish owner-confirmed business details. See CATALOGUE-NOTES.md for outstanding content and photo requirements.

## One-time deployment setup

The existing Cloudflare project uses Direct Upload. GitHub Actions can deploy to this same project without replacing it.

1. Create a Cloudflare API token with **Account → Cloudflare Pages → Edit**, restricted to the account containing this project.
2. In GitHub repository **Settings → Secrets and variables → Actions**, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets. Never commit tokens or paste them in chat.
3. Confirm the existing Pages project's production branch is `main`. If different, change the workflow's `--branch=main` argument to that production branch; keep the GitHub triggers on `main`.
4. Open **Actions → Validate and deploy website → Run workflow**, select `main`, and run it.
5. Confirm the deployment is Production in Cloudflare and the live address reflects your update.

Pull requests only build/test; they never deploy. Updates to `main` and manual runs from `main` deploy only after tests pass. Deployment remains unconfigured until the secrets above are supplied.

Official guide: https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/

## Local checks

Use Node.js 24. Install the locked development dependencies for browser tests.

```sh
npm ci
npm run build
npm test
npx playwright install chromium
npm run test:browser
```

Tests cover product pages, metadata, routing, genuine 404s and WhatsApp message construction. They do not send messages.

The Pages worker substitutes the request origin in canonical/social URLs and sitemap entries. Product links use `/design/DB-04/`; old query links remain supported.

## Hosting scope

This workflow updates Cloudflare Pages only. The previous ChatGPT Site is a separate deployment and is not automatically changed by this repository.

Browser regression tests cover Share design at desktop and mobile widths, direct product links, reload and return to the collection. Every active product popup is checked for sharing/enquiry controls and absence of the removed navigation link. CI requires them to pass before deployment.
