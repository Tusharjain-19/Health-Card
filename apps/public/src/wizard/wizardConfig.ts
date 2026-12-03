import {
  createEmergencyContactSchema,
  doctorPersonalSchema,
  doctorRegistrationSchema,
  orgDetailsSchema,
  orgRegistrationSchema,
  patientAddressSchema,
  patientPersonalSchema,
  signatorySchema,
  type ApplicationRecord,
  type ApplicationType,
} from '@healthcard/shared';

export interface RequiredDocSpec {
  kind: string;
  label: string;
  hint?: string;
}

export interface WizardTypeConfig {
  steps: string[];
  requiredDocs: RequiredDocSpec[];
  validateStep: (
    step: number,
    form: Record<string, any>,
    draft: ApplicationRecord,
    applicantMobile: string,
  ) => string | null;
}

const ORG_STEPS = ['Organisation', 'Registration', 'Signatory', 'Documents', 'Review'];

function validateDocs(required: RequiredDocSpec[], draft: ApplicationRecord): string | null {
  const uploaded = new Set(draft.documents.map((d) => d.kind));
  const missing = required.filter((d) => !uploaded.has(d.kind));
  return missing.length > 0 ? `Please upload: ${missing.map((m) => m.label).join(', ')}` : null;
}

function makeOrgValidator(orgType: 'hospital' | 'lab' | 'pharmacy' | 'insurer', requiredDocs: RequiredDocSpec[]) {
  return (step: number, form: Record<string, any>, draft: ApplicationRecord): string | null => {
    if (step === 1) {
      const r = orgDetailsSchema.safeParse(form.orgDetails ?? {});
      return r.success ? null : (r.error.issues[0]?.message ?? 'Check organisation details');
    }
    if (step === 2) {
      const r = orgRegistrationSchema.safeParse({ ...(form.registration ?? {}), orgType });
      return r.success ? null : (r.error.issues[0]?.message ?? 'Check registration details');
    }
    if (step === 3) {
      const r = signatorySchema.safeParse(form.signatory ?? {});
      return r.success ? null : (r.error.issues[0]?.message ?? 'Check signatory details');
    }
    if (step === 4) {
      return validateDocs(requiredDocs, draft);
    }
    return null;
  };
}

const PATIENT_DOCS: RequiredDocSpec[] = [
  { kind: 'photo', label: 'Passport-style photo', hint: 'Clear face, plain background' },
  { kind: 'idProof', label: 'ID proof', hint: 'Upload masked Aadhaar only, PAN, or Passport' },
  { kind: 'addressProof', label: 'Address proof', hint: 'Utility bill, bank statement, or Aadhaar' },
];

const DOCTOR_DOCS: RequiredDocSpec[] = [
  { kind: 'councilReg', label: 'NMC / State Medical Council Registration Certificate' },
  { kind: 'degreeCert', label: 'MBBS / Medical Degree Certificate' },
  { kind: 'photoId', label: 'Government Photo ID', hint: 'PAN, Passport, or Driving Licence' },
  { kind: 'photo', label: 'Passport-style photo', hint: 'Clear face, plain background' },
];

const HOSPITAL_DOCS: RequiredDocSpec[] = [
  { kind: 'regCert', label: 'Clinical Registration Certificate (CEA / KPME)' },
  { kind: 'pan', label: 'Organisation PAN' },
  { kind: 'signatoryId', label: 'Authorised Signatory ID' },
  { kind: 'authLetter', label: 'Authorisation Letter' },
  { kind: 'addressProof', label: 'Hospital Address Proof' },
];

const LAB_DOCS: RequiredDocSpec[] = [
  { kind: 'regCert', label: 'Lab Registration Certificate' },
  { kind: 'pathologistReg', label: 'Pathologist Council Registration' },
  { kind: 'pan', label: 'Organisation PAN' },
];

const PHARMACY_DOCS: RequiredDocSpec[] = [
  { kind: 'drugLicence', label: 'Retail Drug Licences (Form 20 & 21)' },
  { kind: 'pharmacistCert', label: 'Pharmacist State Council Certificate' },
  { kind: 'gst', label: 'GSTIN Certificate' },
  { kind: 'pan', label: 'Organisation PAN' },
];

const INSURER_DOCS: RequiredDocSpec[] = [
  { kind: 'irdai', label: 'IRDAI Certificate / TPA Licence' },
  { kind: 'cinPan', label: 'CIN / PAN Document' },
  { kind: 'signatoryId', label: 'Signatory ID & Authorisation Letter' },
];

export const WIZARD_CONFIG: Record<ApplicationType, WizardTypeConfig> = {
  patient: {
    steps: ['Personal', 'Address', 'Emergency', 'Documents', 'Public Profile', 'Review'],
    requiredDocs: PATIENT_DOCS,
    validateStep: (step, form, draft, mobile) => {
      if (step === 1) {
        const r = patientPersonalSchema.safeParse(form.personal ?? {});
        return r.success ? null : (r.error.issues[0]?.message ?? 'Check personal details');
      }
      if (step === 2) {
        const r = patientAddressSchema.safeParse(form.address ?? {});
        return r.success ? null : (r.error.issues[0]?.message ?? 'Check address details');
      }
      if (step === 3) {
        const r = createEmergencyContactSchema(mobile).safeParse(form.emergency ?? {});
        return r.success ? null : (r.error.issues[0]?.message ?? 'Check emergency contact');
      }
      if (step === 4) {
        return validateDocs(PATIENT_DOCS, draft);
      }
      return null;
    },
  },
  doctor: {
    steps: ['Personal', 'Medical Reg', 'Practice Address', 'Documents', 'Review'],
    requiredDocs: DOCTOR_DOCS,
    validateStep: (step, form, draft) => {
      if (step === 1) {
        const r = doctorPersonalSchema.safeParse(form.doctorPersonal ?? {});
        return r.success ? null : (r.error.issues[0]?.message ?? 'Check personal details');
      }
      if (step === 2) {
        const r = doctorRegistrationSchema.safeParse(form.doctorReg ?? {});
        return r.success ? null : (r.error.issues[0]?.message ?? 'Check medical registration details');
      }
      if (step === 3) {
        const r = patientAddressSchema.safeParse(form.address ?? {});
        return r.success ? null : (r.error.issues[0]?.message ?? 'Check practice address');
      }
      if (step === 4) {
        return validateDocs(DOCTOR_DOCS, draft);
      }
      return null;
    },
  },
  hospital: {
    steps: ORG_STEPS,
    requiredDocs: HOSPITAL_DOCS,
    validateStep: makeOrgValidator('hospital', HOSPITAL_DOCS),
  },
  lab: {
    steps: ORG_STEPS,
    requiredDocs: LAB_DOCS,
    validateStep: makeOrgValidator('lab', LAB_DOCS),
  },
  pharmacy: {
    steps: ORG_STEPS,
    requiredDocs: PHARMACY_DOCS,
    validateStep: makeOrgValidator('pharmacy', PHARMACY_DOCS),
  },
  insurer: {
    steps: ORG_STEPS,
    requiredDocs: INSURER_DOCS,
    validateStep: makeOrgValidator('insurer', INSURER_DOCS),
  },
};
