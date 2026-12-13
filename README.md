# Ark Industrial Solutions website

Live at https://arkindustrialsolutions.com/. Hosted on GitHub Pages; the domain's DNS is on Cloudflare.

## What's here
| File | What it is |
|---|---|
| `index.html` | The whole site (one page) |
| `site-config.js` | Where the quote form sends requests |
| `img/` | Photos and brand logos |
| `fonts/` | The two website fonts (Geist and the wide ARK lettering) |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest` | Browser-tab and home-screen icons |
| `og-image.jpg` | The picture shown when the link is shared on Facebook, Viber, WhatsApp |
| `sitemap.xml`, `robots.txt`, `llms.txt` | For Google, Bing and AI search tools |
| `CNAME` | Tells GitHub Pages to answer on arkindustrialsolutions.com |
| `404.html` | Shown for links that don't exist |

## Updating the site
Edit the file on GitHub (pencil icon) and commit; the live site updates in a minute or two.

## Quote form
Requests go to the inbox in `site-config.js` through FormSubmit. The very first request sends a one-time
"Activate Form" email to that inbox; click it once. Until then, visitors see a note asking them to call or email.

## Security notes

- The page's script lives in `app.js` (no inline scripts), so the Content-Security-Policy in the `<head>` of `index.html` can block any injected script. If you ever add a third-party script, font or form service, add its address to that policy or it will be blocked.
- The quote form has a hidden honeypot field (`_honey`), length limits, and a 30-second resend guard to cut spam.
- `.well-known/security.txt` tells people where to report a security problem. Update its `Expires` date before the end of 2027.
