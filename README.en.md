# Jieyin

Jieyin is a Wuhan souvenir design studio and a local pickup store. Choose a city motif, change the lettering, or use an audio envelope to shape clouds, petals and ripples. The store accepts customer artwork for postcards, tote prints and magnetic bottle openers.

Use Python 3.9+ and a recent Chromium browser. From the repository root, run `python3 build.py` and open `dist/studio.html` for the offline studio. Run `python3 门店服务.py` for the customer page at [port 18722](http://127.0.0.1:18722/) and the merchant desk at [port 18723](http://127.0.0.1:18723/). Press Control+C to stop. Ordering works without API credentials. Optional text support uses Node.js 22+ and the server-side SAIG_API_KEY with DeepSeek V4.1 Flash 1214 [5](CITATIONS.md#support). Staff can reply in the interaction inbox. See the [cloud module](cloud/README.md) for the separately hosted workflow.

Scroll past the storefront cover to preview nine designs on three different products. My Designs holds saved work and the latest draft. Staff can follow live messages and ask the assistant for stock or order summaries and editable reply drafts. Sending and order changes require staff action. The orders page contains pickup details and stamps.

The public build draws its own SVG mockups and synthesizes the sample audio. It contains no operational database or uploaded artwork. The local SQLite file and browser storage persist independently. Use only test data on a trusted network. Merchant access assumes control of the local computer. Online payments, multi-tenant access control and production deployment are outside this demo.

Run `node tests/roundtrip.cjs 19350` with Playwright and Chromium installed for three isolated end-to-end tests. See [validation](CHANGELOG.md), [technical references](CITATIONS.md) and [third-party notices](THIRD_PARTY.md).

## Appearance

The “外观” menu in the customer shop, staff area, sign-in page and standalone studio offers system, light, dark and original styles. The original style is the default. The preference is saved per browser origin, so separate local ports can be configured independently. Product artwork and print colors stay unchanged.
