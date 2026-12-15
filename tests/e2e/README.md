# Browser test fixtures

The suite expects the committed catalogue, either as the static preview or loaded into an isolated CMS using the seed command. Product counts come from that fixture; an arbitrarily edited production catalogue is not a test fixture.

- **Static preview (default):** leave `DATABASE_URL` unset in the tested server. The enquiry test expects the explicit unavailable notice, published phone/email links, and no submission form.
- **Seeded CMS:** set `PLAYWRIGHT_INQUIRY_MODE=database` for the test runner and configure the tested server with an available isolated database, `PAYLOAD_SECRET`, and the production trusted-proxy header if applicable. The enquiry test checks prefilled product context and fills fields without submitting or notifying anyone.

`PLAYWRIGHT_BASE_URL` can select an already running test server. The default is `http://127.0.0.1:3399`. Run `npm run test:e2e` only when browser automation is allowed in the environment. The CI workflow runs unit, type, content, dependency and build checks; it does not run this browser suite or connect to a live CMS.
