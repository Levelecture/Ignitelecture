# Admin API Spec

Admin-only module for managing the sign-up allowlist and users.

## Auth

All endpoints require authentication **and** the `admin` role:

- `Authorization: Bearer <token>` — or session cookie

Non-admins receive `403 Forbidden`.

## List Allowed Emails

`GET /api/admin/allowlist`

**200 OK** — sorted by `createdAt` desc.

```json
{
  "data": [
    {
      "id": "clx1234567890",
      "email": "someone@example.com",
      "createdAt": "2026-09-16T16:00:00.000Z"
    }
  ]
}
```

## Add Allowed Email

`POST /api/admin/allowlist`

Only emails on this list may sign up with Google. Email is trimmed and lowercased before saving.

Request Body :

```json
{
  "email": "someone@example.com"
}
```

**201 Created**

```json
{
  "id": "clx1234567890",
  "email": "someone@example.com",
  "createdAt": "2026-09-16T16:00:00.000Z"
}
```

**409 Conflict** — email already in the allowlist

```json
{
  "error": "Email already in allowlist"
}
```

## Remove Allowed Email

`DELETE /api/admin/allowlist/:id`

**200 OK**

```json
{
  "data": true
}
```

**404 Not Found**

```json
{
  "error": "Not found"
}
```

Note: removing an allowlist entry does not log the user out. Ban them instead to revoke access.

## List Users

`GET /api/admin/users`

**200 OK** — sorted by `createdAt` desc.

```json
{
  "data": [
    {
      "id": "usr123456",
      "name": "Someone",
      "email": "someone@example.com",
      "role": "user",
      "banned": false,
      "banReason": null,
      "banExpires": null,
      "createdAt": "2026-09-16T16:00:00.000Z"
    }
  ]
}
```

## Ban User

`POST /api/admin/users/:id/ban`

Bans the user, revokes their active sessions, and blocks future sign-in. Admins cannot ban themselves.

Request Body (`reason` is optional) :

```json
{
  "reason": "Abuse"
}
```

**200 OK** — the updated user.

```json
{
  "id": "usr123456",
  "name": "Someone",
  "email": "someone@example.com",
  "role": "user",
  "banned": true,
  "banReason": "Abuse",
  "banExpires": null,
  "createdAt": "2026-09-16T16:00:00.000Z"
}
```

**400 Bad Request** — trying to ban your own account

```json
{
  "error": "Cannot ban yourself"
}
```

**404 Not Found**

```json
{
  "error": "Not found"
}
```

## Unban User

`POST /api/admin/users/:id/unban`

**200 OK** — the updated user.

```json
{
  "id": "usr123456",
  "name": "Someone",
  "email": "someone@example.com",
  "role": "user",
  "banned": false,
  "banReason": null,
  "banExpires": null,
  "createdAt": "2026-09-16T16:00:00.000Z"
}
```

**404 Not Found**

```json
{
  "error": "Not found"
}
```
