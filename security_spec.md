# MELODY WORLD — Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Verified Identity Gate**: No user may read or write `users/{userId}`, `playlists`, `favorites`, or `recent` unless `request.auth != null`, `request.auth.uid == userId`, and `request.auth.token.email_verified == true`.
2. **PII Isolation**: `users/{userId}` contains `email` and is readable (`get`) strictly by its owner; `list` on `/users` is unconditionally denied (`if false`).
3. **Ownership Immutability**: `uid`, `ownerId`, `id`, and `createdAt` cannot be modified after document creation.
4. **Strict Key Allowlisting**: Shadow fields (`isAdmin`, `role`, `verified`, etc.) are rejected on both `create` and `update`.
5. **Server Timestamps**: `createdAt`, `updatedAt`, and `playedAt` must equal `request.time`.
6. **Bounded Strings & Arrays**: All strings have explicit `.size()` bounds; `songIds` on playlists is capped at 200 items; document IDs match `^[a-zA-Z0-9_-]+$`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Profile Read**: Anonymous `get(/users/user123)` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` attempting `create` on `/users/user123/playlists/pl1` -> `PERMISSION_DENIED`.
3. **Cross-User Playlist Theft**: User A (`uid: userA`) reading `/users/userB/playlists/pl1` -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Create**: User A creating `/users/userA/playlists/pl1` with `ownerId: "userB"` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: User A creating profile with extra `isAdmin: true` field -> `PERMISSION_DENIED`.
6. **Ghost Field on Update**: User A updating playlist `name` along with `ownerId: "userB"` -> `PERMISSION_DENIED`.
7. **User Enumeration Scrape**: User A calling `list(/users)` -> `PERMISSION_DENIED`.
8. **Backdated Timestamp Spoof**: User A creating favorite with client-supplied `createdAt` != `request.time` -> `PERMISSION_DENIED`.
9. **Resource Poisoning (Oversized Name)**: User A creating playlist with 500-char `name` (> 100 limit) -> `PERMISSION_DENIED`.
10. **Path ID Poisoning**: User A creating document at `/users/userA/playlists/bad$id!@#` -> `PERMISSION_DENIED`.
11. **Unbounded Array Attack**: User A updating playlist with 201 `songIds` (> 200 limit) -> `PERMISSION_DENIED`.
12. **Type Confusion Attack**: User A updating `totalPlays` to `"unlimited"` (string instead of int/number) -> `PERMISSION_DENIED`.
