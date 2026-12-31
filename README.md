# GERDSEN AI website

Public marketing site for GERDSEN AI. The served site is standalone static files (`index.html`, `assets/css/main.css`, `assets/js/main.js`). Production is https://gerdsen.ai via GitHub Pages (`CNAME`).

`package.json` describes a Jekyll site, and `_config.yml` remains in the tree, but local preview does not run Jekyll. There is no `build` script.

## Local development

```bash
npm install
npm run dev
```

`npm start` is the same command: `npx http-server -a 127.0.0.1 -p 4000 -c-1`. Do not drop `-a 127.0.0.1`; without it the preview listens on every interface.

## Tests

```bash
python3 -m unittest discover -s tests -v
```

See `SECURITY.md` for the CSP policy these tests check.

## License

Copyright (c) 2026 GerdsenAI. All rights reserved. No open-source license is granted for site copy, branding, or proprietary code. See [LICENSE](LICENSE).
