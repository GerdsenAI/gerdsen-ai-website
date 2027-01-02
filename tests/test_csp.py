"""Dependency-free CSP source regressions; run locally with unittest discover."""

import base64
import hashlib
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]


def parse_policy(policy):
    return {
        part.split()[0]: part.split()[1:]
        for part in policy.split(";")
        if part.strip()
    }


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
        self.scripts = []
        self.current_script = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.append((tag, attrs))
        if tag == "script":
            self.current_script = [attrs, ""]

    def handle_data(self, data):
        if self.current_script is not None:
            self.current_script[1] += data

    def handle_endtag(self, tag):
        if tag == "script" and self.current_script is not None:
            self.scripts.append(self.current_script)
            self.current_script = None


class CSPTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.css = (ROOT / "assets/css/main.css").read_text(encoding="utf-8")
        cls.docs = (ROOT / "SECURITY.md").read_text(encoding="utf-8")
        cls.page = PageParser()
        cls.page.feed(cls.html)
        policies = [
            attrs["content"]
            for tag, attrs in cls.page.tags
            if tag == "meta" and attrs.get("http-equiv") == "Content-Security-Policy"
        ]
        if len(policies) != 1:
            raise AssertionError("Expected exactly one CSP meta element")
        cls.policy = parse_policy(policies[0])

    def test_exact_early_bootstrap_hash(self):
        inline = [
            body for attrs, body in self.page.scripts
            if "src" not in attrs and attrs.get("type") != "application/ld+json"
        ]
        self.assertEqual(inline, ['document.documentElement.classList.add("js");'])
        digest = base64.b64encode(hashlib.sha256(inline[0].encode()).digest()).decode()
        self.assertEqual(self.policy["script-src"], ["'self'", f"'sha256-{digest}'"])
        self.assertEqual(self.policy["script-src-attr"], ["'none'"])
        self.assertLess(self.html.index('http-equiv="Content-Security-Policy"'), self.html.index(inline[0]))
        self.assertLess(self.html.index(inline[0]), self.html.index("</head>"))
        self.assertNotIn("'unsafe-inline'", self.policy["script-src"])
        self.assertNotIn("'unsafe-eval'", self.policy["script-src"])

    def test_reveal_delay_is_stylesheet_based(self):
        self.assertFalse([attrs for _, attrs in self.page.tags if "style" in attrs])
        self.assertNotIn("'unsafe-inline'", self.policy["style-src"])
        self.assertRegex(self.css, r"(?m)^\.contact-panel\s*\{\s*--reveal-delay:\s*120ms;")
        self.assertIn("transition-delay: var(--reveal-delay, 0ms);", self.css)
        self.assertRegex(self.css, r"(?m)^\.reveal\s*\{\s*opacity:\s*1;")
        self.assertIn(".js .reveal.is-visible", self.css)

    def test_existing_resources_and_contact_destination_remain_allowed(self):
        self.assertEqual(self.policy["default-src"], ["'self'"])
        self.assertEqual(self.policy["object-src"], ["'none'"])
        self.assertEqual(self.policy["base-uri"], ["'none'"])
        self.assertEqual(self.policy["style-src"], ["'self'"])
        self.assertEqual(self.policy["font-src"], ["'self'"])
        self.assertEqual(self.policy["media-src"], ["'self'"])
        self.assertEqual(self.policy["frame-src"], ["'none'"])
        self.assertEqual(self.policy["upgrade-insecure-requests"], [])
        self.assertEqual(self.policy["connect-src"], ["'self'", "https://formspree.io"])
        self.assertEqual(self.policy["form-action"], ["'self'", "https://formspree.io"])
        self.assertIn(({"src": "assets/js/main.js", "defer": None}, ""), [
            (attrs, body) for attrs, body in self.page.scripts
        ])
        forms = [attrs for tag, attrs in self.page.tags if tag == "form"]
        self.assertEqual(len(forms), 1)
        self.assertEqual(forms[0]["action"], "https://formspree.io/f/xeozyrwa")
        inputs = {attrs.get("id"): attrs for tag, attrs in self.page.tags if tag == "input"}
        self.assertEqual(inputs["name"]["maxlength"], "120")
        self.assertEqual(inputs["email"]["maxlength"], "254")
        self.assertEqual(inputs["company-website"]["name"], "_gotcha")
        self.assertEqual(inputs["company-website"]["tabindex"], "-1")
        self.assertIn('name="referrer" content="no-referrer"', self.html)
        self.assertNotIn("fonts.googleapis.com", self.html)
        self.assertNotIn("fonts.gstatic.com", self.html)
        self.assertNotIn("chroraquest.com", self.html)
        self.assertIn("choraquest.com", self.html)
        self.assertIn('href="assets/fonts/courier-prime-400.woff2"', self.html)

    def test_security_txt_and_media_power(self):
        security = (ROOT / ".well-known" / "security.txt").read_text(encoding="utf-8")
        self.assertTrue(security.startswith("Contact: mailto:security@gerdsen.ai\n"))
        script = (ROOT / "assets" / "js" / "main.js").read_text(encoding="utf-8")
        self.assertIn('action !== "https://formspree.io/f/xeozyrwa"', script)
        self.assertNotIn("form.action ||", script)
        self.assertIn("function initMediaPower()", script)
        self.assertIn("document.hidden || REDUCED_MOTION_QUERY.matches", script)
        self.assertNotIn("wakeLock", script)
        self.assertIn("document.getElementById(targetId.slice(1))", script)
        self.assertNotIn("document.querySelector(targetId)", script)
        self.assertIn("bindMediaQueryChange(REDUCED_MOTION_QUERY, start)", script)
        self.assertIn('["info", "gerdsen.ai"].join("@")', script)
        self.assertIn("function initDirectMail()", script)
        note_at = self.html.index('class="contact-panel-note"')
        note = self.html[note_at:self.html.index("</p>", note_at)]
        self.assertNotIn("@gerdsen.ai", note)
        self.assertIn('id="direct-mail"', note)
        self.assertIn("2027-01-01", self.docs)
        self.assertIn("2027-01-02", self.docs)
        self.assertIn("byte-identical", self.docs)
        self.assertIn("email-decode.min.js", self.docs)
        self.assertNotIn("GrummanAI-", self.docs)
        self.assertNotIn("GerdsenAI_KeepAwake", self.docs)
        self.assertNotIn("CVE-2026-", self.docs)
        package = (ROOT / "package.json").read_text(encoding="utf-8")
        self.assertIn('"dev": "npx http-server -a 127.0.0.1 -p 4000 -c-1"', package)
        self.assertIn('"start": "npx http-server -a 127.0.0.1 -p 4000 -c-1"', package)
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("npx http-server -a 127.0.0.1 -p 4000 -c-1", readme)
        self.assertNotIn("npx http-server -p 4000 -c-1", readme)
        self.assertIn('url("../fonts/courier-prime-400.woff2")', self.css)
        self.assertIn('url("../fonts/ibm-plex-mono-400.woff2")', self.css)

    def test_documented_header_matches_meta_plus_header_only_framing(self):
        header = parse_policy(re.search(r"```\n(default-src.*?)```", self.docs, re.S).group(1))
        self.assertEqual(header.pop("frame-ancestors"), ["'none'"])
        self.assertEqual(header, self.policy)
        self.assertNotIn("frame-ancestors", self.policy)
        self.assertIn("response-header-only", self.docs)
        self.assertIn("browsers ignore it in a meta policy", self.docs)


    def test_editorial_template_matches_page_framing_limits(self):
        editorial = (ROOT / "templates" / "editorial.html").read_text(encoding="utf-8")
        match = re.search(
            r'http-equiv="Content-Security-Policy" content="([^"]+)"',
            editorial,
        )
        self.assertIsNotNone(match)
        policy = parse_policy(match.group(1))
        self.assertEqual(policy["script-src"], ["'self'"])
        self.assertEqual(policy["script-src-attr"], ["'none'"])
        self.assertEqual(policy["frame-src"], ["'none'"])
        self.assertEqual(policy["media-src"], ["'self'"])
        self.assertEqual(policy["upgrade-insecure-requests"], [])
        self.assertNotIn("'unsafe-inline'", policy["script-src"])
        self.assertNotIn("'unsafe-eval'", policy["script-src"])
        self.assertNotIn("frame-ancestors", policy)


if __name__ == "__main__":
    unittest.main()
