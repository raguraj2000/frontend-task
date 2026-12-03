# Delivery Tracker – Notes

Setup steps are in `deliverymobileapp/README.md` and `deliverywebapp/README.md`.

## Main decisions

**Mobile (Expo SDK 58, React Native, TypeScript)**
- **Code splitting by job.** Screens in `src/app` only show UI. API calls live in `services/` (one Axios layer, `authApi`, `deliveriesApi`), state lives in `store/` (`authStore`, `changesStore`), logic with state lives in `hooks/` (`useDeliveries`, `useLocation`), and small helpers live in `lib/`. Each file has one job, so it is easy to test and change.
- **Reusable components.** Screens are built from shared pieces in `components/`: `Button`, `Input`, `AppText`, `Screen`, `ScreenHeader`, `StatusChip`, `StatusOption`, `DeliveryCard`, `SkeletonCard`, `OfflineBanner`, `NoticeBar`, `PhotoPicker` and `LocationCard`. Colours, spacing and text styles come from one theme (`theme/tokens.ts`) taken from Figma.
- **Expo Router** with `Stack.Protected` groups for login and the app. After login, the login screen is not in the history, so Back cannot return to it.
- **Tokens in `expo-secure-store`.** The app counts as logged in while a refresh token is saved.
- **One Axios layer (`services/api.ts`).** On a 401, only one refresh call is made. Requests that fail at the same time wait for it, and each one is retried once. A 401 from refresh logs out. A network error during refresh does not.
- **Offline queue with Zustand + `persist` in `expo-sqlite/kv-store`.** The queue is small and read as a whole, so a key-value store is enough. Each change (status, remarks, photo, location) gets its own `changeId`, created once and reused on every retry. The photo is copied into the app's document folder, so it survives closing the app.
- **Sync rules.**
  - Changes are sent oldest first when one is saved, when the app opens, after login and when the internet comes back.
  - No internet or an expired session keeps a change **Waiting**.
  - A server rejection (400, 404, 413, 415, 5xx) makes it **Failed**, with a Retry button.
  - A failed change blocks later changes for the same delivery, so the order is kept.
- **Location never blocks saving.** It waits 15 seconds for a GPS fix, then uses the last known location (showing its age), then shows a weak-signal message. Six states in all, matching the B9 screens.
- **Forms with react-hook-form + zod.** The login form's rules are one zod schema (valid email, password required). react-hook-form shows the field errors and blocks a second submit while signing in.
- **Dates with date-fns.** Dates are formatted with `format`, `parseISO` and `formatDistanceToNow` (for example, how old the last known location is). The web app uses the same library.
- **FlashList** for the 500-item list, so scrolling stays smooth.

**Web (React 19, Vite, TypeScript, Tailwind)**
- **Code splitting by job.** Pages in `pages/` only show UI. API calls live in `services/` (one Axios layer, `authApi`, `deliveriesApi`), the session lives in `store/authStore`, loading lives in `hooks/` (`useDeliveries`, `useDebounce`), and helpers live in `lib/`. Reusable pieces are in `components/ui/` (`Button`, `Input`, `Select`, `Card`, `Banner`, `Skeleton`, `EmptyState`, `Pagination`, `StatusChip`) and delivery pieces are in `components/deliveries/`.
- **Forms with react-hook-form + zod.** The login form uses the same zod rules as the mobile app (valid email, password required), so both apps give the same messages.
- **Dates with date-fns.** The same library as the mobile app, so dates look the same in both apps.
- **Tokens.** The access token is kept in memory only. The refresh token is kept in localStorage with Zustand `persist`, so a reload keeps the user logged in. An httpOnly cookie would be safer, but the server has to set it.
- **Reusable table.** `DataTable` takes typed columns (`Column<Delivery>[]`).
- **Screen sizes.** Full table at 1280 px, Address and PIN code hidden at 768 px, cards at 360 px.

**Tests:** Jest on mobile (36 tests: token refresh, offline sync, login, delivery list, update screen) and Vitest on web (26 tests).

## What is pending

- Checking the update screen by hand on a 360×640 screen with the keyboard open.
- Background sync while the app is closed (the brief allows syncing only while it is open).

## What I would improve

- **Refresh-token rotation.** The mock API's refresh token expires 10 minutes after login, so even an active driver is logged out. With rotation, every refresh would also return a new refresh token.
- **An API address setting on the login screen,** so one APK works on any network.
- **Clearer Changes screen.** When a change waits behind a failed one, it should say so.
- **End-to-end tests:** Maestro for the mobile app (login, offline save, sync after the network comes back) and Cypress for the web app (login, search, filters in the URL, pagination).
- **Package versions:** pin versions instead of `^` ranges, keep test tools in `devDependencies`, and check them with `npx expo install --check` and `npx expo-doctor`.
- **Function names:** make some names clearer and more consistent across both apps, so it is obvious what each function does.
- **Less AI, more of my own decisions:** write more of the code and the tests myself, and use AI mainly for review.

## Two people updating the same delivery

The API keeps the last change it receives (last write wins). If a driver and someone else both update delivery 1001, whichever request reaches the server last wins, and the other change is silently lost. The `changeId` only prevents the *same* change from being applied twice; it does not detect two *different* changes.

A better design:
- The client sends the delivery's `updatedAt` (or a version number) it last saw.
- The server rejects the update with **409 Conflict** if the delivery changed since then.
- The app shows the change as Failed with "Changed by someone else", so the driver can reload and decide.

## AI tools

- **Tool and model:** Claude (claude.ai app), model Claude Opus 5.5, high effort.
- **My decisions:** the tech stack, the plan, the folder structure and the reusable components.
- **What Claude did:**
  - wrote the tests and the important functions: token refresh, offline queue, location and photo picker on mobile; token refresh, page loading, URL filters and `DataTable` on web
  - reviewed the code against the brief and found bugs (a missing location field, a double save on a fast double tap)
  - read the Figma file through the Figma connector to compare screens
- **Skills and rules files:**
  - `deliverymobileapp/AGENTS.md` holds the rules for AI agents in the Expo project.
  - Claude skills used: `expo-senior` (Expo project rules) and `rn-premium-ui` (React Native UI rules).
- I read, ran and tested all code, and I can explain or change any part of it.
