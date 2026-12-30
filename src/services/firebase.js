// ============================================================
// Konfigurasi Firebase (Authentication + Cloud Firestore).
//
// Mode default aplikasi adalah MOCK MODE (localStorage) sehingga
// seluruh fitur dapat dicoba tanpa API key. Firebase hanya
// diinisialisasi bila VITE_DATA_MODE=firebase dan konfigurasi
// lengkap tersedia di .env (lihat .env.example).
//
// Keamanan: nilai konfigurasi web Firebase bersifat publik.
// Jangan pernah menaruh private key / service account di frontend.
// Perlindungan data dilakukan lewat Firestore Security Rules
// (lihat firestore.rules) dan Firebase Authentication.
// ============================================================

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const DATA_MODE = import.meta.env.VITE_DATA_MODE === 'firebase' ? 'firebase' : 'mock';
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let firebasePromise = null;

/** Inisialisasi Firebase secara lazy; mengembalikan null di Mock Mode. */
export async function getFirebase() {
  if (DATA_MODE !== 'firebase' || !isFirebaseConfigured) return null;
  if (!firebasePromise) {
    firebasePromise = (async () => {
      const [{ initializeApp }, { getAuth }, { getFirestore }] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);
      const app = initializeApp(firebaseConfig);
      return { app, auth: getAuth(app), db: getFirestore(app) };
    })();
  }
  return firebasePromise;
}

/**
 * Koleksi Firestore yang dirancang untuk CekFakta.
 * Skema field lengkap: docs/DATABASE.md
 */
export const FIRESTORE_COLLECTIONS = {
  users: 'users',
  checks: 'checks',
  articles: 'articles',
  references: 'references',
  feedback: 'feedback',
  bookmarks: 'bookmarks',
  notifications: 'notifications',
  activityLogs: 'activity_logs',
};
