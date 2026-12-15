# SAAT Sale Agent

[Open SAAT Sale Agent on GitHub Pages](https://kangsotheara.github.io/saat-sale-agent/) · [Messenger inbox](https://kangsotheara.github.io/saat-sale-agent/#inbox) · [Private inbox](https://saat-agent-messenger.kangsotheara.workers.dev/live#inbox)

The GitHub Pages homepage opens the mobile-first React sales demo for Vietnam, Cambodia and Laos. Home, Pipeline, Schedule, commissions, quotes and the learning center use the original browser-local demo. The Inbox tab connects to the real Saat Industries Facebook Page in the same app. The dashboard Inbox card shows a private message preview after sign-in. Switching the demo market leaves Messenger connected to the same test Page.

## Sign in to Messenger

A remembered browser opens [Inbox](https://kangsotheara.github.io/saat-sale-agent/#inbox) automatically for up to 30 days. For a new private device, sign in to [private Tools](https://saat-agent-messenger.kangsotheara.workers.dev/live#tools), choose **Create sign-in link**, then **Copy private link**. Open it on the intended device within five minutes. This moves the single pilot session to that browser. Anyone who gets the unused link can take over this inbox. Keep it private. For a shared browser, use the key instead and uncheck automatic sign-in. Open the paired conversation to read messages and send manual replies. Select the customer record in the thread for the real lead. Its data stays separate from the demo pipeline. Tools → Facebook Messenger opens the private connection status. Sign out in Inbox before leaving a shared device. If the browser blocks partitioned cookies, use the [standalone inbox](https://saat-agent-messenger.kangsotheara.workers.dev/live#inbox).

[Setup, security, testing and handoff](MESSENGER.md)

On 15 December 2026 (Cambodia time), a real incoming text reached the inbox without a refresh, created one New lead and retained its unread count after reload. The paired Messenger account received the agent's text and an eight-second playable audio attachment. Incoming Messenger voice still needs a live acceptance test. The Meta app remains unpublished.

The [standalone demo](https://saat-sale-agent.kangsotheara.workers.dev/) retains simulated conversations for training. The [original demo](https://saat-sale-agent.kangsotheara.chatgpt.site/) is an earlier release. Browser-local sales records stay on the site where they were created.

GitHub Pages serves the root of the `gh-pages` branch over HTTPS. To publish an update, test and rebuild from `main`, then publish only the contents of `dist/` and an empty `.nojekyll` file to that branch. Changes to `main` alone do not update Pages. Keep credentials in the private service's runtime settings.

## Development

Use Node 24 and npm. From the project root run the following commands.

```sh
npm ci
npm test
npm run build
npm start
```

The development server prints its local address. It watches the component bundle. Restart after changing static assets in `public/`. The production build uses esbuild and regenerates `dist/`. Serve that directory over HTTPS or localhost. Recording requires browser permission. Voice samples are in English.

## Structure

- `src/main.jsx` mounts the React root. `src/App.jsx` handles navigation and shared state.
- `src/Workspace.jsx` contains navigation, daily tasks, sales and weekly commission cards. The layout uses `src/workspace.css` and the skyline artwork in `src/City.jsx`. Phones use a bottom bar. Larger screens have a sidebar and a two-column dashboard.
- `src/ui.jsx` and `src/style.css` provide the reusable interface and responsive layout.
- `src/inbox.jsx`, `src/sales.jsx` and `src/tools.jsx` implement messaging, CRM, appointments, orders, reports, training and market settings.
- `web/bridge.js` provides browser persistence, audio operations and access to the sales, product and lesson modules. The Vietnam operating proposal is a linked resource.
- Existing same-origin local storage and IndexedDB keys are preserved. Clearing site data removes local changes and audio. Use fictional details only.

## Demo checks

On the separate demo or local development server, start at `/?market=VN&lang=vi`, `/?market=KH&lang=km`, or `/?market=LA&lang=lo`. Use `lang=en` for English. Select the market badge to change preferences. Play a voice message from Home or switch to owner requests. Open `#inbox` and choose a voice conversation to try playback and an English sample reply. From the customer record, save a quote and confirm a demo order. Check `#commission` to see the updated pending statement. Try a lesson in `#learn`, reload and confirm that progress persists. Each market stores its own leads, tasks and lessons.

The SAAT Business demo source branch at https://github.com/kangsotheara/saat-business-demo/tree/source provided the agent profiles, product catalog copy and artwork. Its personal agent model and staff consultation contracts informed this prototype. The owner preview is independent of the deployed Business demo. The demo simulates one agent in each market. It matches sample contacts by phone only within a country. Assignment waits four seconds on first consultation. Repeat requests from the same owner go to their agent. Review is idempotent. Closed consultations leave the active inbox. Private sales notes stay out of the owner preview.

Additional proposed functions include lead tracking, scheduling, a site survey, quotes, orders, installations, and illustrative performance estimates. Equipment prices and commission settings are samples. The public demo has no bank, live messaging, staff identity, dispatch or production API integrations. The profile reset clears only the current market. Use fictitious details.

Production requires authenticated staff and owner identities, server-enforced active assignments, market isolation, server-side idempotency, durable audit history, approved price and commission policies and a verified order service. See the source repository's API_INTEGRATION.md and PRODUCTION_HANDOFF.md for owner and staff consultation requirements.

## Vietnam operating proposal

Open vietnam.html to step through one sample location from invitation to claim. The simulator has its own local state, separate from the agent's CRM. The economics and staffing models use editable assumptions. The first market is Vietnam and the profile remembers a country-specific language. Core labels have local translations while the pilot guide, example notes and some supporting copy remain in English. These are demo translations for local review. Agent compensation is read-only. Order totals do not represent payment or payout confirmations. Operational handoffs, price approval and permission enforcement remain proposed backend features.

See the existing SAAT Business personal-agent model and the internal core backend design for the production owner, device and claims permissions. Run node --test sales.test.mjs to verify estimated cash flow, capacity, assignment and order invariants.

## Learning Center

Open #learn from Home or Tools. The seven lessons cover intake, site checks, water pitches, simple payback, price objections, dispatch and aftercare. Each scenario requires one correct choice. An agent can retry and review, with progress stored in the browser by market and demo seller. The course language follows the app preference and does not reset progress. A sales demo reset leaves training records intact. The product guides use the existing catalog. Training does not issue real orders or certifications.

Production should store progress under the authenticated agent and course version. Have local trainers review the example language and operating practices before rollout.
