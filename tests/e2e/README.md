# Browser test fixtures

The suite runs against the rebuilt static public website or an isolated CMS instance loaded with the committed seed data. Product, case, news and solution counts come from the committed catalogue; an arbitrarily edited production catalogue is not a test fixture.

- **Public website tests (`spaq-site.spec.ts`):** these read the static content shipped with the site. The contact form test intercepts `POST /api/inquiry` in the browser and verifies validation, request payload and success state without writing an inquiry or notifying anyone. Real HTTP submission behavior is covered separately by `npm run verify:backend -- --browser` against a disposable database.
- **CMS and enquiry tests:** `inquiry-details`, `bilingual-draft`, `review-flow`, `stage12` and `editor-conflict` need a seeded CMS with a disposable database, `PAYLOAD_SECRET` and the loopback server started by the verification harness. `PLAYWRIGHT_INQUIRY_MODE=database` selects the real enquiry checks.

`PLAYWRIGHT_BASE_URL` can select an already running test server. The default is `http://127.0.0.1:3399`. Run `npm run test:e2e` only when browser automation is allowed in the environment.
