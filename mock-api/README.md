# Delivery Tracker mock API

A small API for building and testing the Delivery Tracker apps. Run it on your own computer only. Do not put it on a public server.

All data is made up. Please use sample photos, not real documents or personal pictures.

## Setup

You need Node.js 18 or later.

```
npm install
npm start
```

The API starts on port 4000 and prints the addresses you can use. Stop it with Ctrl+C.

Data is kept in memory. Restarting the API resets all deliveries, signs everyone out and removes uploaded photos. Keep it running while you test offline sync.

## Test logins

| Use | Email | Password |
|---|---|---|
| Mobile app | driver@example.com | driver123 |
| Web app | staff@example.com | staff123 |

Both logins can use every endpoint.

## Connecting the apps

| Where the app runs | API address |
|---|---|
| Web browser on the same computer | http://localhost:4000 |
| Android Studio emulator | http://10.0.2.2:4000 |
| Android phone on the same Wi-Fi | http://YOUR-COMPUTER-IP:4000 |

For a phone:

- Use the address printed when the API starts. If there are several, pick the one for your Wi-Fi.
- Allow Node.js through the firewall on private networks if your computer asks.
- Open `http://YOUR-COMPUTER-IP:4000/deliveries` in the phone's browser. A "401" style message means the phone can reach the API.
- Use a network you trust. Anyone on the same network can reach the API while it runs.
- An Android APK blocks plain `http` by default. If you build one, allow it for this test app.

## Settings

| Name | Default | Meaning |
|---|---|---|
| PORT | 4000 | Port number |
| HOST | 0.0.0.0 | Use 127.0.0.1 to allow only this computer. A phone then cannot connect. |
| ACCESS_TOKEN_SECONDS | 30 | Access token lifetime |
| REFRESH_TOKEN_SECONDS | 600 | Refresh token lifetime, counted from login |

Windows PowerShell:

```
$env:ACCESS_TOKEN_SECONDS=300
npm start
```

PowerShell keeps the value until you close the window or run `Remove-Item Env:ACCESS_TOKEN_SECONDS`.

macOS or Linux:

```
ACCESS_TOKEN_SECONDS=300 npm start
```

## Endpoints

Errors are returned as `{ "message": "..." }`.

### POST /auth/login

JSON body:

```json
{ "email": "driver@example.com", "password": "driver123" }
```

Returns `accessToken` and `refreshToken`. Wrong details return 401.

### POST /auth/refresh

JSON body:

```json
{ "refreshToken": "..." }
```

Returns a new `accessToken`. The refresh token stays the same and keeps its first expiry time. An invalid or expired token returns 401.

### Deliveries

All `/deliveries` endpoints need this header, or they return 401:

```
Authorization: Bearer <accessToken>
```

### GET /deliveries

| Query | Default | Notes |
|---|---|---|
| page | 1 | Starts at 1 |
| limit | 10 | 1 to 100 |
| search | | Part of the order number or customer name, any letter case |
| status | | Pending, In transit or Delivered |

Results are ordered by scheduled date, then order number. A page past the end returns an empty list.

```json
{ "items": [], "page": 1, "limit": 10, "total": 500 }
```

### GET /deliveries/:id

Use the delivery's `id`, not its order number. An unknown id returns 404.

```json
{
  "id": "1001",
  "orderNumber": "DO-1001",
  "customer": "Kurinji Demo Stores",
  "address": "Plot 12, Demo Street, Adyar",
  "pinCode": "600020",
  "quantity": 24,
  "status": "In transit",
  "scheduledDate": "2026-11-29",
  "remarks": null,
  "location": null,
  "photoUrl": null
}
```

After an update with a location, `location` looks like this:

```json
{ "latitude": 13.0067, "longitude": 80.2576, "accuracy": 8, "recordedAt": "2026-11-29T09:41:00+05:30" }
```

`photoUrl` is a path such as `/uploads/<name>.jpg`. Add it to the API address to open the photo. The photo link needs no token.

Some records already have the status Delivered with no photo.

### PATCH /deliveries/:id

Send `multipart/form-data`.

| Field | Required | Notes |
|---|---|---|
| changeId | Yes | A unique id for this change, up to 100 characters. Keep it the same on every retry. |
| status | Yes | Pending, In transit or Delivered |
| remarks | No | Up to 500 characters. Leave it out to keep the old value. Send it empty to clear it. |
| photo | When changing to Delivered | JPEG or PNG file, up to 5 MB |
| latitude | No | Send all four location fields, or none |
| longitude | No | |
| accuracy | No | In metres |
| locationRecordedAt | No | ISO 8601, for example 2026-11-29T09:41:00+05:30 |

Returns the delivery.

- A `changeId` that was already processed returns 200 with the current delivery. Nothing is changed, even if the other fields are different. Never use the same id for two changes.
- A rejected update changes nothing, and its `changeId` is not marked as processed.
- Leaving out the photo or location keeps the old value.
- If two different changes update the same delivery, the one received last wins.

| Status code | Meaning |
|---|---|
| 400 | A field is missing or wrong, or a photo is required |
| 401 | The access token is missing, invalid or expired |
| 404 | Delivery not found |
| 413 | The photo is larger than 5 MB |
| 415 | The request is not multipart/form-data |

In React Native, add the photo to `FormData` as an object with `uri`, `name` and `type`.

Example with curl on macOS or Linux (in Windows PowerShell, use `curl.exe` and put it on one line):

```
curl -X PATCH http://localhost:4000/deliveries/1001 \
  -H "Authorization: Bearer <accessToken>" \
  -F "changeId=change-1" \
  -F "status=Delivered" \
  -F "photo=@note.jpg"
```

### POST /test/drop-next-update

No body or token. The next update that is saved gets no response: the connection is closed. This happens once for each call. Rejected updates and repeated ids do not use it up.

macOS or Linux:

```
curl -X POST http://localhost:4000/test/drop-next-update
```

Windows PowerShell:

```
Invoke-RestMethod -Method Post http://localhost:4000/test/drop-next-update
```

Send an update next. Your app sees a network error although the change was saved. A retry with the same `changeId` must succeed without applying it again.

## Request log

The terminal shows one line for each request, with the method, path, result and time taken. You can use it to see token refresh calls. A dropped response is shown as `saved, response dropped`.

## Tests

```
npm test
```

## Folder structure

```
mock-api/
  src/
    server.js        Starts the API
    app.js           Puts the app together
    config.js        Settings and test logins
    data/            Sample records and in-memory storage
    middleware/      Token check, request log and error replies
    routes/          Auth, delivery and test endpoints
    utils/           Tokens, input checks, photos and errors
  tests/             API tests
  uploads/           Uploaded photos
```
