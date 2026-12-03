import { describe, expect, it } from 'vitest';
import {
  createEmergencyContactSchema,
  indianMobileSchema,
  orgRegistrationSchema,
  patientPersonalSchema,
  pincodeSchema,
} from './application.js';

describe('Public application Zod schemas', () => {
  it('validates Indian mobile numbers', () => {
    expect(indianMobileSchema.safeParse('9845011223').success).toBe(true);
    expect(indianMobileSchema.safeParse('5845011223').success).toBe(false);
    expect(indianMobileSchema.safeParse('98450112').success).toBe(false);
  });

  it('validates Indian PIN codes', () => {
    expect(pincodeSchema.safeParse('560038').success).toBe(true);
    expect(pincodeSchema.safeParse('060038').success).toBe(false);
  });

  it('validates exact and estimated DOB', () => {
    expect(
      patientPersonalSchema.safeParse({
        fullName: 'Ananya Rao',
        dobEstimated: false,
        dob: '2001-03-14',
        sex: 'Female',
        bloodGroup: 'B+',
      }).success,
    ).toBe(true);

    expect(
      patientPersonalSchema.safeParse({
        fullName: 'Ramesh Kumar',
        dobEstimated: true,
        estimatedYear: 1968,
        sex: 'Male',
        bloodGroup: 'Unknown',
      }).success,
    ).toBe(true);

    expect(
      patientPersonalSchema.safeParse({
        fullName: 'Future Person',
        dobEstimated: false,
        dob: '2099-01-01',
        sex: 'Other',
        bloodGroup: 'O+',
      }).success,
    ).toBe(false);
  });

  it('rejects emergency contact mobile equal to applicant mobile', () => {
    const schema = createEmergencyContactSchema('9845011223');
    expect(
      schema.safeParse({ name: 'Ravi Rao', relation: 'Father', mobile: '9845011223' }).success,
    ).toBe(false);
    expect(
      schema.safeParse({ name: 'Ravi Rao', relation: 'Father', mobile: '9845099887' }).success,
    ).toBe(true);
  });

  it('validates discriminated org registration schemas', () => {
    expect(
      orgRegistrationSchema.safeParse({
        orgType: 'hospital',
        act: 'KPME',
        registrationNo: 'KPME-BLR-2024-8821',
        validTill: '2028-12-31',
        beds: 120,
        specialities: 'Cardiology, General Medicine',
      }).success,
    ).toBe(true);
  });
});
