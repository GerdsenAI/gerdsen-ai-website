# Security Policy

## Supported Versions

The production site at https://gerdsen.ai is the supported version. Local development uses the static files in this repository.

## Reporting a Vulnerability

Report security issues privately to security@gerdsen.ai or through the contact form. Do not submit secrets, personal data, or vulnerability details in public issues. A machine-readable contact pointer is published at `/.well-known/security.txt`.

## Content Security Policy

The site uses a strict CSP delivered via meta tag for the static GitHub Pages deployment. The policy is:

```
default-src 'self'; script-src 'self' 'sha256-WZRJfWvsnNCPcxzZwvyhovnZGqhZaC+8gPGPRbx6wTk='; script-src-attr 'none'; style-src 'self'; font-src 'self'; img-src 'self' data:; media-src 'self'; object-src 'none'; frame-src 'none'; connect-src 'self' https://formspree.io; base-uri 'none'; form-action 'self' https://formspree.io; upgrade-insecure-requests; frame-ancestors 'none'
```

The `frame-ancestors 'none'` directive is response-header-only; browsers ignore it in a meta policy. The production deployment should set the full policy (including framing protection) as an HTTP response header via Cloudflare (or equivalent) in addition to the meta tag.

Other recommended response headers for the live site (not set by meta):

- Strict-Transport-Security: deploy with a short initial max-age after confirmed HTTPS, then increase only after validation. Do not enable includeSubDomains or preload until the domain owner verifies HTTPS across all covered hosts.
- X-Content-Type-Options: nosniff
- Referrer-Policy: no-referrer
- Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
- Cross-Origin-Opener-Policy: same-origin
- Cross-Origin-Resource-Policy: same-origin

### Observed on 2026-12-29

https://gerdsen.ai returned HTTP 200 through Cloudflare and GitHub Pages. Last-Modified was Mon, 28 Dec 2026 15:34:06 GMT. The HTML meta CSP (including `script-src-attr 'none'`) and `<meta name="referrer" content="no-referrer">` ship with the page. These response headers were still absent: Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, Cross-Origin-Opener-Policy, and Cross-Origin-Resource-Policy. `access-control-allow-origin: *` is present (GitHub Pages default). Until Cloudflare transform rules or a Worker replace the origin headers, the document can still be framed and the meta policy is the only CSP. `frame-ancestors` still has to be a response header.

`/serve-local.sh`, `/vercel.json`, and `/templates/editorial.html` are not publicly reachable (HTTP 404). `robots.txt` disallows are not an access control. `/.well-known/security.txt` is reachable and lists `mailto:security@gerdsen.ai` ahead of the public contact form.

Courier Prime and IBM Plex Mono are self-hosted latin subsets under `assets/fonts/`. Stylesheet `url()` values are same-origin only. The green hero mark is decorative and is not a live health signal. Looping video pauses when the tab is hidden or the visitor prefers reduced motion. The page does not call the Screen Wake Lock API. `npm run dev` and `npm start` bind http-server to `127.0.0.1`; `serve-local.sh` already did.

Portal connection: https://portal.gerdsen.ai returned HTTP 401 with `WWW-Authenticate: Bearer` and a Cloudflare Access error (`invalid_token`, missing access token). `/.well-known/cloudflare-access-protected-resource/` returned HTTP 200 and reports `"protected": true` for team domain `gerdsenai.cloudflareaccess.com`. That is a healthy locked edge, not an outage. The `GerdsenAI-ShepherdMCP-Cloudflare-Portal` repository is still empty and is not the live portal. https://status.gerdsen.ai and https://keepawake.gerdsen.ai do not resolve. `GerdsenAI_KeepAwake` contains only `LICENSE`.

Grumman: https://grumman.ai returned HTTP 200 with HSTS (`max-age=63072000; includeSubDomains; preload`), a strict CSP including `frame-ancestors 'none'` and `require-trusted-types-for 'script'`, COOP `same-origin`, CORP `same-origin`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and a locked-down Permissions-Policy. `www.grumman.ai` and `grummanai.com` do not resolve. `GerdsenAI/GrummanAI-Agent` is a private README stub; Dependabot alerts are disabled there. `GerdsenAI/GrummanAI-Isaac-SHim` had two open Dependabot alerts and no open pull requests: critical `vite` 8.3.4 (`CVE-2026-140097` / `GHSA-p4f5-76q4-ffq7`, network-exposed dev server; patched in 8.3.7) and high dev-only `parse5` 7.3.0 (`CVE-2026-133245` / `GHSA-wp8c-jm64-5g84`; patched in 8.1.1). The decision-lab Vite config does not set `server.host`.

Related product hosts named in the page keywords, checked the same day: shepherdmcp.ai HTTP 200 with HSTS, `X-Frame-Options: SAMEORIGIN`, nosniff, and Permissions-Policy, but no CSP; `/health`, `/api/health`, and `/status` are 404. socratic.one HTTP 200 with HSTS, `X-Frame-Options: DENY`, and a CSP that still allows `'unsafe-inline'` and `'unsafe-eval'`; the same health paths are 404. www.socraticcode.dev HTTP 200 with HSTS and no CSP or framing header in the response; `/health` is 404. www.choraquest.com HTTP 200 with HSTS, nosniff, `X-Frame-Options: SAMEORIGIN`, and a CSP that allows `'unsafe-inline'`, `'unsafe-eval'`, the Tailwind CDN, Google Tag Manager, and Microsoft Clarity, plus `img-src https:`. `chroraquest.com` does not resolve.

Dependabot alerts are disabled on this repository. Code scanning has no analysis. Secret scanning returned no open alerts. The legacy `GerdsenAI/gerdsen-ai` repository still has open, merge-conflicted Dependabot pull request #12 (`qs` 6.14.0 to 6.14.1). Its open-alert list was empty. This site already pins `qs@6.17.2` and `follow-redirects@1.16.3` for local preview only.

## Dependency Alerts

`package-lock.json` is used only for local preview (`npm run dev` via http-server). `qs` and `follow-redirects` are transitive preview dependencies of `http-server`, pinned via `overrides` in `package.json` (`qs@6.17.2`, `follow-redirects@1.16.3`). These packages are not used by the static website in a browser. Dependabot alerts are disabled on this public repository. `@fortawesome/fontawesome-free` was removed from `package.json`; it was locked and never referenced by the page.

## Local Checks

Run `python3 -m unittest discover -s tests -v` to verify the CSP meta, bootstrap hash, stylesheet-based reveal, and this documented policy stay in sync.
