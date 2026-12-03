import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Blueprint-synchronized validation constants from firebase-blueprint.json
export const MAX_DISPLAY_NAME_LENGTH = 40;
export const MAX_ID_LENGTH = 128;
export const MAX_AVATAR_ID_LENGTH = 32;
export const VALID_ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;

export function sanitizeDisplayName(name: string): string {
  const cleaned = name.trim().slice(0, MAX_DISPLAY_NAME_LENGTH);
  return cleaned.length > 0 ? cleaned : 'Sma';
}

export function isValidBlueprintId(id: string, maxLen = MAX_ID_LENGTH): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= maxLen && VALID_ID_PATTERN.test(id);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity test mandated by firebase-integration-rpc
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export interface CloudUserProfile {
  uid: string;
  displayName: string;
  avatarId: string;
  level: number;
  xp: number;
  coins: number;
  gems: number;
  tickets: number;
  matchesPlayed: number;
  matchesWon: number;
}

export async function signInWithGooglePopup(): Promise<User | null> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function syncOrLoadUserProfile(
  user: User,
  defaults: Omit<CloudUserProfile, 'uid'>
): Promise<CloudUserProfile> {
  const uid = user.uid;
  if (!isValidBlueprintId(uid)) {
    throw new Error('Invalid Firebase UID format');
  }
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid,
        displayName: String(data.displayName || defaults.displayName),
        avatarId: String(data.avatarId || defaults.avatarId),
        level: Number(data.level ?? defaults.level),
        xp: Number(data.xp ?? defaults.xp),
        coins: Number(data.coins ?? defaults.coins),
        gems: Number(data.gems ?? defaults.gems),
        tickets: Number(data.tickets ?? defaults.tickets),
        matchesPlayed: Number(data.matchesPlayed ?? defaults.matchesPlayed),
        matchesWon: Number(data.matchesWon ?? defaults.matchesWon),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const newProfile: CloudUserProfile = {
    uid,
    displayName: sanitizeDisplayName(user.displayName || defaults.displayName),
    avatarId: isValidBlueprintId(defaults.avatarId, MAX_AVATAR_ID_LENGTH) ? defaults.avatarId : 'sma',
    level: Math.max(1, Math.min(999, Math.floor(defaults.level))),
    xp: Math.max(0, Math.min(100000000, Math.floor(defaults.xp))),
    coins: Math.max(0, Math.min(1000000000, Math.floor(defaults.coins))),
    gems: Math.max(0, Math.min(100000000, Math.floor(defaults.gems))),
    tickets: Math.max(0, Math.min(999, Math.floor(defaults.tickets))),
    matchesPlayed: Math.max(0, Math.min(1000000, Math.floor(defaults.matchesPlayed))),
    matchesWon: Math.max(0, Math.min(1000000, Math.floor(defaults.matchesWon))),
  };

  try {
    await setDoc(userRef, {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  if (user.email && user.emailVerified) {
    const privatePath = `users/${uid}/private/info`;
    try {
      await setDoc(doc(db, 'users', uid, 'private', 'info'), {
        uid,
        email: user.email.slice(0, 254),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, privatePath);
    }
  }

  return newProfile;
}

export async function updateCloudUserProfile(
  uid: string,
  updates: Partial<Omit<CloudUserProfile, 'uid'>>
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return;
  const userPath = `users/${uid}`;
  const cleanPayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.displayName !== undefined) {
    cleanPayload.displayName = sanitizeDisplayName(updates.displayName);
  }
  if (updates.avatarId !== undefined && isValidBlueprintId(updates.avatarId, MAX_AVATAR_ID_LENGTH)) {
    cleanPayload.avatarId = updates.avatarId;
  }
  if (typeof updates.level === 'number') {
    cleanPayload.level = Math.max(1, Math.min(999, Math.floor(updates.level)));
  }
  if (typeof updates.xp === 'number') {
    cleanPayload.xp = Math.max(0, Math.min(100000000, Math.floor(updates.xp)));
  }
  if (typeof updates.coins === 'number') {
    cleanPayload.coins = Math.max(0, Math.min(1000000000, Math.floor(updates.coins)));
  }
  if (typeof updates.gems === 'number') {
    cleanPayload.gems = Math.max(0, Math.min(100000000, Math.floor(updates.gems)));
  }
  if (typeof updates.tickets === 'number') {
    cleanPayload.tickets = Math.max(0, Math.min(999, Math.floor(updates.tickets)));
  }
  if (typeof updates.matchesPlayed === 'number') {
    cleanPayload.matchesPlayed = Math.max(0, Math.min(1000000, Math.floor(updates.matchesPlayed)));
  }
  if (typeof updates.matchesWon === 'number') {
    cleanPayload.matchesWon = Math.max(0, Math.min(1000000, Math.floor(updates.matchesWon)));
  }

  try {
    await updateDoc(doc(db, 'users', uid), cleanPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}
