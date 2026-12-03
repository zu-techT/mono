/**
 * Phase 0 Test Runner Specification for Firestore Security Rules
 * Verifies all Dirty Dozen adversarial payloads return PERMISSION_DENIED.
 */

export interface DirtyDozenTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on UserProfile',
    collectionPath: '/users/uid_victim',
    operation: 'create',
    auth: { uid: 'uid_attacker', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'uid_victim', displayName: 'Spoofed' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow Field Injection on UserProfile',
    collectionPath: '/users/uid_1',
    operation: 'update',
    auth: { uid: 'uid_1', email: 'u1@example.com', email_verified: true },
    payload: { displayName: 'Sma', isSuperAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    collectionPath: '/users/uid_unverified',
    operation: 'create',
    auth: { uid: 'uid_unverified', email: 'unverified@example.com', email_verified: false },
    payload: { uid: 'uid_unverified', displayName: 'Unverified' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'PII Leak via Cross-User Get',
    collectionPath: '/users/uid_victim/private/info',
    operation: 'get',
    auth: { uid: 'uid_attacker', email: 'attacker@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Orphaned Subcollection Write without Parent User',
    collectionPath: '/users/uid_orphan/private/info',
    operation: 'create',
    auth: { uid: 'uid_orphan', email: 'orphan@example.com', email_verified: true },
    payload: { uid: 'uid_orphan', email: 'orphan@example.com' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Denial-of-Wallet Oversized DisplayName',
    collectionPath: '/users/uid_1',
    operation: 'update',
    auth: { uid: 'uid_1', email: 'u1@example.com', email_verified: true },
    payload: { displayName: 'A'.repeat(500) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'ID Poisoning Attack on MatchRecord',
    collectionPath: '/matches/bad$id*!',
    operation: 'create',
    auth: { uid: 'uid_1', email: 'u1@example.com', email_verified: true },
    payload: { matchId: 'bad$id*!', hostUid: 'uid_1' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immortal Field Mutation (createdAt / uid)',
    collectionPath: '/users/uid_1',
    operation: 'update',
    auth: { uid: 'uid_1', email: 'u1@example.com', email_verified: true },
    payload: { uid: 'uid_2' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    collectionPath: '/users/uid_1',
    operation: 'update',
    auth: { uid: 'uid_1', email: 'u1@example.com', email_verified: true },
    payload: { updatedAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Terminal State Re-opening on Completed Match',
    collectionPath: '/matches/match_1',
    operation: 'update',
    auth: { uid: 'uid_1', email: 'u1@example.com', email_verified: true },
    payload: { status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Privilege Escalation on AdminConfig',
    collectionPath: '/adminConfigs/default',
    operation: 'update',
    auth: { uid: 'uid_regular', email: 'player@example.com', email_verified: true },
    payload: { startingCash: 99999999 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Value Poisoning on Update (coins as string)',
    collectionPath: '/users/uid_1',
    operation: 'update',
    auth: { uid: 'uid_1', email: 'u1@example.com', email_verified: true },
    payload: { coins: 'UNLIMITED' },
    expectedResult: 'PERMISSION_DENIED',
  },
];
