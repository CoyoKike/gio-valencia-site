# Gio for Boston website: setup and how-to

## Where it lives
- **Live site:** https://www.gioforboston.com (also https://gioforboston.com)
- **Hosting:** Cloudflare Pages, project `gioforboston` (gioforboston.pages.dev), in Gio's Cloudflare account.
- **DNS:** Cloudflare. `gioforboston.com` and `www` are proxied CNAMEs to `gioforboston.pages.dev`. Do not touch the Google Workspace records (MX, SPF, DKIM, site verification).
- **Code:** this repo, branch `main`.
- **Preview copy:** https://gio-valencia-site.onrender.com (auto-deploys on every push to `main`).

## Updating the live site
The Cloudflare project is **Direct Upload**, so a git push does NOT update gioforboston.com.
1. Commit and push to `main`.
2. Export a clean copy: `git archive HEAD -o gioforboston.zip`, unzip it to a folder named `gioforboston`, delete `.gitignore`.
3. Cloudflare dashboard > Workers & Pages > gioforboston > Create deployment.
4. Drag the `gioforboston` folder into the box and click **Save and deploy**. (The site is about 50 MB, so use the drag-and-drop, not a file picker.)
5. Bump the `?v=` numbers on changed CSS/JS files in `index.html` so browsers load the new files.

## Link previews (Facebook, Messages, LinkedIn)
- Share image: `img/share.jpg` (1200x630).
- `index.html` has Open Graph and Twitter tags. `og:url`, `og:image`, `twitter:image` and the canonical link all use **https://www.gioforboston.com/**.
- Share the **www** link.
- If a preview is blank or outdated: open the Facebook Sharing Debugger (https://developers.facebook.com/tools/debug/), enter the URL, click **Scrape Again**, check that the photo shows. Then remove the card in the post and paste the link again.
- What happened on 12/15/2026: right after the domain went live, Facebook got a 403 on the bare domain and saved a blank preview. Pointing the tags at www and re-scraping www fixed it.

## Forms
- All 4 forms post to a Google Apps Script web app (URL in `SHEET` in `js/site.js`).
- Responses go to the Google Sheet "Gio for Boston - Website Sign-ups".
- Test entries use "Test" / test@example.com and are deleted after checking.

## Accessibility widget
- `css/a11y.css` + `js/a11y.js`, self-contained, button fixed bottom-right on every page.
- Settings are saved in the visitor's browser (localStorage key `gioA11y`).

## Before launch, still open
- `index.html` has `<meta name="robots" content="noindex, nofollow">`. Remove it so Google can list the site.
- Donate pop-up frequency: set `ONCE_PER_VISIT=true` in `js/site.js` if it should show once per visit.
