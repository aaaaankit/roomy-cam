# Roomy Cam

Roomy Cam is a serverless Progressive Web App for iPhone that combines a full-screen camera, Gemini-powered compliments, Spotify playlist playback, random care check-ins, and push notifications. It is served and deployed by Cloudflare Workers.

The frontend has no build step or runtime dependencies. Static files are served by the Worker, API requests are handled in `worker.js`, and the Cloudflare KV namespace stores the editable dataset and push subscription.

## Features

- Full-screen camera interface optimized for iOS Safari and Add to Home Screen
- Front/rear camera switching
- Front-camera mirroring
- JPEG image capture resized to 512 pixels wide
- Gemini-generated, flirty one-sentence object compliments
- Spotify playlist playback on scans, with a configurable playlist
- Random care check-ins with configurable topics
- PIN-protected dataset editor
- iOS Web Push subscription support
- Bottom navigation for Home, Camera, Mini Games, and Settings
- Personalized Home greeting and Gemini-generated breakfast, lunch, and dinner suggestions
- Food preference editor with free-text instructions and dietary, avoidance, cuisine, and cooking-style filters
- Meal preferences and suggestions cached on the device; suggestions refresh every 30 minutes while Home is open
- Gluten-free is selected by default; always verify ingredients and allergy safety independently
- TikTok-style, vertically swipeable Mini Games feed with 20 quick playable rounds and separate edge navigation for gameplay gestures
- Settings tab with persistent notification and Spotify controls
- Per-device Spotify connect and logout controls
- Hourly Cloudflare Cron Trigger notifications
- Separate randomized compliment notifications, sent at least one hour apart
- Zero-dependency service worker and VAPID JWT implementation

## How It Works

1. The camera page captures a 512 px-wide JPEG frame.
2. The image is sent to `POST /api/compliment`.
3. The Worker loads the dataset from KV, builds a prompt, and sends the image and prompt to Gemini.
4. If **Play Spotify on scan** is enabled, the Worker starts playback for that device only after Gemini returns a compliment.
5. Gemini's response is returned to the frontend and displayed in the glass card. If there is no active Spotify device, the Settings tab offers a link to wake Spotify.
6. The Home tab retrieves the configured greeting name and requests three meal ideas from Gemini using the saved food preferences and filters. Preferences and suggestions are stored in that device's local storage; fresh suggestions are generated on Home entry when the cache is older than 30 minutes and every 30 minutes while Home remains open.
7. The frontend periodically requests a generated check-in from `POST /api/checkin`.
8. The user can independently enable hourly water alerts and randomized compliment alerts. Separate subscriptions are stored in KV, and the Worker signs and sends Web Push requests with VAPID credentials.
9. The service worker receives the push event, fetches a fresh reminder, and displays an iOS notification.

## Repository Structure

- `index.html` - Main PWA with Home, Camera, Mini Games, and Settings tabs, plus the scanning UI and check-in pop-ups
- `games.js` - Swipeable mini-game feed and the 20 zero-dependency game rounds
- `dataset.html` - PIN-protected editor for the compliment tone and care dataset
- `worker.js` - API routes, Gemini integration, KV storage, VAPID signing, and scheduled push handler
- `sw.js` - Push and notification-click service worker
- `compliments/sw.js` - Separate service worker for compliment notifications
- `manifest.json` - PWA manifest for standalone iOS mode
- `wrangler.jsonc` - Worker, asset, KV, and cron configuration

## Tech Stack

- Vanilla HTML, CSS, and JavaScript
- Cloudflare Workers and Worker Assets
- Cloudflare KV
- Google Gemini API
- Spotify Web API and OAuth
- Web Push API and Web Crypto
- Web App Manifest
- iOS Safari PWA support

## Requirements

- A Cloudflare account
- A Cloudflare Workers deployment with a KV namespace
- A Google Gemini API key
- A Spotify Premium account and Spotify Developer app
- Node.js and npm for Wrangler
- An iPhone running iOS Safari for push notification testing

## Cloudflare Setup

### 1. Create or identify the KV namespace

Create a KV namespace:

```sh
npx wrangler kv namespace create DATASET_KV
```

Update `wrangler.jsonc` with the returned namespace ID:

```jsonc
"kv_namespaces": [
  {
    "binding": "DATASET_KV",
    "id": "YOUR_KV_NAMESPACE_ID"
  }
]
```

The Worker stores the dataset under `dataset`; water and compliment push subscriptions are stored as lists under `push_subs` and `compliment_push_subs`. Existing single-subscription keys are migrated automatically when the corresponding notification schedule runs or a device subscribes.

### 2. Configure secrets

Set each secret in the Cloudflare dashboard or with Wrangler:

```sh
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put TARGET_NAME
npx wrangler secret put EDITOR_PIN
npx wrangler secret put VAPID_PUBLIC_KEY
npx wrangler secret put VAPID_PRIVATE_KEY
npx wrangler secret put SPOTIFY_CLIENT_ID
npx wrangler secret put SPOTIFY_CLIENT_SECRET
```

Required bindings and values:

| Name | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Authenticates requests to the Gemini API |
| `TARGET_NAME` | Name included in generated prompts and fallback text |
| `EDITOR_PIN` | PIN used to authenticate the dataset editor |
| `VAPID_PUBLIC_KEY` | Base64url P-256 public key used by Web Push |
| `VAPID_PRIVATE_KEY` | Base64url P-256 private key scalar used for VAPID signing |
| `SPOTIFY_CLIENT_ID` | Spotify Developer app client ID |
| `SPOTIFY_CLIENT_SECRET` | Spotify Developer app client secret |

Never commit API keys, PINs, private keys, or personal names.

Generate a VAPID key pair with a Web Push VAPID key generator or compatible CLI. Use the generated public key and private-key value for the two Worker secrets. The public key must be a valid P-256 base64url application server key.

### Spotify Developer app

Create a Spotify Developer app with Web API access. Add this exact redirect URI in its settings, replacing the host with the deployed Worker origin:

```text
https://<your-worker-host>/api/spotify/callback
```

In Spotify Development Mode, add each account that will be used for playback to the app's allowed users. Set `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` as Worker Secrets (or local `.dev.vars`). Connect Spotify from **Settings** → **API** on each phone; this does not require the dataset editor PIN. Each browser/PWA storage context creates a persistent device ID in local storage, and the Worker associates its Spotify refresh token with that ID in KV. OAuth prompts the user to confirm the Spotify account, and uses a random, single-use state token stored in KV for 10 minutes and matched against a short-lived HttpOnly cookie. Set the shared playlist in `/dataset.html` after unlocking the editor.

Use **Settings** → **API** to connect or log out. **Play Spotify on scan** is enabled by default and its setting is saved on the device. Logging out removes the saved token from Roomy Cam; revoke the app's access separately in Spotify account settings if desired.

Existing tokens saved under the former shared `spotify_refresh_token` KV key are not assigned to a device. Connect Spotify again from each phone to associate the correct account with that phone.

The connected account needs Spotify Premium and an active Spotify playback device. If a scan cannot find an active device, use **Settings** → **API** → **Tap to Wake Spotify**. Choose or paste a playlist URL/URI in the dataset editor; the default is `spotify:playlist:37i9dQZF1DX8BmpQ9HroVZ`.

If Spotify Development Mode does not allow playback from the default editorial playlist, copy its tracks into a playlist owned by the connected account and select that playlist instead.

### 3. Deploy

From the repository root:

```sh
npx wrangler deploy
```

This deploys `worker.js`, serves the repository assets through `ASSETS`, binds `DATASET_KV`, and enables the hourly cron defined by `0 * * * *`.

No frontend build command or package installation is required.

## Local Development

```sh
npx wrangler dev
```

For local secrets, create `.dev.vars` in the repository root:

```dotenv
GEMINI_API_KEY=...
TARGET_NAME=...
EDITOR_PIN=...
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
SPOTIFY_CLIENT_ID=...
SPOTIFY_CLIENT_SECRET=...
```

Keep `.dev.vars` out of source control. Local camera access also requires a secure context; browser support is usually available at `localhost` or a forwarded HTTPS URL.

## iPhone Setup

1. Open the deployed Worker URL in iOS Safari.
2. Choose **Share** → **Add to Home Screen**.
3. Open Roomy Cam from the Home Screen for standalone PWA behavior.
4. Allow camera access.
5. Open the **Settings** tab → **API** → **Connect Spotify** and authorize the desired Spotify account. Repeat on each phone to connect its account.
6. Open the **Settings** tab → **Notifications** and turn on either notification toggle; allow notification permission when prompted.
7. Open `/dataset.html` and enter `EDITOR_PIN` to customize the playlist and dataset.
8. Enable **Compliments** separately for random compliment notifications.
9. Open the **Home** tab to see meal ideas. Use **Edit food preferences** to add free-text preferences and filters; gluten-free is selected by default. Suggestions refresh every 30 minutes while Home is open.

Push notifications work as an installed PWA notification flow. They may not be available in ordinary Safari tabs or unsupported iOS environments.

## Dataset Editor

The editor is available at `/dataset.html`. It manages:

- **Spotify** - Sets the playlist played when scanning; connect the account using **Settings** → **API**
- **Tone** - Removable tags for the style supplied to the compliment prompt
- **Check-In Subjects** - Topics randomly selected for care check-ins
- **Fine-Tuning Notes** - Personalized rules, facts, or examples randomly sampled during compliment generation

Editor sections expand and collapse from their headings to keep the page compact. The editor sends the PIN in the `x-editor-pin` request header. Saving replaces the `dataset` KV value as JSON.

Default data is used when no dataset or selected field is available:

```json
{
  "tone": "Witty, charming, smooth-talking, playful, no emojis",
  "spotifyPlaylistUri": "spotify:playlist:37i9dQZF1DX8BmpQ9HroVZ",
  "checkinTopics": ["drinking water", "eating something", "going for a walk"],
  "notes": [
    "Keep compliments to one punchy sentence.",
    "Creatively connect the scanned object to their personality or looks."
  ]
}
```

## API Routes

| Method | Route | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/api/home` | None | Returns the configured target name for the Home greeting |
| `POST` | `/api/meal-suggestions` | None | Generates breakfast, lunch, and dinner recipes using `{ "preferences": "...", "filters": { ... } }` |
| `POST` | `/api/compliment` | None | Generates a compliment from `{ "image": "<base64 JPEG>", "deviceId": "<local device ID>", "playSpotify": true }`; playback occurs only after a non-empty Gemini compliment and when enabled |
| `POST` | `/api/checkin` | None | Generates a JSON check-in question and Yes/No replies |
| `GET` | `/api/dataset` | `x-editor-pin` | Reads the current dataset |
| `POST` | `/api/dataset` | `x-editor-pin` | Replaces the current dataset |
| `GET` | `/api/vapid-public-key` | None | Returns the configured VAPID public key |
| `POST` | `/api/subscribe` | None | Adds a device to the water reminder subscription list |
| `POST` | `/api/subscribe-compliments` | None | Adds a device to the compliment subscription list |
| `POST` | `/api/unsubscribe` | None | Removes a device from the water reminder subscription list |
| `POST` | `/api/unsubscribe-compliments` | None | Removes a device from the compliment subscription list |
| `GET` | `/api/spotify/login?deviceId=...` | None | Starts Spotify OAuth for the requesting device and redirects to Spotify |
| `GET` | `/api/spotify/callback` | OAuth state | Completes OAuth and stores that device's refresh token in KV |
| `GET` | `/api/spotify/status?deviceId=...` | None | Checks whether Spotify is connected for that device |
| `POST` | `/api/spotify/logout` | None | Removes the Spotify refresh token for the requesting device |
| `GET` | `/api/water-reminder` | None | Generates a short Gemini water reminder |
| `GET` | `/api/compliment-reminder` | None | Generates a short, notification-sized compliment |

Any route not matched by the API handlers is served as a static asset by `ASSETS`.

## Security

- Keep all credentials in Worker Secrets.
- Do not place personal names or sensitive dataset content in public source files.
- Rotate `EDITOR_PIN`, `GEMINI_API_KEY`, or VAPID keys if they are exposed.
- The dataset editor is protected by the configured PIN, but it is not a substitute for a full user-authentication system.
- Dataset and push-subscription JSON is stored in Cloudflare KV.
- Spotify refresh tokens are stored per device in Cloudflare KV and are never sent to the browser. Device IDs associate browser storage with tokens; they are not user authentication credentials.
- Gemini API requests are proxied through the Worker so the browser does not receive the Gemini API key.

## Cron Behavior

Water reminders run at the start of every hour:

```text
0 * * * *
```

The separate compliment schedule is checked every 15 minutes:

```text
*/15 * * * *
```

Compliment reminders are scheduled at random intervals between one and four hours and use their own push subscription list and service-worker scope. Each schedule sends to all subscribed devices and removes subscriptions whose push endpoints return `404` or `410`. The service worker calls `/api/compliment-reminder` for concise notification text.
