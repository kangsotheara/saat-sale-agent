# SAAT Agent Messenger

[Private test](https://saat-agent-messenger.kangsotheara.workers.dev/live#tools) · [Public demo with sign-in link](https://saat-sale-agent.kangsotheara.workers.dev/#integrations) · [Meta dashboard](https://developers.facebook.com/apps/1811359566592745/dashboard/)

The dedicated app 1811359566592745 is unpublished. Its Messenger use case is for Saat Industries, Page 1040155549177218. The test agent is Sotheara and the market is KH. The Worker has an HTTPS endpoint at `/webhooks/meta`. The test is complete only after a tester checks both sides of a real text and audio exchange.

## Data flow

React mounts the private workspace at `/live` and inside the restricted Worker frame at `/inbox-frame`. It skips the demo store and uses the existing Inbox, recorder, waveform player, sales forms and quote calculations. The deployed Worker only serves the private application and its assets. The public demo has no credentials or API access. Its localStorage and IndexedDB stay on their own origin.

The shared TypeScript API accepts Fetch requests. Raw webhook bodies require an HMAC-SHA256 signature before parsing. Only Page events from the configured Page and paired PSID enter storage. Echoes and other senders are discarded. No history endpoint is called. The identity is Page plus PSID, never a name or phone number. The first message creates a New lead. The pairing message is discarded. The same conversation reopens on subsequent messages without changing assignment or erasing the last sales outcome.

The database keeps one versioned JSON record per test scope (app, Page, agent, market and tester configuration). Conditional SQL updates preserve concurrent replies, delivery watermarks, read state and message IDs. An inbound MID is stored once. The server reserves a unique agent request ID before each Graph POST. A transport timeout leaves an unknown result. Check Messenger before trying again. Only explicit throttling triggers bounded send retries. Read requests and pending CDN downloads have bounded retries. The Worker resumes pending downloads when webhooks arrive or the inbox syncs. SSE pushes revision numbers only, with automatic reconnect and a fallback refresh.

Messages are manual RESPONSE sends with a conservative 24-hour cutoff and one minute of clock margin. No promotional sends, tags, automated replies, broadcast API, alternate recipient field, background customer sync or routing changes. A failed connection check blocks sending. The Page access token grants pages_messaging and public_profile. The Page subscriptions were also verified in Meta's Page dashboard. App subscription checks use the app token. If pages_manage_metadata is unavailable the Page subscription check is manual. Only a signed event verifies actual receipt. Optional names and pictures depend on Meta granting access. The Page name can fall back to the administrator-confirmed name for this exact ID.

## GitHub Pages inbox

The [homepage](https://kangsotheara.github.io/saat-sale-agent/) serves the original dashboard. Its Inbox card embeds a restricted preview. Signed-out visitors see a private access prompt. Signed-in agents see the latest conversation and unread count. Opening the preview resolves the thread inside the Worker. Previewing alone never marks messages read. [Inbox](https://kangsotheara.github.io/saat-sale-agent/#inbox) and [connection status](https://kangsotheara.github.io/saat-sale-agent/#integrations) use the same private service within the existing app navigation.

The surrounding demo keeps its local market, leads, sales figures, schedule, learning progress and quotes. No sample chat or demo contact can select a real recipient. The private frame checks the referring project path and direct parent. Its separate origin keeps the message text, customer details and session out of demo storage.

The private Worker issues a Secure, HttpOnly cookie with a server-checked expiry. Standalone access uses SameSite=Strict and lasts eight hours. Embedded access uses a partitioned cookie and same-origin requests. A personal browser keeps access for 30 days from activation. Shared browsers can opt out at sign-in for eight hours. A signed active embedded session from the previous release migrates once on first load. Later visits never extend the deadline. Signing out or replacing the session revokes it and any outstanding link.

The standalone administrator can create a private single-use link under Tools. Only the latest link works for five minutes. A URL fragment carries a random ticket, never the agent key. The top-level Pages client clears the fragment before mounting and hands the ticket only to its own Worker frame at the expected origin. The Worker verifies the sender, checks cookie support and redeems the ticket in one conditional database update. Storage holds only a keyed digest. Redemption transfers the sole session to the new browser and cannot grant standalone admin rights. Treat the unused link like a password. Do not publish, log or paste it into chat. Replacing it or signing out invalidates it. If the browser blocks partitioned cookies use the standalone site.

Deploy the updated Pages build and the private Worker together. Until the Worker is deployed the previous eight-hour sign-in flow remains active.

## API

| Method and path | Purpose |
| --- | --- |
| GET, POST /webhooks/meta | Verify challenge and receive signed events |
| POST /api/login, /api/logout | One active session, standalone or embedded |
| POST /api/device/invite | Standalone administrator creates a one-use private link |
| POST /api/device/activate | Consume the link and open the embedded inbox |
| POST /api/device/resume | Restore a signed browser session or migrate an active older session once |
| GET /api/events | Authenticated event stream |
| GET /api/conversations | Lead, unread count and latest message |
| GET /api/conversations/:id/messages | Chronological history |
| POST /api/conversations/:id/messages | JSON text with Idempotency-Key UUID |
| POST /api/conversations/:id/audio | Raw recorded audio with Idempotency-Key |
| POST /api/conversations/:id/attachments | JPEG, PNG, GIF, WebP, MP4 or PDF |
| POST /api/conversations/:id/read | Acknowledge through a specific visible message |
| POST /api/conversations/:id/lead | Edit, review, follow-up, contact, survey, quote, outcome |
| GET /api/media/:id | Private media with range support |
| GET /api/integrations/meta/status | Redacted last check |
| POST /api/integrations/meta/test | Recheck token, app, Page and subscriptions |
| POST /api/integrations/meta/connect | Configure dedicated app callback and permitted Page fields |
| POST /api/integrations/meta/pair | Five-minute, single-use nonce, only before pairing |

Authenticated writes require the exact configured Origin and X-SAAT-Mode set to live. Login is rate limited. The webhook relies on signature validation. The health endpoint tests storage only. Avoid request-body and query logging, including the Meta verification callback. Never place a secret in a frontend variable, URL shared with users, Git history, or support ticket.

## Audio and media

The recorder uses MediaRecorder and Web Audio, with preview, cancellation, waveform, duration, seek and playback speed. It encodes outgoing speech to mono MP3 with the separately loaded [lamejs](https://github.com/zhuker/lamejs) build of [LAME](https://lame.sourceforge.net/) under LGPL. See public/lame-license.txt. The browser uploads the resulting audio to the private server. The Send API receives multipart filedata as an audio attachment. Messenger decides its appearance and may display a playable file instead of a native voice bubble. A successful encoding test or Graph response alone does not verify playback in Messenger.

The Worker preserves incoming audio in its original format. MP3 encoding is performed in the browser for outgoing recordings. The Node deployment also normalizes audio with FFmpeg. The test accepts files up to 10 MiB and recordings up to two minutes. CDN URLs stay on the server, are constrained to Meta hosts and are discarded after download or terminal failure. Private media is accessible by authenticated ID only. Format support on the actual iPhone and Messenger client still needs a real exchange.

## Runtime and deployment

The public Cloudflare site `saat-sale-agent` serves only the files in `dist/` from the React build. Upload just this folder to its static deployment. The private `saat-agent-messenger` Worker uses the server bundle and its own secrets and database. Both deployments are manual. A GitHub merge alone does not publish changes. The original chatgpt.site demo remains on its previous release.

Use Node 24. Run `npm ci`, `npm test`, `npm run build:worker`. For source type checks run `npm run typecheck`. The Worker bundle is build/worker.mjs. The adjacent text copy contains identical code for dashboard upload. Both exclude runtime credentials. The cloud test uses a dedicated Cloudflare Worker and D1 binding DB (saat-messenger-test). Its private object adapter stores chunks in D1 to avoid provisioning a paid bucket. No separate public media endpoint. The single-record design and database-backed binary storage are for a small, single-account pilot. Use normalized tables, private object storage, an asynchronous queue, per-agent identities, audit and retention controls before expansion.

For the Node/PostgreSQL alternative, build the Dockerfile, supply an encrypted runtime environment, mount a persistent private volume at /srv/.private and place the container behind HTTPS. Forward SSE without buffering. Use a PostgreSQL URL with verified TLS. The image includes pg and FFmpeg. For isolated tests, the SQL adapter also supports sqlite: followed by a private file path. Never serve the repository root or the volume. Avoid public preview deployments with secrets.

| Environment variable | Configuration |
| --- | --- |
| META_APP_ID, META_PAGE_ID | Node requires decimal strings. The dedicated Worker pins the two verified public IDs in server/worker.ts. |
| META_APP_SECRET, META_PAGE_ACCESS_TOKEN | Required encrypted runtime secrets for this specific app and Page. Rotate on compromise and retest the connection. |
| META_VERIFY_TOKEN | Random server secret of at least 24 characters. The Worker defaults to a separate HMAC value derived server-side from the app secret and origin. Reverify the callback after rotation. |
| DATABASE_URL, MEDIA_DIR | PostgreSQL URL and private storage directory for Node. Worker uses the private DB binding. |
| APP_ORIGIN | Exact HTTPS origin without trailing slash. The Worker pins its deployment origin and rejects previews. |
| LIVE_AGENT, MARKET | Authorized agent identifier and one of KH, VN or LA. Changing either changes the data scope. |
| LIVE_KEY | Random agent password, 32 or more characters, kept as an encrypted server secret. Replace to recover a lost key. |
| SESSION_SECRET | Independent random 32+ character Node signing key. Worker derives a signing key from the login key with a separate HMAC context. |
| TEST_PSID | Optional known Page-scoped tester ID. Omit for one-time pairing. Do not use a personal Facebook profile ID. |

## Live test record

On 15 December 2026 (Cambodia time), the administrator paired the test profile. The following checks used the restricted deployment.

- **A** The open agent inbox received a real Messenger text without manual refresh.
- **B** The exact welcome reply appeared in Facebook Messenger. SAAT showed it as read.
- **C** Incoming Messenger voice is pending. Send a short voice clip from the paired profile to the Page.
- **D** Messenger received an eight-second audio attachment from the Page. Its playback timer advanced and the player returned to idle. Audio quality and mobile playback still need human verification.
- **E** The pipeline showed one New lead and one unread message survived the first reload. The original greeting and both replies persisted in the same thread with read receipts after another reload. Automated tests cover event replay. A signed-out browser saw the login screen and the conversations API denied access.

## Run the acceptance test

1. Confirm the sending profile is an administrator, developer or accepted tester of the unpublished app. Sign in to the private site. Tools → Test connection must show the correct Page and a valid token. Check the Page row in Meta for messages, message_deliveries, message_reads and messaging_referrals.
2. Skip this step if Tools already shows Paired. Otherwise use Pair my Messenger account. Send the generated pairing text from the authorized personal profile to Saat Industries within five minutes. Treat it as a temporary credential. Do not post it publicly. Confirm the test account is paired, then open Inbox.
3. **A** Send “Hello SAAT” in Messenger. Confirm one unread conversation appears automatically, then open it.
4. **B** Manually send “Hello, welcome to SAAT Industries. How can I help you?” in the agent thread. Verify actual receipt in Messenger.
5. **C** Send a short Messenger voice clip. Play it in SAAT and test seek and speed.
6. **D** Record, cancel once, record again, preview and manually send. Verify the audio in Messenger and note the rendering.
7. **E** Verify one New lead, source, agent, history, unread counts and persistence. Review and save a test quote. Reload and send another message to the same thread. Webhook replay and idempotency tests are automated. Never exercise the test against a real customer.

## Additional Pages and review

For another Page, use a separate unpublished app, Worker origin, database, login and credentials. Verify the exact Page ID and current routing first. Change the dedicated Worker constants or supply the Node variables. Configure only the selected Page. Preserve other apps and subscription fields. Connect in Meta, place the token in encrypted settings and verify the dedicated callback via Tools. If the token lacks pages_manage_metadata, subscribe in the Messenger API settings Page row. Pair that Page's tester separately. Market channel lists remain defined by web/sales.js and web/model.js. Vietnam uses Zalo, Cambodia Telegram and Laos WhatsApp alongside Messenger and TikTok. Only Messenger has a live adapter.

Keep the app unpublished until the owner authorizes production. Review Meta's current requirements for business verification, privacy policy, data deletion, retention, user-profile feature access and Advanced Access for the permissions actually needed. Prepare test instructions, reviewer access and a screencast of the verified conversation and data controls. Replace single-user credentials, define agent roles and assignment, review data handling by country, monitor webhook failures, validate prices and get explicit approval before App Review or production.

[Meta Send API](https://developers.facebook.com/docs/messenger-platform/send-messages/) · [Webhook signatures](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/) · [App subscriptions](https://developers.facebook.com/docs/graph-api/reference/app/subscriptions/) · [Page subscriptions](https://developers.facebook.com/docs/graph-api/reference/page/subscribed_apps/)
