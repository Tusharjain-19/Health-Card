import { describe, expect, it } from 'vitest';
import {
  formatDoctorId,
  formatHealthId,
  generateDoctorId,
  generateHealthId,
  generateOrgCode,
  looksLikeMobileNumber,
  validateDoctorId,
  validateHealthId,
  validateOrgCode,
} from './verhoeff.js';

describe('Verhoeff ID utilities', () => {
  it('generates and validates 14-digit Health IDs', () => {
    for (let i = 0; i < 20; i++) {
      const id = generateHealthId();
      expect(id).toHaveLength(14);
      expect(validateHealthId(id)).toBe(true);
      expect(validateHealthId(formatHealthId(id))).toBe(true);
    }
  });

  it('catches single-digit typos and adjacent transpositions in Health ID', () => {
    const id = generateHealthId();
    const last = Number(id[13]);
    const mutated = id.slice(0, 13) + String((last + 1) % 10);
    expect(validateHealthId(mutated)).toBe(false);

    // Swap two adjacent differing digits
    for (let i = 0; i < 13; i++) {
      if (id[i] !== id[i + 1]) {
        const swapped = id.slice(0, i) + id[i + 1] + id[i] + id.slice(i + 2);
        expect(validateHealthId(swapped)).toBe(false);
        break;
      }
    }
  });

  it('generates 10-digit Doctor IDs starting with 1-5 (never 6-9)', () => {
    for (let i = 0; i < 20; i++) {
      const id = generateDoctorId();
      expect(id).toHaveLength(10);
      expect(/^[1-5]/.test(id)).toBe(true);
      expect(validateDoctorId(id)).toBe(true);
      expect(looksLikeMobileNumber(id)).toBe(false);
      expect(formatDoctorId(id)).toMatch(/^\d{5} \d{5}$/);
    }
  });

  it('generates and validates Org codes', () => {
    const prefixes = ['HSP', 'LAB', 'PHR', 'INS'] as const;
    for (const p of prefixes) {
      const code = generateOrgCode(p);
      expect(validateOrgCode(code)).toBe(true);
    }
  });

  it('flags Indian mobile numbers starting with 6-9', () => {
    expect(looksLikeMobileNumber('9845011223')).toBe(true);
    expect(looksLikeMobileNumber('5845011223')).toBe(false);
  });
});
