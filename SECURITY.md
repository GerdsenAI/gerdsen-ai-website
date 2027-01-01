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

### Observed on 2026-12-30

https://gerdsen.ai returned HTTP 200 through Cloudflare and GitHub Pages. Last-Modified was Wed, 30 Dec 2026 08:28:33 GMT. The HTML meta CSP (including `script-src-attr 'none'`) and `<meta name="referrer" content="no-referrer">` ship with the page. These response headers were still absent: Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, Cross-Origin-Opener-Policy, and Cross-Origin-Resource-Policy. `access-control-allow-origin: *` is present (GitHub Pages default). Until Cloudflare transform rules or a Worker replace the origin headers, the document can still be framed and the meta policy is the only CSP. `frame-ancestors` still has to be a response header.

`/serve-local.sh`, `/vercel.json`, `/templates/editorial.html`, and `/package.json` are not publicly reachable (HTTP 404). `robots.txt` disallows are not an access control. `/.well-known/security.txt` is reachable and lists `mailto:security@gerdsen.ai` ahead of the public contact form.

Courier Prime and IBM Plex Mono are self-hosted latin subsets under `assets/fonts/`. Stylesheet `url()` values are same-origin only. The green hero mark is decorative and is not a live health signal. Looping video pauses when the tab is hidden or the visitor prefers reduced motion. The page does not call the Screen Wake Lock API. `npm run dev` and `npm start` bind http-server to `127.0.0.1`; `serve-local.sh` already did. In-page smooth scroll accepts only a simple fragment id and resolves it with `getElementById`. It does not pass the hash to `querySelector`.

Portal connection: https://portal.gerdsen.ai returned HTTP 401 with `WWW-Authenticate: Bearer` and a Cloudflare Access error (`invalid_token`, missing access token). `/.well-known/cloudflare-access-protected-resource/` returned HTTP 200 and reports `"protected": true` for team domain `gerdsenai.cloudflareaccess.com`. That is a healthy locked edge, not an outage. This repository does not implement the portal. https://status.gerdsen.ai and https://keepawake.gerdsen.ai do not resolve.

This public policy records only https://gerdsen.ai and the hosts a visitor can reach from this deployment. It does not name private repositories, Dependabot configuration on other repositories, or unpatched vulnerability status. Other brands stay in their own repositories.

Dependabot alerts are disabled on this repository. Code scanning has no analysis. Secret scanning returned no open alerts. The legacy public `GerdsenAI/gerdsen-ai` repository still has open, merge-conflicted Dependabot pull request #12 (`qs` 6.14.0 to 6.14.1). Its open-alert list was empty. This site already pins `qs@6.17.2` and `follow-redirects@1.16.3` for local preview only. Pull request #12 stops at `qs` 6.14.1, which does not reach the 6.16.1 advisory floor, so it is not the fix.

### Observed on 2026-12-31

Checked again without an access session. https://gerdsen.ai is HTTP 200 (Last-Modified Wed, 30 Dec 2026 08:28:33 GMT). The response still has no Content-Security-Policy, HSTS, nosniff, framing, Referrer-Policy, Permissions-Policy, COOP, or CORP header, and GitHub Pages still sends `access-control-allow-origin: *`. `/status` is a 404. The hero status line is static copy.

https://portal.gerdsen.ai `/`, `/health`, `/api/health`, and `/status` return HTTP 401 `invalid_token`, with protected-resource metadata reporting `"protected": true`. That is the access edge, not an application health check. Nothing behind the gate was called. https://keepawake.gerdsen.ai does not resolve. This page does not call the Screen Wake Lock API. Looping video and the hero canvas both stop while the tab is hidden or reduced motion is requested.

https://grumman.ai is HTTP 200 with HSTS preload, a CSP that includes `frame-ancestors 'none'` and trusted types, COOP, CORP, nosniff, `Referrer-Policy: no-referrer`, and a locked Permissions-Policy. Its `/status` and `/.well-known/security.txt` are 404. The scripts it serves do not request a wake lock.


## Dependency Alerts

`package-lock.json` is used only for local preview (`npm run dev` via http-server). `qs` and `follow-redirects` are transitive preview dependencies of `http-server`, pinned via `overrides` in `package.json` (`qs@6.17.2`, `follow-redirects@1.16.3`). These packages are not used by the static website in a browser. Dependabot alerts are disabled on this public repository. `@fortawesome/fontawesome-free` was removed from `package.json`; it was locked and never referenced by the page.

## Local Checks

Run `python3 -m unittest discover -s tests -v` to verify the CSP meta, bootstrap hash, stylesheet-based reveal, and this documented policy stay in sync.
