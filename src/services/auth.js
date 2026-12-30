// AuthService — autentikasi SIMULASI (Mock Mode).
// Di produksi gunakan Firebase Authentication; kata sandi tidak
// pernah disimpan di Firestore. Hash di sini hanya untuk demo.
import { MockDatabaseService, clearSession, logActivity, readSession, saveSession } from './db.js';
import { hashPassword, isValidEmail, sanitizeText } from '../utils/helpers.js';

const publicUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return rest;
};

export const AuthService = {
  currentUser() {
    const session = readSession();
    if (!session?.userId) return null;
    return publicUser(MockDatabaseService.get('users', session.userId));
  },

  register({ name, email, password }) {
    const cleanName = sanitizeText(name);
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (cleanName.length < 3) throw new Error('Nama lengkap minimal 3 karakter.');
    if (!isValidEmail(cleanEmail)) throw new Error('Format email tidak valid.');
    if (!password || password.length < 8) throw new Error('Kata sandi minimal 8 karakter.');
    const exists = MockDatabaseService.list('users').some((u) => u.email === cleanEmail);
    if (exists) throw new Error('Email sudah terdaftar. Silakan masuk.');
    const user = MockDatabaseService.insert('users', {
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      role: 'user',
      avatarColor: '#2563EB',
      createdAt: new Date().toISOString(),
    });
    saveSession(user.id, true);
    logActivity(user.id, 'Mendaftar akun baru');
    return publicUser(user);
  },

  login({ email, password, remember = true }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) throw new Error('Format email tidak valid.');
    if (!password) throw new Error('Kata sandi wajib diisi.');
    const user = MockDatabaseService.list('users').find((u) => u.email === cleanEmail);
    if (!user || user.passwordHash !== hashPassword(password)) {
      throw new Error('Email atau kata sandi salah. Periksa kembali atau gunakan akun demo.');
    }
    saveSession(user.id, remember);
    logActivity(user.id, 'Masuk ke aplikasi');
    return publicUser(user);
  },

  logout(userId) {
    if (userId) logActivity(userId, 'Keluar dari aplikasi');
    clearSession();
  },

  updateProfile(userId, { name }) {
    const cleanName = sanitizeText(name);
    if (cleanName.length < 3) throw new Error('Nama lengkap minimal 3 karakter.');
    const updated = MockDatabaseService.update('users', userId, { name: cleanName });
    logActivity(userId, 'Memperbarui profil');
    return publicUser(updated);
  },

  listUsers() {
    return MockDatabaseService.list('users').map(publicUser);
  },
};
