// ============================================================
// MockDatabaseService — database simulasi berbasis localStorage.
//
// Antarmuka koleksi ini sengaja dibuat menyerupai Firestore
// (list / get / insert / update / remove per koleksi) agar
// migrasi ke Cloud Firestore tidak memerlukan penulisan ulang
// halaman dan komponen. Lihat docs/DATABASE.md.
// ============================================================
import { DEMO_USERS, SEED_ARTICLES, SEED_REFERENCES } from '../data/seed.js';
import { hashPassword, uid } from '../utils/helpers.js';

const DB_KEY = 'cekfakta_db_v1';
const SESSION_KEY = 'cekfakta_session_v1';

export const COLLECTIONS = [
  'users', 'checks', 'articles', 'references',
  'feedback', 'bookmarks', 'notifications', 'activity_logs', 'quiz_scores',
];

function emptyDb() {
  return Object.fromEntries(COLLECTIONS.map((c) => [c, []]));
}

function seedDb() {
  const db = emptyDb();
  db.users = DEMO_USERS.map(({ password, ...user }) => ({
    ...user,
    passwordHash: hashPassword(password),
    avatarColor: user.role === 'admin' ? '#1D4ED8' : '#10B981',
  }));
  db.articles = structuredClone(SEED_ARTICLES);
  db.references = structuredClone(SEED_REFERENCES);
  db.activity_logs = [{
    id: uid('log'), userId: 'system', action: 'Database demonstrasi diinisialisasi',
    createdAt: new Date().toISOString(),
  }];
  return db;
}

export function readDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const db = seedDb();
      localStorage.setItem(DB_KEY, JSON.stringify(db));
      return db;
    }
    const parsed = JSON.parse(raw);
    const db = { ...emptyDb(), ...parsed };
    return db;
  } catch {
    return seedDb();
  }
}

export function writeDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export const MockDatabaseService = {
  list(collection) {
    return [...(readDb()[collection] || [])];
  },
  get(collection, id) {
    return (readDb()[collection] || []).find((item) => item.id === id) || null;
  },
  insert(collection, item) {
    const db = readDb();
    const record = { id: item.id || uid(collection.slice(0, 4)), ...item };
    db[collection] = [record, ...(db[collection] || [])];
    writeDb(db);
    return record;
  },
  update(collection, id, patch) {
    const db = readDb();
    let updated = null;
    db[collection] = (db[collection] || []).map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, ...patch, id: item.id };
      return updated;
    });
    writeDb(db);
    return updated;
  },
  remove(collection, id) {
    const db = readDb();
    const before = (db[collection] || []).length;
    db[collection] = (db[collection] || []).filter((item) => item.id !== id);
    writeDb(db);
    return db[collection].length < before;
  },
  removeWhere(collection, predicate) {
    const db = readDb();
    const before = (db[collection] || []).length;
    db[collection] = (db[collection] || []).filter((item) => !predicate(item));
    writeDb(db);
    return before - db[collection].length;
  },
  reset() {
    localStorage.removeItem(DB_KEY);
    localStorage.removeItem(SESSION_KEY);
    return readDb();
  },
};

export function logActivity(userId, action) {
  return MockDatabaseService.insert('activity_logs', {
    userId: userId || 'guest',
    action,
    createdAt: new Date().toISOString(),
  });
}

export function notify(userId, title, message) {
  if (!userId || userId === 'guest') return null;
  return MockDatabaseService.insert('notifications', {
    userId, title, message, read: false, createdAt: new Date().toISOString(),
  });
}

// --- Sesi (simulasi) ---
export function saveSession(userId, remember = true) {
  const payload = JSON.stringify({ userId, at: Date.now() });
  if (remember) localStorage.setItem(SESSION_KEY, payload);
  else sessionStorage.setItem(SESSION_KEY, payload);
}
export function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
