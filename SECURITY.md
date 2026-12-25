# Security Policy

## Supported Versions

The production site at https://gerdsen.ai is the supported version. Local development uses the static files in this repository.

## Reporting a Vulnerability

Use the contact form on the website to request a private security reporting channel. Do not submit secrets, personal data, or vulnerability details in public issues.

## Content Security Policy

The site uses a strict CSP delivered via meta tag for the static GitHub Pages deployment. The policy is:

```
default-src 'self'; script-src 'self' 'sha256-WZRJfWvsnNCPcxzZwvyhovnZGqhZaC+8gPGPRbx6wTk='; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://formspree.io; base-uri 'self'; form-action 'self' https://formspree.io; frame-ancestors 'none'
```

The `frame-ancestors 'none'` directive is response-header-only; browsers ignore it in a meta policy. The production deployment should set the full policy (including framing protection) as an HTTP response header via Cloudflare (or equivalent) in addition to the meta tag.

Other recommended response headers for the live site (not set by meta):

- Strict-Transport-Security: deploy with a short initial max-age after confirmed HTTPS, then increase only after validation. Do not enable includeSubDomains or preload until the domain owner verifies HTTPS across all covered hosts.
- X-Content-Type-Options: nosniff
- Referrer-Policy: no-referrer
- Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
- Cross-Origin-Opener-Policy: same-origin
- Cross-Origin-Resource-Policy: same-origin

These are candidate production controls, not observed deployment status.

## Dependency Alerts

`package-lock.json` is used only for local preview (`npm run dev` via http-server). The preview dependency tree includes qs and follow-redirects; review the current advisories and update the lockfile separately. These packages are not used by the static website in a browser. Do not assume deployment or advisory clearance from a dependency PR.

## Local Checks

Run `python3 -m unittest discover -s tests -v` to verify the CSP meta, bootstrap hash, stylesheet-based reveal, and this documented policy stay in sync.
