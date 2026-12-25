/**
 * Security utilities: input sanitization, rate-limiting, and brute-force protection.
 */

// 1. Input Sanitization
export function sanitizeText(input: string, maxLength: number = 200): string {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '') // Strip HTML tags
    .replace(/[\u0000-\u001F\u007F]/g, '') // Strip control characters
    .trim()
    .slice(0, maxLength);
}

// 2. Phone Validation & Normalization
export function validatePhoneNumber(phone: string): { isValid: boolean; cleaned: string; formatted: string } {
  if (!phone || typeof phone !== 'string') {
    return { isValid: false, cleaned: '', formatted: '' };
  }

  // Strip all non-digit characters except leading plus
  const hasPlus = phone.trim().startsWith('+');
  const digitsOnly = phone.replace(/\D/g, '');

  // Valid international/Indian phone numbers usually have 10 to 14 digits
  const isValid = digitsOnly.length >= 10 && digitsOnly.length <= 14;

  return {
    isValid,
    cleaned: digitsOnly,
    formatted: hasPlus ? `+${digitsOnly}` : digitsOnly,
  };
}

// 3. Form Submission Rate-Limiting (Prevents spamming / bot abuse)
const COOLDOWN_KEY = 'whv_form_last_submission';
const DEFAULT_COOLDOWN_MS = 10000; // 10 seconds between submissions

export function checkSubmissionRateLimit(cooldownMs: number = DEFAULT_COOLDOWN_MS): {
  allowed: boolean;
  remainingSec: number;
} {
  try {
    const lastTime = sessionStorage.getItem(COOLDOWN_KEY);
    if (!lastTime) return { allowed: true, remainingSec: 0 };

    const elapsed = Date.now() - parseInt(lastTime, 10);
    if (elapsed < cooldownMs) {
      const remainingSec = Math.ceil((cooldownMs - elapsed) / 1000);
      return { allowed: false, remainingSec };
    }
  } catch {
    // In case sessionStorage is blocked
  }
  return { allowed: true, remainingSec: 0 };
}

export function recordFormSubmission(): void {
  try {
    sessionStorage.setItem(COOLDOWN_KEY, Date.now().toString());
  } catch {
    // Ignore storage errors
  }
}

// 4. Admin PIN Verification & Brute-Force Lockout
const PIN_ATTEMPTS_KEY = 'whv_admin_pin_attempts';
const PIN_LOCKOUT_KEY = 'whv_admin_pin_lockout';
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes lockout

export function getPinLockoutStatus(): { locked: boolean; remainingSec: number } {
  try {
    const lockoutUntil = localStorage.getItem(PIN_LOCKOUT_KEY);
    if (!lockoutUntil) return { locked: false, remainingSec: 0 };

    const remaining = parseInt(lockoutUntil, 10) - Date.now();
    if (remaining > 0) {
      return { locked: true, remainingSec: Math.ceil(remaining / 1000) };
    }
    // Lockout expired
    localStorage.removeItem(PIN_LOCKOUT_KEY);
    localStorage.removeItem(PIN_ATTEMPTS_KEY);
  } catch {
    // Fallback
  }
  return { locked: false, remainingSec: 0 };
}

export function verifyAdminPin(enteredPin: string): { success: boolean; error?: string } {
  const lockout = getPinLockoutStatus();
  if (lockout.locked) {
    const minutes = Math.ceil(lockout.remainingSec / 60);
    return {
      success: false,
      error: `Too many failed attempts. Security lockout active for ${minutes} min.`,
    };
  }

  // Configured in .env as VITE_ADMIN_PIN, defaults to 'whv2025'
  const expectedPin = (import.meta.env.VITE_ADMIN_PIN || 'whv2025').trim();
  const isMatch = enteredPin.trim() === expectedPin;

  try {
    if (isMatch) {
      localStorage.removeItem(PIN_ATTEMPTS_KEY);
      localStorage.removeItem(PIN_LOCKOUT_KEY);
      return { success: true };
    }

    const currentAttempts = parseInt(localStorage.getItem(PIN_ATTEMPTS_KEY) || '0', 10) + 1;
    localStorage.setItem(PIN_ATTEMPTS_KEY, currentAttempts.toString());

    if (currentAttempts >= MAX_ATTEMPTS) {
      localStorage.setItem(PIN_LOCKOUT_KEY, (Date.now() + LOCKOUT_MS).toString());
      return {
        success: false,
        error: `Account locked for 15 minutes due to ${MAX_ATTEMPTS} incorrect attempts.`,
      };
    }

    return {
      success: false,
      error: `Incorrect PIN. ${MAX_ATTEMPTS - currentAttempts} attempts remaining before lockout.`,
    };
  } catch {
    return { success: isMatch };
  }
}
