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

### Observed on 2027-01-01

Checked again without an access session. https://gerdsen.ai is HTTP 200 (Last-Modified Fri, 01 Jan 2027 08:31:57 GMT). The response still has no Content-Security-Policy, HSTS, nosniff, framing, Referrer-Policy, Permissions-Policy, COOP, or CORP header, and GitHub Pages still sends `access-control-allow-origin: *`. `/status` and `/health` are 404. The hero status line is still a decorative green mark, not a live health signal.

Cloudflare Email Address Obfuscation rewrote the visible contact address in the HTML body into `/cdn-cgi/l/email-protection` and injected `/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js`. That script is same-origin, so the meta `script-src 'self'` allows it even though this repository does not author it. The JSON-LD address inside the script block was left intact. `assets/js/main.js` was not rewritten. Turn Email Address Obfuscation off for this zone so the bytes reviewed in git are the bytes served. The visible contact link is now filled in by `initDirectMail` from separate labels, so the HTML body no longer contains an address literal for that scanner to rewrite.

https://portal.gerdsen.ai `/`, `/health`, `/api/health`, and `/status` return HTTP 401 `invalid_token`. Protected-resource metadata is HTTP 200 and reports `"protected": true` for team domain `gerdsenai.cloudflareaccess.com`. That is a healthy locked edge, not an outage, and it is not an application health check. Nothing behind the gate was called.

https://status.gerdsen.ai and https://keepawake.gerdsen.ai do not resolve. This page does not call the Screen Wake Lock API. Looping video and the hero canvas both stop while the tab is hidden or reduced motion is requested.

https://grumman.ai is still HTTP 200 with the same strict header set. `/status`, `/health`, and `/.well-known/security.txt` are 404. `article.js` and `splash.js` do not request a wake lock, do not call `eval` or `innerHTML`, and load `/globe.js` only as a same-origin module.

`npm audit --package-lock-only` on this repository reports no vulnerabilities. The legacy public dependency pull request that stops at `qs` 6.14.1 remains conflicted and is still not this site's preview pin (`qs@6.17.2`).


### Observed on 2027-01-02

Checked again without an access session. https://gerdsen.ai is HTTP 200 (Last-Modified Sat, 02 Jan 2027 08:30:06 GMT). The served HTML is byte-identical to `index.html` on main (31935 bytes). The response still has no Content-Security-Policy, HSTS, nosniff, framing, Referrer-Policy, Permissions-Policy, COOP, or CORP header, and GitHub Pages still sends `access-control-allow-origin: *`. `/status` and `/health` are 404. The hero status line is still a decorative green mark, not a live health signal.

Cloudflare Email Address Obfuscation is no longer rewriting the page. The live HTML contains neither `/cdn-cgi/l/email-protection` nor `email-decode.min.js`. `assets/js/main.js` was not rewritten. JSON-LD still contains the public contact address inside a non-executable `application/ld+json` block. Keep Email Address Obfuscation off so the bytes reviewed in git stay the bytes served.

`README.md`, `SECURITY.md`, `package.json`, `package-lock.json`, `serve-local.sh`, `vercel.json`, `_config.yml`, `templates/editorial.html`, and `.git/config` return HTTP 404. `/.well-known/security.txt`, `robots.txt`, `sitemap.xml`, `CNAME`, and `assets/js/main.js` return HTTP 200. `robots.txt` disallows are still not an access control; the Jekyll exclude list is what keeps those paths unpublished.

Line review of `index.html`, `assets/js/main.js`, `assets/css/main.css`, `templates/editorial.html`, `serve-local.sh`, `_config.yml`, `package.json`, and `package-lock.json` found no `eval`, `innerHTML`, `document.write`, `javascript:` URL, or Screen Wake Lock call. The one executable inline script is still `document.documentElement.classList.add("js");` and its SHA-256 still matches the meta CSP. Smooth scroll still accepts only a simple fragment id and resolves it with `getElementById`. The contact handler still refuses any action other than `https://formspree.io/f/xeozyrwa`, clips field lengths, allowlists project types, and writes status with `textContent`. Stylesheet `url()` values are same-origin only. The one `target="_blank"` link uses `rel="noopener noreferrer"`. `npm audit --package-lock-only` reports no vulnerabilities. Preview pins remain `qs@6.17.2` and `follow-redirects@1.16.3`.

https://portal.gerdsen.ai `/`, `/health`, `/api/health`, and `/status` return HTTP 401 `invalid_token` with `WWW-Authenticate: Bearer`. Protected-resource metadata is HTTP 200 and reports `"protected": true` for team domain `gerdsenai.cloudflareaccess.com`. That is a healthy locked edge, not an outage, and it is not an application health check. Nothing behind the gate was called.

https://status.gerdsen.ai and https://keepawake.gerdsen.ai do not resolve. This page does not call the Screen Wake Lock API. Looping video and the hero canvas both stop while the tab is hidden or reduced motion is requested.

https://grumman.ai is still HTTP 200 with the same strict header set (HSTS preload, CSP including `frame-ancestors 'none'` and trusted types, COOP, CORP, nosniff, `Referrer-Policy: no-referrer`, and a locked Permissions-Policy). `/status`, `/health`, and `/.well-known/security.txt` are 404. `article.js`, `splash.js`, and `globe.js` do not request a wake lock, do not call `eval` or `innerHTML`, and do not open a network socket. `article.js` loads `/globe.js` only as a same-origin module. `globe.js` keeps source links to `http:` and `https:` URLs without userinfo. `splash.js` stores only a non-secret reveal flag in `sessionStorage`.

Dependabot alerts remain disabled on this repository. Code scanning has no analysis. Secret scanning returned no open alerts. The legacy public dependency pull request that stops at `qs` 6.14.1 remains open and conflicted and is still not this site's preview pin.

## Dependency Alerts

`package-lock.json` is used only for local preview (`npm run dev` via http-server). `qs` and `follow-redirects` are transitive preview dependencies of `http-server`, pinned via `overrides` in `package.json` (`qs@6.17.2`, `follow-redirects@1.16.3`). These packages are not used by the static website in a browser. Dependabot alerts are disabled on this public repository. `@fortawesome/fontawesome-free` was removed from `package.json`; it was locked and never referenced by the page.

## Local Checks

Run `python3 -m unittest discover -s tests -v` to verify the CSP meta, bootstrap hash, stylesheet-based reveal, and this documented policy stay in sync.
