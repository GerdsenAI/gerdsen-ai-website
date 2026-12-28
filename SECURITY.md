# Security Policy

## Supported Versions

The production site at https://gerdsen.ai is the supported version. Local development uses the static files in this repository.

## Reporting a Vulnerability

Report security issues privately to security@gerdsen.ai or through the contact form. Do not submit secrets, personal data, or vulnerability details in public issues. A machine-readable contact pointer is published at `/.well-known/security.txt`.

## Content Security Policy

The site uses a strict CSP delivered via meta tag for the static GitHub Pages deployment. The policy is:

```
default-src 'self'; script-src 'self' 'sha256-WZRJfWvsnNCPcxzZwvyhovnZGqhZaC+8gPGPRbx6wTk='; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; connect-src 'self' https://formspree.io; base-uri 'none'; form-action 'self' https://formspree.io; frame-ancestors 'none'
```

The `frame-ancestors 'none'` directive is response-header-only; browsers ignore it in a meta policy. The production deployment should set the full policy (including framing protection) as an HTTP response header via Cloudflare (or equivalent) in addition to the meta tag.

Other recommended response headers for the live site (not set by meta):

- Strict-Transport-Security: deploy with a short initial max-age after confirmed HTTPS, then increase only after validation. Do not enable includeSubDomains or preload until the domain owner verifies HTTPS across all covered hosts.
- X-Content-Type-Options: nosniff
- Referrer-Policy: no-referrer
- Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
- Cross-Origin-Opener-Policy: same-origin
- Cross-Origin-Resource-Policy: same-origin

### Observed on https://gerdsen.ai (2026-12-27)

GitHub Pages behind Cloudflare returned HTTP 200. The HTML meta CSP and `<meta name="referrer" content="no-referrer">` ship with the page. These response headers were absent: Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, Cross-Origin-Opener-Policy, and Cross-Origin-Resource-Policy. `access-control-allow-origin: *` is present (GitHub Pages default). Until Cloudflare transform rules or a Worker replace the origin headers, the document can still be framed and the meta policy is the only CSP.

`/serve-local.sh`, `/vercel.json`, and `/templates/editorial.html` were publicly reachable before this change. Jekyll now excludes those paths. `robots.txt` disallows are not an access control.

Google Fonts remains on `style-src` and `font-src`. Self-hosting those two families would let the policy drop the third-party origins.

## Dependency Alerts

`package-lock.json` is used only for local preview (`npm run dev` via http-server). `qs` and `follow-redirects` are transitive preview dependencies of `http-server`, pinned via `overrides` in `package.json` (`qs@6.17.2`, `follow-redirects@1.16.3`). These packages are not used by the static website in a browser. Dependabot alerts are disabled on this public repository. `@fortawesome/fontawesome-free` is locked but not referenced by `index.html`, `assets/css/main.css`, or `assets/js/main.js`.

## Local Checks

Run `python3 -m unittest discover -s tests -v` to verify the CSP meta, bootstrap hash, stylesheet-based reveal, and this documented policy stay in sync.
