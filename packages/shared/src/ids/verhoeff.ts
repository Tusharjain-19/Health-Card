// Verhoeff check-digit tables (dihedral group D5)
const D: readonly (readonly number[])[] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const P: readonly (readonly number[])[] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

const INV: readonly number[] = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

export function computeVerhoeffDigit(digitsWithoutCheck: string): number {
  if (!/^\d+$/.test(digitsWithoutCheck)) {
    throw new Error('Verhoeff input must contain only digits');
  }
  let c = 0;
  const rev = digitsWithoutCheck.split('').reverse();
  for (let i = 0; i < rev.length; i++) {
    const digit = Number(rev[i]);
    c = D[c]![P[(i + 1) % 8]![digit]!]!;
  }
  return INV[c]!;
}

export function verifyVerhoeff(fullDigits: string): boolean {
  if (!/^\d+$/.test(fullDigits) || fullDigits.length < 2) return false;
  let c = 0;
  const rev = fullDigits.split('').reverse();
  for (let i = 0; i < rev.length; i++) {
    const digit = Number(rev[i]);
    c = D[c]![P[i % 8]![digit]!]!;
  }
  return c === 0;
}

export function isWeakPattern(digits: string): boolean {
  if (/^(\d)\1+$/.test(digits)) return true; // all identical e.g. 11111...
  // sequential ascending or descending runs of 5+
  for (let i = 0; i <= digits.length - 5; i++) {
    let asc = true;
    let desc = true;
    for (let j = 1; j < 5; j++) {
      const prev = Number(digits[i + j - 1]);
      const curr = Number(digits[i + j]);
      if (curr !== (prev + 1) % 10) asc = false;
      if (curr !== (prev + 9) % 10) desc = false;
    }
    if (asc || desc) return true;
  }
  return false;
}

function randomDigits(len: number): string {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += Math.floor(Math.random() * 10).toString();
  }
  return out;
}

/** 14-digit Health ID: 13 random non-weak digits + 1 Verhoeff check digit */
export function generateHealthId(): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    const first = String(1 + Math.floor(Math.random() * 9)); // avoid leading 0
    const body = first + randomDigits(12);
    const check = computeVerhoeffDigit(body);
    const full = `${body}${check}`;
    if (!isWeakPattern(full)) return full;
  }
  throw new Error('Failed to generate non-weak Health ID');
}

export function normalizeDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function validateHealthId(raw: string): boolean {
  const digits = normalizeDigits(raw);
  return digits.length === 14 && !isWeakPattern(digits) && verifyVerhoeff(digits);
}

export function formatHealthId(raw: string): string {
  const d = normalizeDigits(raw);
  if (d.length !== 14) return raw;
  return `${d.slice(0, 4)} ${d.slice(4, 9)} ${d.slice(9, 14)}`;
}

/** 10-digit Doctor ID: first digit 1-5 (never looks like Indian mobile 6-9) + 8 digits + Verhoeff */
export function generateDoctorId(): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    const first = String(1 + Math.floor(Math.random() * 5));
    const body = first + randomDigits(8);
    const check = computeVerhoeffDigit(body);
    const full = `${body}${check}`;
    if (!isWeakPattern(full)) return full;
  }
  throw new Error('Failed to generate non-weak Doctor ID');
}

export function validateDoctorId(raw: string): boolean {
  const d = normalizeDigits(raw);
  return d.length === 10 && /^[1-5]/.test(d) && !isWeakPattern(d) && verifyVerhoeff(d);
}

export function formatDoctorId(raw: string): string {
  const d = normalizeDigits(raw);
  if (d.length !== 10) return raw;
  return `${d.slice(0, 5)} ${d.slice(5, 10)}`;
}

export type OrgPrefix = 'HSP' | 'LAB' | 'PHR' | 'INS';

export function generateOrgCode(prefix: OrgPrefix): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    const body = String(1 + Math.floor(Math.random() * 9)) + randomDigits(6);
    const check = computeVerhoeffDigit(body);
    const full = `${body}${check}`;
    if (!isWeakPattern(full)) {
      return `${prefix} ${full.slice(0, 4)} ${full.slice(4, 8)}`;
    }
  }
  throw new Error('Failed to generate non-weak Org code');
}

export function validateOrgCode(raw: string): boolean {
  const m = raw.trim().toUpperCase().match(/^(HSP|LAB|PHR|INS)\s*(\d{4})\s*(\d{4})$/);
  if (!m) return false;
  const digits = `${m[2]}${m[3]}`;
  return !isWeakPattern(digits) && verifyVerhoeff(digits);
}

/** Warns staff if they accidentally typed an Indian mobile number (10 digits starting 6-9) */
export function looksLikeMobileNumber(raw: string): boolean {
  const d = normalizeDigits(raw);
  return d.length === 10 && /^[6-9]/.test(d);
}
