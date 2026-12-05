# Public website QA

Read-only browser checks against https://kitakyushu-kaden.jp/ using standard GitHub-hosted Ubuntu runners and Playwright Chromium/WebKit. This repository contains no deployment credentials, site source archive, customer records, or private development material.

- `smoke`: representative public routes, browser functionality, robots and sitemap checks, nonexistent-route status, narrow viewport menu.
- `full`: sitemap routes in both engines, edge widths on core routes, representative functionality and bounded same-origin resources.
- Trigger manually or by updating `qa/request.json` on main. Each request must specify `mode` as `smoke` or `full`.
- Browser network policy: same-origin GET/HEAD only, blocked service workers, no form submission, external requests blocked. Reports contain compact QA results, not screenshots or page dumps. Only the public production origin is supported at present.
- This is browser emulation, not physical-device testing. No actual calls, messaging, form delivery, search rank, analytics delivery, or deployment are tested. A failed audit indicates a flagged condition requiring review; a passed audit does not establish exhaustive site correctness.

Run evidence is available under Actions.
