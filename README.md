# Delivery Tracker

The Delivery Tracker has two apps that share one mock API:

- **Mobile app (Android):** drivers update their deliveries with status, remarks, a delivery-note photo and the GPS location, and it works offline.
- **Web app:** office staff browse all deliveries with search, a status filter and pages.

## What is in this repo

| Folder / file | What it is |
|---|---|
| [`mock-api/`](mock-api) | The mock API we were given: Express on port 4000, 500 deliveries |
| [`deliverymobileapp/`](deliverymobileapp) | Driver app: Expo SDK 58, React Native, TypeScript ([README](deliverymobileapp/README.md)) |
| [`deliverywebapp/`](deliverywebapp) | Office app: React 19, Vite, TypeScript, Tailwind ([README](deliverywebapp/README.md)) |
| [`NOTES.md`](NOTES.md) | Main decisions, what is pending, what I would improve, two people updating the same delivery, AI tools |

## What you need

- Node.js 22.13 or later
- Git
- For the mobile app: Android Studio (Android SDK, an emulator, JDK 17) or an Android phone on the same Wi-Fi

## Run everything on a new machine

**1. Get the code**

```bash
git clone https://github.com/raguraj2000/frontend-task.git
cd frontend-task
```

**2. Start the mock API.** Keep this terminal open.

```bash
cd mock-api
npm install
npm start
```

It runs on `http://localhost:4000`. To try it with longer tokens, start it like this in Windows PowerShell: `$env:ACCESS_TOKEN_SECONDS=300; $env:REFRESH_TOKEN_SECONDS=3600; npm start`

**3. Web app.** Use a new terminal.

```bash
cd deliverywebapp
npm install
```

Create a file called `deliverywebapp/.env.local` containing:

```
VITE_API_URL=http://localhost:4000
```

Then run:

```bash
npm run dev
```

Open http://localhost:5173.

**4. Mobile app.** Use a new terminal.

```bash
cd deliverymobileapp
npm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
npx expo start                  # press "a" to open the Android emulator
```

`.env.example` uses `http://10.0.2.2:4000`, which is how the Android emulator reaches your computer. For a phone, change it to `http://YOUR-COMPUTER-IP:4000`. The mock API prints this address when it starts.

## Logins

| App | Email | Password |
|---|---|---|
| Mobile | driver@example.com | driver123 |
| Web | staff@example.com | staff123 |

## Tests

| Folder | Command | What runs |
|---|---|---|
| `deliverymobileapp` | `npm test` | 36 Jest tests: token refresh (including several requests failing together), offline sync, login, delivery list, update screen |
| `deliverywebapp` | `npm run test:run` | 26 Vitest tests: token refresh, login, filters in the URL, reusable table, pagination |
| `mock-api` | `npm test` | The API's own tests |

## Android APK

The APK is sent with the submission. To build it yourself, follow "Build the APK" in [`deliverymobileapp/README.md`](deliverymobileapp/README.md). The mock API uses plain `http`, so the APK allows it (`usesCleartextTraffic`).

## More details

- How each app works, its folder structure and its tests: [mobile README](deliverymobileapp/README.md), [web README](deliverywebapp/README.md)
- Decisions, pending work, improvements and AI tools: [NOTES.md](NOTES.md)
