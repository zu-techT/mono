# Monopoly Deluxe 3D — Phase 0 Payload-First Security Specification

## 1. Data Invariants
1. **Identity & Ownership (`UserProfile`)**: A `/users/{userId}` document can only be created or updated by an authenticated, email-verified user whose `request.auth.uid == userId` and `incoming().uid == userId`, OR by a verified Admin (`isAdmin()`). `createdAt` and `uid` are immortal after creation.
2. **PII Isolation (`UserPrivateInfo`)**: `/users/{userId}/private/{docId}` stores `email` and is readable/writable strictly by `request.auth.uid == userId` (with parent `/users/{userId}` existence check via Master Gate) or `isAdmin()`. Blanket signed-in reads are forbidden.
3. **Match Integrity & Terminal State Locking (`MatchRecord`)**: `/matches/{matchId}` requires `hostUid == request.auth.uid` on creation. Once `existing().status == 'completed'` or `'abandoned'`, further non-admin updates are locked.
4. **Admin Governance (`AdminConfig`)**: `/adminConfigs/{configId}` can only be created, updated, or deleted by `isAdmin()`.
5. **Temporal Integrity**: All `createdAt` (on create) and `updatedAt` (on create/update) fields must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Payload 1 (Identity Spoofing on UserProfile)**: Authenticated user `uid_attacker` creates `/users/uid_victim` with `uid: "uid_victim"`. -> `PERMISSION_DENIED`
2. **Payload 2 (Shadow Field Injection on UserProfile)**: Owner sends `isVerifiedAdmin: true` ghost key in `/users/{uid}`. -> `PERMISSION_DENIED`
3. **Payload 3 (Unverified Email Write)**: User with `email_verified: false` attempts to create `/users/{uid}`. -> `PERMISSION_DENIED`
4. **Payload 4 (PII Leak via Cross-User Get)**: User `uid_attacker` attempts `get(/users/uid_victim/private/info)`. -> `PERMISSION_DENIED`
5. **Payload 5 (Orphaned Subcollection Write)**: User attempts to create `/users/{uid}/private/info` when parent `/users/{uid}` does not exist. -> `PERMISSION_DENIED`
6. **Payload 6 (Denial-of-Wallet Oversized DisplayName)**: User submits `displayName` with 5,000 characters (`> 40`). -> `PERMISSION_DENIED`
7. **Payload 7 (ID Poisoning Attack)**: User creates `/matches/invalid$id!with*spaces` failing `^[a-zA-Z0-9_\-]+$`. -> `PERMISSION_DENIED`
8. **Payload 8 (Immortal Field Mutation)**: User updates `/users/{uid}` changing `createdAt` or `uid`. -> `PERMISSION_DENIED`
9. **Payload 9 (Client Timestamp Forgery)**: User updates `/users/{uid}` with a past/future `updatedAt` != `request.time`. -> `PERMISSION_DENIED`
10. **Payload 10 (Terminal State Re-opening on MatchRecord)**: Host attempts to update a match whose `status` is already `'completed'`. -> `PERMISSION_DENIED`
11. **Payload 11 (Privilege Escalation on AdminConfig)**: Non-admin user attempts to update `/adminConfigs/main`. -> `PERMISSION_DENIED`
12. **Payload 12 (Value Poisoning on Update)**: Owner updates `/users/{uid}` setting `coins` to a string `"999999999"` instead of an integer within bounds. -> `PERMISSION_DENIED`
