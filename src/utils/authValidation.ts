import { UserRole } from '../types/learning';

export interface AuthValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function validateLoginInput(email: string, password: string): AuthValidationResult {
  const errors: Record<string, string> = {};
  const cleanEmail = email.trim();

  if (!cleanEmail) {
    errors.email = 'Email wajib diisi.';
  } else if (!isValidEmail(cleanEmail)) {
    errors.email = 'Format email tidak valid.';
  }

  if (!password) {
    errors.password = 'Kata sandi wajib diisi.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateRegisterInput(
  name: string,
  email: string,
  password: string,
  confirmPassword: string,
): AuthValidationResult {
  const errors: Record<string, string> = {};
  const cleanName = name.trim();
  const cleanEmail = email.trim();

  if (!cleanName) {
    errors.name = 'Nama lengkap wajib diisi.';
  } else if (cleanName.length < 2) {
    errors.name = 'Nama minimal 2 karakter.';
  } else if (cleanName.length > 80) {
    errors.name = 'Nama maksimal 80 karakter.';
  }

  if (!cleanEmail) {
    errors.email = 'Email wajib diisi.';
  } else if (!isValidEmail(cleanEmail)) {
    errors.email = 'Format email tidak valid.';
  }

  if (!password) {
    errors.password = 'Kata sandi wajib diisi.';
  } else if (password.length < 6) {
    errors.password = 'Kata sandi minimal 6 karakter.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Konfirmasi kata sandi wajib diisi.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function mapFirebaseAuthError(error: unknown): string {
  const raw =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code ?? '')
      : error instanceof Error
        ? error.message
        : String(error);

  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
    return 'Email atau kata sandi tidak sesuai. Periksa kembali lalu coba lagi.';
  }
  if (raw.includes('auth/user-not-found')) {
    return 'Akun dengan email tersebut belum terdaftar.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.';
  }
  if (raw.includes('auth/invalid-email')) {
    return 'Format email tidak valid.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
  }
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Login Email & Kata Sandi belum diaktifkan di Firebase Console. Aktifkan melalui Authentication → Sign-in method → Email/Password.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Terlalu banyak percobaan gagal. Tunggu beberapa saat sebelum mencoba lagi.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Login dengan Google dibatalkan sebelum selesai.';
  }
  if (raw.includes('auth/popup-blocked')) {
    return 'Jendela pop-up diblokir browser. Izinkan pop-up untuk melanjutkan.';
  }
  if (raw.includes('auth/network-request-failed')) {
    return 'Koneksi internet bermasalah. Pastikan jaringan aktif lalu coba lagi.';
  }
  return 'Autentikasi gagal. Periksa data Anda lalu coba kembali.';
}

/**
 * Only allows safe http(s) URLs, root-relative paths, or empty string.
 * Explicitly blocks javascript:, data:, vbscript:, and unknown schemes.
 */
export function isSafeMediaUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.length > 500) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function slugifyId(text: string, fallbackPrefix = 'item'): string {
  const slug = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (slug.length >= 2) {
    return slug;
  }
  return `${fallbackPrefix}-${Date.now()}`;
}

export function getPostLoginPage(role: UserRole): 'admin' | 'beranda' {
  return role === 'ADMIN' ? 'admin' : 'beranda';
}
