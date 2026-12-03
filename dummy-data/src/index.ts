import type {
  ApplicationRecord,
  HealthCardRecord,
  PatientRecord,
  SessionContext,
  UserSession,
} from '../types/index.js';
import { computeVerhoeffDigit } from '../ids/verhoeff.js';

function makeValidHealthId(prefix13: string): string {
  return `${prefix13}${computeVerhoeffDigit(prefix13)}`;
}

export const DEMO_USERS: UserSession[] = [
  {
    userId: 'usr-admin-1',
    name: 'Meera Kulkarni',
    mobile: '9800000001',
    email: 'admin@healthcard.health',
    activeContext: {
      role: 'platform_admin',
      panel: 'admin',
      label: 'Platform Admin · HealthCard Trust Team',
    },
    contexts: [
      {
        role: 'platform_admin',
        panel: 'admin',
        label: 'Platform Admin · HealthCard Trust Team',
      },
    ],
  },
  {
    userId: 'usr-pat-ananya',
    name: 'Ananya Rao',
    mobile: '9845011223',
    activeContext: {
      role: 'patient',
      panel: 'patient',
      label: 'Patient · Ananya Rao',
    },
    contexts: [
      {
        role: 'patient',
        panel: 'patient',
        label: 'Patient · Ananya Rao',
      },
    ],
  },
  {
    userId: 'usr-doc-farhan',
    name: 'Dr. Farhan Siddiqui',
    mobile: '9845022334',
    email: 'farhan@nandicare.example',
    activeContext: {
      role: 'doctor',
      panel: 'doctor',
      orgId: 'org-hsp-nandi',
      orgName: 'Nandi Care Hospital',
      label: 'Dr. Farhan Siddiqui · Nandi Care Hospital',
    },
    contexts: [
      {
        role: 'doctor',
        panel: 'doctor',
        orgId: 'org-hsp-nandi',
        orgName: 'Nandi Care Hospital',
        label: 'Dr. Farhan Siddiqui · Nandi Care Hospital',
      },
      {
        role: 'patient',
        panel: 'patient',
        label: 'Farhan Siddiqui · My Personal Health',
      },
    ],
  },
  {
    userId: 'usr-hsp-desk',
    name: 'Kavya Nair',
    mobile: '9845033445',
    email: 'desk@nandicare.example',
    activeContext: {
      role: 'hospital_admin',
      panel: 'hospital',
      orgId: 'org-hsp-nandi',
      orgName: 'Nandi Care Hospital',
      label: 'Hospital Desk · Nandi Care Hospital',
    },
    contexts: [
      {
        role: 'hospital_admin',
        panel: 'hospital',
        orgId: 'org-hsp-nandi',
        orgName: 'Nandi Care Hospital',
        label: 'Hospital Desk · Nandi Care Hospital',
      },
    ],
  },
  {
    userId: 'usr-lab-pulse',
    name: 'Rohan Deshmukh',
    mobile: '9845044556',
    email: 'lab@pulsediagnostics.example',
    activeContext: {
      role: 'lab_tech',
      panel: 'lab',
      orgId: 'org-lab-pulse',
      orgName: 'Pulse Diagnostics',
      label: 'Lab Tech · Pulse Diagnostics',
    },
    contexts: [
      {
        role: 'lab_tech',
        panel: 'lab',
        orgId: 'org-lab-pulse',
        orgName: 'Pulse Diagnostics',
        label: 'Lab Tech · Pulse Diagnostics',
      },
    ],
  },
  {
    userId: 'usr-phr-gulmohar',
    name: 'Siddharth Verma',
    mobile: '9845055667',
    email: 'rx@gulmoharpharmacy.example',
    activeContext: {
      role: 'pharmacist',
      panel: 'pharmacy',
      orgId: 'org-phr-gulmohar',
      orgName: 'Gulmohar Pharmacy',
      label: 'Pharmacist · Gulmohar Pharmacy',
    },
    contexts: [
      {
        role: 'pharmacist',
        panel: 'pharmacy',
        orgId: 'org-phr-gulmohar',
        orgName: 'Gulmohar Pharmacy',
        label: 'Pharmacist · Gulmohar Pharmacy',
      },
    ],
  },
  {
    userId: 'usr-ins-suraksha',
    name: 'Priya Menon',
    mobile: '9845066778',
    email: 'claims@surakshainsurance.example',
    activeContext: {
      role: 'insurer',
      panel: 'insurance',
      orgId: 'org-ins-suraksha',
      orgName: 'Suraksha Health Insurance',
      label: 'Claims Officer · Suraksha Health Insurance',
    },
    contexts: [
      {
        role: 'insurer',
        panel: 'insurance',
        orgId: 'org-ins-suraksha',
        orgName: 'Suraksha Health Insurance',
        label: 'Claims Officer · Suraksha Health Insurance',
      },
    ],
  },
];

export const SEED_PATIENTS: PatientRecord[] = [
  {
    id: 'pat-ananya-1',
    userId: 'usr-pat-ananya',
    healthId: makeValidHealthId('5821473901628'),
    name: 'Ananya Rao',
    dob: '2001-03-14',
    sex: 'Female',
    bloodGroup: 'B+',
    mobile: '9845011223',
    photoUrl: '',
    allergies: ['Penicillin', 'Dust mites'],
    emergencyContact: {
      name: 'Ravi Rao',
      relation: 'Father',
      mobile: '9845099887',
    },
    publicProfilePrefs: {
      showEmergencyContact: true,
      showAllergies: true,
    },
  },
];

export const SEED_CARDS: HealthCardRecord[] = [
  {
    id: 'card-ananya-active',
    patientId: 'pat-ananya-1',
    serial: 'HC-000001',
    token: 'demoAnanyaActiveTok22a', // 22 base62 chars
    status: 'active',
    issuedAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'card-ananya-blocked',
    patientId: 'pat-ananya-1',
    serial: 'HC-000000',
    token: 'demoBlockedCardToken22',
    status: 'blocked',
    issuedAt: '2026-10-15T09:00:00.000Z',
  },
];

export const SEED_APPLICATIONS: ApplicationRecord[] = [
  {
    id: 'app-seed-1',
    refNo: 'APP-2026-000101',
    type: 'patient',
    applicantUserId: 'usr-seed-app-1',
    applicantMobile: '9845077889',
    status: 'needs_info',
    currentStep: 4,
    payload: {
      personal: {
        fullName: 'Vikramaditya Joshi',
        dobEstimated: false,
        dob: '1989-07-22',
        sex: 'Male',
        bloodGroup: 'O+',
      },
      address: {
        line1: '14, 3rd Cross, Indiranagar',
        city: 'Bengaluru',
        district: 'Bengaluru Urban',
        state: 'Karnataka',
        pincode: '560038',
      },
      emergency: {
        name: 'Sneha Joshi',
        relation: 'Spouse',
        mobile: '9845077880',
      },
      publicProfile: {
        showEmergencyContact: true,
        showAllergies: false,
      },
    },
    documents: [],
    reviewNotes: 'Address proof image was slightly blurred. Please re-upload a clear utility bill or masked Aadhaar.',
    flaggedFields: ['documents.addressProof'],
    history: [
      { status: 'submitted', at: '2026-12-01T10:15:00.000Z', note: 'Application submitted online' },
      { status: 'under_review', at: '2026-12-01T14:20:00.000Z', by: 'Meera Kulkarni' },
      {
        status: 'needs_info',
        at: '2026-12-02T09:05:00.000Z',
        by: 'Meera Kulkarni',
        note: 'Address proof image was slightly blurred.',
      },
    ],
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-02T09:05:00.000Z',
  },
];

export const DEMO_ALL_CONTEXTS: SessionContext[] = DEMO_USERS.map((u) => u.activeContext);
