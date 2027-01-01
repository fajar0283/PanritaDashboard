# Security Specification — Panrita Design Studio Orders & Admin Dashboard

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied.
2. **PII Isolation**: Full client WhatsApp phone numbers (`whatsappFull`) and internal production notes (`internalNote`) reside exclusively in `/order_private/{trackerId}`, accessible for `get`, `list`, `update`, and `delete` strictly by verified admins (`isAdmin()`).
3. **No Public Order Enumeration**: Unauthenticated or non-admin users cannot `list` `/order_trackers`. They may only `get` a single document when presenting the exact composite key `{CODE}_{WA4}` (`PRJ-XXXX_1234`).
4. **Atomic Creation**: Creating `/order_private/{trackerId}` requires `existsAfter(/databases/$(database)/documents/order_trackers/$(trackerId))` in the same batch.
5. **Initial State Lock**: Public order creation MUST start at `stage == 0`, `paymentStatus == 'Menunggu DP'`, `finalFileUrl == ''`, and `adminReply == ''`.
6. **Immutable Fields**: `code`, `waLast4`, `trackerId`, and `createdAt` can never change after creation.
7. **Terminal State Lock**: Once `stage == 3` (`File Final`), clients cannot append new revision notes to `/order_trackers/{trackerId}/notes`. Only admins may reopen/update stage or post notes.
8. **Verified Admin Email & Role Check**: `isAdmin()` verifies `request.auth != null && request.auth.token.email_verified == true` AND either matches the bootstrapped studio owner email (`fajararifsy@gmail.com`) or exists in `/admins/$(request.auth.uid)`.

## 2. Dirty Dozen Malicious Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unverified Admin Spoof**: Sign in with email `fajararifsy@gmail.com`, `email_verified: false` -> `list /order_trackers` -> DENIED.
2. **Non-Admin Listing Orders**: Anonymous or random verified Gmail -> `list /order_trackers` -> DENIED.
3. **Non-Admin Reading PII**: Anonymous or random verified Gmail -> `get /order_private/PRJ-2027_8366` -> DENIED.
4. **Public Status Skipping on Create**: Client creates tracker with `stage: 3` or `paymentStatus: "Lunas"` -> DENIED.
5. **Shadow Ghost Field on Create**: Client creates tracker with extra field `isVerified: true` -> DENIED.
6. **Poisoned Document ID**: Client creates `/order_trackers/invalid..id..1234567890` -> DENIED.
7. **Oversized String Attack**: Client creates note with `text` length `> 500` -> DENIED.
8. **Fake Admin Note Spoof**: Unauthenticated client posts note with `authorRole: "admin"` -> DENIED.
9. **Post-Final Client Revision**: Client posts note to `/order_trackers/PRJ-2027_8366/notes` when parent `stage == 3` -> DENIED.
10. **Client Timestamp Forgery**: Client creates tracker with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> DENIED.
11. **Self-Assigned Admin Privilege**: Random user writes `/admins/{uid}` with `{ role: "admin" }` -> DENIED.
12. **Orphaned Private PII Write**: Client creates `/order_private/PRJ-9999_1111` without matching `/order_trackers/PRJ-9999_1111` in the same batch -> DENIED.
