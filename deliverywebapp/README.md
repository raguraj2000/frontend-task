# Delivery Tracker – Web app

Office staff web app built with React 19, Vite, TypeScript and Tailwind CSS. Staff log in and browse all deliveries with search, a status filter and pages. The layout is a full table on desktop, a smaller table on tablet and cards on phones.

## What you need

- Node.js 22.13 or later
- The mock API from `../mock-api`, running

## 1. Start the mock API

```bash
cd ../mock-api
npm install
npm start
```

It runs on port 4000. Keep it running.

## 2. Set the API address

Create a file called `.env.local` in this folder (`deliverywebapp`). It is not in git.

```
VITE_API_URL=http://localhost:4000
```

## 3. Install and run

```bash
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173) and log in with **staff@example.com** / **staff123**.

## Scripts

| Command            | What it does                    |
| ------------------ | ------------------------------- |
| `npm run dev`      | Start the app in development    |
| `npm run build`    | Type check and build to `dist/` |
| `npm run preview`  | Serve the built app             |
| `npm test`         | Run tests in watch mode         |
| `npm run test:run` | Run tests once                  |
| `npm run lint`     | Lint with oxlint                |

## Tests

Vitest + Testing Library (jsdom):

| File                                         | What it checks                                                                                                                                                                            |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/services/api.test.ts`                   | Token refresh: refresh and retry once, several requests failing together share 1 refresh, refresh 401 logs out, network error during refresh does NOT log out, login 401 does not refresh |
| `src/store/authStore.test.ts`                | Login keeps both tokens, only the refresh token is saved in localStorage, sign out clears both                                                                                            |
| `src/pages/LoginPage.test.tsx`               | Field errors without calling the API, email and password sent, wrong password banner, no-connection message                                                                               |
| `src/pages/DeliveriesPage.test.tsx`          | Filters in the URL: a link opens the same list, a wrong page or status is ignored, a new status resets to page 1, Clear filters empties the URL                                           |
| `src/hooks/useDeliveries.test.ts`            | Loading then data, error and Retry, new request when the page changes                                                                                                                     |
| `src/components/ui/Pagination.test.tsx`      | Range and page number, Previous/Next disabled at the ends, Next asks for the next page                                                                                                    |
| `src/components/ui/table/DataTable.test.tsx` | Reusable table: headers and rows from columns, column class on header and cells                                                                                                           |
| `src/lib/format.test.ts`                     | Date format                                                                                                                                                                               |

## Folder structure

```
src/
  App.tsx                   Routes: /login (guests only) and / (logged in only)
  pages/                    LoginPage, DeliveriesPage
  components/
    ui/                     Reusable: Button, Input, Select, Card, Banner, Skeleton, EmptyState, Pagination, StatusChip
    ui/table/               Table parts + DataTable (reusable table built from a columns list)
    deliveries/             DeliveryTable, DeliveryCard, DeliveryList, DeliveryFilters
  hooks/                    useDeliveries (loads one page), useDebounce (search waits 400 ms)
  services/                 api.ts (Axios + token refresh), authApi, deliveriesApi
  store/                    authStore (Zustand)
  lib/                      cn (class names), format (dates with date-fns)
  types/                    Delivery types
```

## How it works

**Tokens.** The access token (30 seconds) is kept in memory only. The refresh token is saved in localStorage with Zustand `persist`, so a page reload keeps you logged in. An httpOnly cookie would be safer, but it has to be set by the server, and this API returns tokens in JSON.

**Token refresh (`services/api.ts`).** On a 401, one refresh call is made and the request is retried once. Requests that fail at the same time wait for the same refresh. A 401 from refresh logs the user out and the router sends them to `/login`. A network error does not log them out.

**Routes.** `RequireAuth` and `GuestOnly` wrappers in `App.tsx`. After login, `/login` redirects to `/`, so Back does not show the login page again.

**Deliveries page.** Page, search and status live in the URL (`/?page=2&search=kurinji&status=Pending`, read with `useSearchParams`). A reload or a shared link shows the same list, and Back goes to the previous filter. Typing replaces the URL instead of adding a Back step for every letter. The values are sent to the API, which does the filtering and paging. Search waits 400 ms after typing stops. An old request is cancelled when the filters change, so a slow response cannot overwrite a newer one. The page shows loading, error with Retry, and empty (with Clear filters when a filter is on).

**Reusable table.** `DataTable` takes a list of typed columns (`Column<Delivery>[]`): each column has a title and a function that shows one row's value. `DeliveryTable` is just the column list.

**Screen sizes.**

- 1280 px and up: the full table.
- 768 px: the table without Address and PIN code.
- 360 px: cards.

## Two people updating the same delivery

The API keeps the last change it receives (last write wins). A better API would send the delivery's `updatedAt` (or a version number) with each update and return **409 Conflict** when it changed in between, so the user can reload and decide.

## Not done / next steps

- Refresh token in an httpOnly cookie (needs a server change).
- Refresh-token rotation, so an active user is not logged out 10 minutes after login.

## AI tools

- **My decisions:** the tech stack (React 19, Vite, React Router, Zustand, Axios, react-hook-form + zod, Tailwind CSS, clsx, date-fns, Vitest), the plan, the folder structure and the reusable components.
- **Claude Opus 5.5 (high effort):** wrote the tests and the important functions: token refresh (`services/api.ts`), loading pages (`hooks/useDeliveries.ts`), filters in the URL (`pages/DeliveriesPage.tsx`) and the reusable `DataTable`. It also reviewed the code against the brief.
- I read, ran and tested all code before committing.
