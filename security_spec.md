# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path not explicitly matched is denied (`allow read, write: if false`).
2. **PII & Profile Isolation**: `users/{userId}` contains `email` and Smart Card financial state (`cardBalance`). Only the owner (`request.auth.uid == userId`) or a verified admin may `get` or `write` it; `list` on `/users` is denied for non-admins.
3. **Subcollection Master Gate**: `/users/{userId}/transactions/{txId}` requires `exists(/databases/$(database)/documents/users/$(userId))` and `userId == request.auth.uid`.
4. **Owner-Scoped List Enforcement**: `/routes/{routeId}` and `/bookings/{bookingId}` forbid blanket `list`; `allow list` strictly requires `isSignedIn() && resource.data.userId == request.auth.uid` (or `isAdmin()`).
5. **Immutable Identity & Timestamps**: `uid`, `userId`, `cardNumber`, and `createdAt` are immutable once created. All `createdAt` on create and `updatedAt` on update must equal `request.time`.
6. **Terminal State Locking**: Once a `TicketBooking` reaches `status` of `'used'` or `'expired'`, non-admins cannot modify it.
7. **Admin-Only Reference Data**: `/stations/{stationId}`, `/schedules/{lineId}`, and `/fares/{slabId}` are readable by clients (with bounded `list`) and writable only by verified admins (`admins/{uid}` or verified admin email).

## 2. "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Booking Create**: Anonymous user attempts `POST /bookings/b1` -> Denied (`!isSignedIn()`).
2. **Identity Spoofing on Booking**: User A creates `/bookings/b2` with `userId: "userB"` -> Denied (`incoming().userId == request.auth.uid`).
3. **Ghost / Shadow Field Injection on Profile**: User A creates `/users/userA` with extra field `isAdmin: true` -> Denied (`keys().hasOnly(...)`).
4. **Cross-User Profile Read (PII Leak)**: User A reads `/users/userB` -> Denied (`!isOwner(userB)`).
5. **Blanket User List Scraping**: User A runs `getDocs(collection(db, 'users'))` -> Denied (`allow list: if isAdmin()`).
6. **Negative / Excessive Card Balance Tampering**: User A updates `/users/userA` with `cardBalance: 999999` or `-50` -> Denied (`cardBalance >= 0 && cardBalance <= 50000`).
7. **Client-Forged Timestamp**: User A creates `/bookings/b3` with `createdAt: Timestamp(2020-01-01)` -> Denied (`createdAt == request.time`).
8. **Immutable Field Mutation**: User A updates `/users/userA` changing `cardNumber` or `createdAt` -> Denied (`affectedKeys().hasOnly(['displayName', 'photoURL', 'cardBalance', 'updatedAt'])`).
9. **Terminal Booking State Reversal**: User A updates `/bookings/b_used` from `status: "used"` back to `status: "active"` -> Denied (terminal state lock).
10. **ID Poisoning (1KB+ Path ID)**: User A creates `/routes/<200-char-invalid-id>` -> Denied (`isValidId(routeId)`).
11. **Unbounded List Query on Bookings**: User A queries `/bookings` without `where('userId', '==', uid)` -> Denied (`resource.data.userId == request.auth.uid` in `allow list`).
12. **Non-Admin Station Tampering**: Regular user attempts to modify `/stations/red_1` fare or name -> Denied (`!isAdmin()`).
