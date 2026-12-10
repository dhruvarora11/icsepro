# ICSE Study Hub: Vercel setup (no ads)

Upload the CONTENTS of this folder so `index.html` and the `api` folder are at the top level of your GitHub repo / Vercel project (not inside a sub-folder).

## 1. Before you upload (privacy)
- Use a separate GitHub account with an email you don't mind being public.
- The site address (icsepro.vercel.app) is already filled in. No contact email is shown anywhere. If you add one later, put it in the footers and in `CONTACT_EMAIL` in index.html. If you move to a custom domain, update robots.txt and sitemap.xml.
- Never put an API key in any file.

## 2. Deploy
GitHub repo -> Vercel -> Add New -> Project -> import it. Framework preset: Other. Root directory: the repo root. Deploy.

## 3. Turn on the AI for everyone
Vercel > Project > Settings > Environment Variables (tick Production), then Deployments > Redeploy:
- `GEMINI_API_KEY` (required): free key from aistudio.google.com
- `ANTHROPIC_API_KEY` (optional backup)
- `DAILY_LIMIT` (optional, default 20 per visitor per day)
- `GLOBAL_DAILY_LIMIT` (optional, default 3000 per day for the whole site)
Test: open the site, Practice, Generate.

## 4. Ads and money
Ads are OFF in this pack. Vercel's free Hobby plan is for non-commercial use, so don't add ads, affiliate links or sponsors here. To earn, use the Netlify pack instead.

## 5. Font
The site uses Anton (open licence) for headings. American Captain is free for non-commercial use, which fits an ad-free site. To use it: put `AmericanCaptain.woff2` in `fonts/` and uncomment the `url(fonts/AmericanCaptain.woff2)` line next to `@font-face{font-family:"American Captain"` in index.html. Check the licence before you do.

## 6. Own-key guide
Signed-in users see a key button with a step-by-step guide to add their own Gemini key. It stays in that browser only. The security headers in `vercel.json` already allow the calls this needs.
