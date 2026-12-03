# Delivery Tracker – Mobile app (Android)

Driver app built with Expo SDK 58, React Native and TypeScript. The driver logs in, sees all 500 deliveries, and updates one with a status, remarks, a delivery-note photo and the GPS location. Updates work offline: they are saved on the phone and sent automatically once the internet is back.

## What you need

- Node.js 22.13 or later
- An Android emulator (Android Studio) or an Android phone on the same Wi-Fi as your computer
- The mock API from `../mock-api`, running

## 1. Start the mock API

```bash
cd ../mock-api
npm install
npm start
```

It runs on port 4000. Keep it running.

## 2. Set the API address

Create a file called `.env.local` in this folder (`deliverymobileapp`). It is not in git.

```
EXPO_PUBLIC_API_URL=http://10.0.2.2:4000
```

| Where the app runs              | Value                                                                  |
| ------------------------------- | ---------------------------------------------------------------------- |
| Android Studio emulator         | `http://10.0.2.2:4000`                                                 |
| Android phone on the same Wi-Fi | `http://YOUR-COMPUTER-IP:4000` (the mock API prints it when it starts) |

To check a phone can reach the API, open `http://YOUR-COMPUTER-IP:4000/deliveries` in the phone's browser. A "401" message means it works. On Windows, allow Node.js through the firewall on private networks if asked.

## 3. Install and run

```bash
npm install
npx expo start
```

Press `a` to open the emulator, or scan the QR code with Expo Go on the phone.

Log in with **driver@example.com** / **driver123**.

## Tests

```bash
npm test
```

36 tests (Jest + jest-expo + React Native Testing Library):

| File                                           | What it checks                                                                                                                                                                                            |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/services/__tests__/api.test.ts`           | Token refresh: refresh and retry once, 3 requests failing together share 1 refresh, refresh 401 logs out, network error during refresh does NOT log out, login 401 does not refresh                       |
| `src/store/__tests__/changesStore.test.ts`     | Offline sync: saved with the photo copy, network error keeps it waiting and the retry uses the same `changeId`, 400 becomes Failed and Retry sends it, 401 keeps it waiting, oldest first, sent only once |
| `src/store/__tests__/authStore.test.ts`        | Session check on app start, tokens saved in secure storage, sign out keeps unsent changes                                                                                                                 |
| `src/__tests__/LoginScreen.test.tsx`           | Field errors, right password, wrong password message, no-internet message                                                                                                                                 |
| `src/hooks/__tests__/useDeliveries.test.ts`    | First page, next page, error and Retry, pull to refresh                                                                                                                                                   |
| `src/services/__tests__/deliveriesApi.test.ts` | The PATCH form: `changeId`, status, remarks, photo, all four location fields                                                                                                                              |
| `src/__tests__/DeliveryDetailScreen.test.tsx`  | Update screen: Delivered needs a photo, one change with photo and location, saves without location, a double tap saves only once, offline message, opens from the API                                     |

Also: `npx tsc --noEmit` (types) and `npx expo lint`.

## Build the APK

Needs Android Studio (Android SDK and JDK 17). The API address in `.env.local` is built into the APK, so set it first.

```bash
npx expo prebuild -p android --clean
cd android
./gradlew assembleRelease        # Windows PowerShell: .\gradlew assembleRelease
```

The APK is at `android/app/build/outputs/apk/release/app-release.apk`. Install it with:

```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

Plain `http` is allowed for this test app with `expo-build-properties` (`usesCleartextTraffic: true` in `app.json`), because the mock API has no HTTPS. If you change `.env.local`, run `./gradlew clean` before building again.

## Folder structure

```
src/
  app/                      Screens (Expo Router). Every file here is a route.
    _layout.tsx             Login guard, sync when the app opens or the internet comes back
    (auth)/login.tsx        Login
    (delivery)/index.tsx    A4–A10 Delivery list
    (delivery)/delivery/[id].tsx  B1–B9 Update a delivery
    (delivery)/changes.tsx  C1 Changes (waiting / sent / failed)
  components/               Reusable UI: Button, Input, AppText, cards, PhotoPicker, LocationCard...
  hooks/                    useDeliveries (paging), useLocation (GPS states)
  services/                 api.ts (Axios + token refresh), authApi, deliveriesApi, authStorage
  store/                    authStore (logged in or not), changesStore (offline queue)
  lib/                      Small helpers: navigation, in-memory delivery cache, save notice
  theme/                    Colours, spacing, text styles from Figma
  types/                    Delivery and change types
```

## How it works

**Login and tokens.** Both tokens are kept in `expo-secure-store`. The app counts as logged in while a refresh token is saved. Login and the app are separate `Stack.Protected` groups, so after login the login screen is not in the history and Back cannot return to it.

**Token refresh (`services/api.ts`).** The access token lasts 30 seconds. On a 401, one refresh call is made and the failed request is retried once. Other requests that fail at the same time wait for that same refresh. If the refresh returns 401, the session is over and the driver goes back to login. If the refresh fails because there is no internet, the driver stays logged in.

**Offline changes (`store/changesStore.ts`).**

- Save creates one change (status, remarks, photo, location) with its own `changeId`. It is stored with Zustand `persist` in `expo-sqlite/kv-store`, so it survives closing the app. The photo is copied into the app's document folder.
- Changes are sent oldest first when a change is saved, the app opens, the driver logs in, or the internet comes back.
- No internet or an expired session: the change stays **Waiting**. The server rejected it (400, 404, 413, 415, 5xx): **Failed** with a Retry button. Later changes for the same delivery wait until the failed one is retried, so the order is kept.
- A retry always uses the same `changeId`. If the server saved a change but the response was lost, it is not applied twice.

**Location.** GPS works without internet. The screen shows one of six messages: getting location, captured, weak signal, last known location (with its age), permission off, location services off. Saving never waits for location.

**Photo.** Take a photo or choose from the gallery, then retake or remove it. Required only when changing to Delivered. If camera permission is denied, the app explains why and offers Open settings, and the gallery still works. A cancelled pick does nothing. A photo that cannot be opened shows a message.

## Decisions and trade-offs

- **Zustand + persist instead of a SQLite table.** The queue is small (a few changes) and is read as a whole, so a key-value store is enough and simpler.
- **Sync while the app is open.** The brief allows this. Background sync would need a background task.
- **Photo quality 0.6** keeps photos well under the 5 MB API limit.

## Two people updating the same delivery

The API keeps the last change it receives (last write wins), so one person's update can silently replace another's. A better API would send the delivery's `updatedAt` (or a version number) with each update and return **409 Conflict** if it changed in between. The app would then show the change as Failed with a "changed by someone else" message, and the driver could reload and decide.

## Not done / next steps

- Refresh-token rotation, so an active driver is not logged out 10 minutes after login (the mock API's refresh token has a fixed expiry).
- An API address setting on the login screen, so one APK works on any network.
- Background sync when the app is closed.

## AI tools

- **My decisions:** the tech stack (Expo SDK 58, Expo Router, Zustand with persist, expo-secure-store, Axios, react-hook-form + zod, FlashList, date-fns, Jest), the plan, the folder structure and the reusable components.
- **Claude Opus 5.5 (high effort):** wrote the tests and the important functions: token refresh (`services/api.ts`), the offline queue (`store/changesStore.ts`), location states (`hooks/useLocation.ts`) and the photo picker. It also reviewed the code against the brief and found bugs (a missing location field, double save on a fast double tap).
- `AGENTS.md` holds the rules given to AI coding agents for this Expo project.
- I read, ran and tested all code before committing.
