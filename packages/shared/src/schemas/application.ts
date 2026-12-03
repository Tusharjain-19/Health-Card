import { z } from 'zod';

export const indianMobileSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number starting with 6–9');

export const pincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code');

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(120, 'Name must be under 120 characters')
  .regex(/^[A-Za-z\s.'-]+$/, 'Use letters, spaces, dots, hyphens, or apostrophes only');

export const patientPersonalSchema = z
  .object({
    fullName: fullNameSchema,
    dobEstimated: z.boolean().default(false),
    dob: z.string().optional(),
    estimatedYear: z.coerce.number().int().min(1906).max(2026).optional(),
    sex: z.enum(['Female', 'Male', 'Other']),
    bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']),
  })
  .superRefine((val, ctx) => {
    if (val.dobEstimated) {
      if (!val.estimatedYear) {
        ctx.addIssue({ code: 'custom', path: ['estimatedYear'], message: 'Enter birth year' });
      }
    } else {
      if (!val.dob) {
        ctx.addIssue({ code: 'custom', path: ['dob'], message: 'Enter date of birth' });
      } else {
        const d = new Date(val.dob);
        const now = new Date();
        if (Number.isNaN(d.getTime()) || d > now) {
          ctx.addIssue({ code: 'custom', path: ['dob'], message: 'Date of birth cannot be in the future' });
        } else if (now.getFullYear() - d.getFullYear() > 120) {
          ctx.addIssue({ code: 'custom', path: ['dob'], message: 'Age cannot exceed 120 years' });
        }
      }
    }
  });

export const patientAddressSchema = z.object({
  line1: z.string().trim().min(3, 'Enter house / street address'),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'Enter city or town'),
  district: z.string().trim().min(2, 'Enter district'),
  state: z.string().trim().min(2, 'Select state / UT'),
  pincode: pincodeSchema,
});

export const createEmergencyContactSchema = (applicantMobile?: string) =>
  z.object({
    name: fullNameSchema,
    relation: z.string().trim().min(2, 'Enter relation (e.g. Father, Spouse)'),
    mobile: indianMobileSchema.refine(
      (m) => !applicantMobile || m !== applicantMobile,
      'Emergency contact mobile must differ from applicant mobile',
    ),
  });

export const patientPublicProfileSchema = z.object({
  showEmergencyContact: z.boolean().default(true),
  showAllergies: z.boolean().default(false),
  allergiesNote: z.string().trim().max(300).optional(),
});

export const orgDetailsSchema = z.object({
  orgName: z.string().trim().min(3, 'Enter registered organisation name'),
  addressLine1: z.string().trim().min(3, 'Enter street address'),
  city: z.string().trim().min(2, 'Enter city'),
  state: z.string().trim().min(2, 'Select state'),
  pincode: pincodeSchema,
  officialPhone: indianMobileSchema,
  officialEmail: z.string().trim().email('Enter a valid official email'),
});

export const orgRegistrationSchema = z.discriminatedUnion('orgType', [
  z.object({
    orgType: z.literal('hospital'),
    act: z.enum(['CEA', 'KPME', 'State Clinical Act']),
    registrationNo: z.string().trim().min(3, 'Enter registration number'),
    validTill: z.string().min(1, 'Enter validity date'),
    beds: z.coerce.number().int().min(1, 'Enter bed count'),
    specialities: z.string().trim().min(2, 'Enter key specialities'),
  }),
  z.object({
    orgType: z.literal('lab'),
    act: z.string().trim().min(2, 'Enter registration act'),
    registrationNo: z.string().trim().min(3, 'Enter registration number'),
    pathologistName: fullNameSchema,
    pathologistCouncilReg: z.string().trim().min(3, 'Enter council registration number'),
    nablNo: z.string().trim().optional(),
  }),
  z.object({
    orgType: z.literal('pharmacy'),
    drugLicenceForm20: z.string().trim().min(3, 'Enter Form 20 licence number'),
    drugLicenceForm21: z.string().trim().min(3, 'Enter Form 21 licence number'),
    validTill: z.string().min(1, 'Enter licence validity date'),
    pharmacistName: fullNameSchema,
    pharmacistCouncilReg: z.string().trim().min(3, 'Enter State Pharmacy Council reg no.'),
    gstin: z.string().trim().regex(/^[0-9A-Z]{15}$/, 'Enter valid 15-character GSTIN'),
  }),
  z.object({
    orgType: z.literal('insurer'),
    entityKind: z.enum(['Insurer', 'TPA']),
    irdaiRegNo: z.string().trim().min(3, 'Enter IRDAI registration / TPA licence no.'),
    cinOrPan: z.string().trim().min(10, 'Enter valid CIN or PAN'),
  }),
]);

export const signatorySchema = z.object({
  signatoryName: fullNameSchema,
  designation: z.string().trim().min(2, 'Enter designation'),
  signatoryMobile: indianMobileSchema,
});

export const doctorPersonalSchema = z.object({
  fullName: fullNameSchema,
  dob: z.string().min(1, 'Enter date of birth'),
  sex: z.enum(['Female', 'Male', 'Other']),
  email: z.string().trim().email('Enter a valid email address'),
});

export const doctorRegistrationSchema = z.object({
  councilRegNo: z.string().trim().min(3, 'Enter NMC / State Medical Council registration number'),
  medicalCouncil: z.string().trim().min(2, 'Enter issuing Medical Council name'),
  degree: z.string().trim().min(2, 'Enter medical qualification (e.g. MBBS, MD)'),
  specialisation: z.string().trim().min(2, 'Enter primary specialisation'),
  experienceYears: z.coerce.number().int().min(0).max(70),
  affiliatedHospital: z.string().trim().optional(),
});

export const trackLookupSchema = z.object({
  refNo: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^APP-\d{4}-\d{6}$/, 'Format must be APP-YYYY-NNNNNN'),
  mobile: indianMobileSchema,
});

export const foundCardSchema = z.object({
  token: z.string().trim().optional(),
  note: z.string().trim().min(5, 'Please describe where the card was found').max(400),
  contact: z.string().trim().max(120).optional(),
});

export const MAX_DOC_BYTES = 5 * 1024 * 1024;
export const ALLOWED_DOC_MIMES = ['application/pdf', 'image/jpeg', 'image/png'] as const;

export function validateDocumentFile(file: { type: string; size: number }): string | null {
  if (!ALLOWED_DOC_MIMES.includes(file.type as (typeof ALLOWED_DOC_MIMES)[number])) {
    return 'Only PDF, JPG, or PNG files are accepted';
  }
  if (file.size > MAX_DOC_BYTES) {
    return 'File size must be 5 MB or less';
  }
  return null;
}
