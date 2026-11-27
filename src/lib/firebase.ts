import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import firebaseAppletConfig from '../../firebase-applet-config.json';

function cleanConfigValue(
  envValue: string | undefined,
  fallbackValue: string | undefined,
  placeholderPrefix = 'remixed-'
): string {
  const envTrimmed = envValue?.trim() || '';
  if (envTrimmed && !envTrimmed.startsWith(placeholderPrefix)) {
    return envTrimmed;
  }
  const fallbackTrimmed = fallbackValue?.trim() || '';
  if (fallbackTrimmed && !fallbackTrimmed.startsWith(placeholderPrefix)) {
    return fallbackTrimmed;
  }
  return '';
}

const firebaseConfig = {
  apiKey: cleanConfigValue(
    import.meta.env.VITE_FIREBASE_API_KEY,
    firebaseAppletConfig.apiKey
  ),
  authDomain: cleanConfigValue(
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    firebaseAppletConfig.authDomain
  ),
  projectId: cleanConfigValue(
    import.meta.env.VITE_FIREBASE_PROJECT_ID,
    firebaseAppletConfig.projectId
  ),
  storageBucket: cleanConfigValue(
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    firebaseAppletConfig.storageBucket
  ),
  messagingSenderId: cleanConfigValue(
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    firebaseAppletConfig.messagingSenderId
  ),
  appId: cleanConfigValue(
    import.meta.env.VITE_FIREBASE_APP_ID,
    firebaseAppletConfig.appId
  ),
};

const configuredDatabaseId = cleanConfigValue(
  import.meta.env.VITE_FIREBASE_DATABASE_ID,
  firebaseAppletConfig.firestoreDatabaseId
);

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let googleProviderInstance: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  authInstance = getAuth(app);
  dbInstance =
    configuredDatabaseId && configuredDatabaseId !== '(default)'
      ? getFirestore(app, configuredDatabaseId)
      : getFirestore(app);
  googleProviderInstance = new GoogleAuthProvider();
  googleProviderInstance.setCustomParameters({ prompt: 'select_account' });
}

export const auth = authInstance;
export const db = dbInstance;
export const googleProvider = googleProviderInstance;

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
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = authInstance?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testFirestoreConnection() {
  if (!dbInstance) return;
  try {
    await getDocFromServer(doc(dbInstance, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error(
        'Firestore client appears offline. Verify your Firebase configuration.'
      );
    }
  }
}

void testFirestoreConnection();
