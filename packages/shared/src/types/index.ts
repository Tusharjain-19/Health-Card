export type Role =
  | 'applicant'
  | 'platform_admin'
  | 'patient'
  | 'hospital_admin'
  | 'hospital_front_desk'
  | 'doctor'
  | 'lab_tech'
  | 'pathologist'
  | 'pharmacist'
  | 'insurer';

export type PanelId =
  | 'public'
  | 'admin'
  | 'patient'
  | 'hospital'
  | 'doctor'
  | 'lab'
  | 'pharmacy'
  | 'insurance';

export interface SessionContext {
  role: Role;
  panel: PanelId;
  orgId?: string;
  orgName?: string;
  label: string;
}

export interface UserSession {
  userId: string;
  name: string;
  mobile: string;
  email?: string;
  activeContext: SessionContext;
  contexts: SessionContext[];
}

export type ApplicationType = 'patient' | 'doctor' | 'hospital' | 'lab' | 'pharmacy' | 'insurer';

export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'needs_info'
  | 'approved'
  | 'rejected';

export interface DocumentRecord {
  id: string;
  ownerType: 'application' | 'patient' | 'org';
  ownerId: string;
  kind: string;
  fileName: string;
  mime: 'application/pdf' | 'image/jpeg' | 'image/png';
  sizeBytes: number;
  dataUrl: string;
  uploadedAt: string;
}

export interface ApplicationHistoryItem {
  status: ApplicationStatus;
  at: string;
  note?: string;
  by?: string;
}

export interface ApplicationRecord {
  id: string;
  refNo?: string;
  type: ApplicationType;
  applicantUserId: string;
  applicantMobile: string;
  status: ApplicationStatus;
  currentStep: number;
  payload: Record<string, unknown>;
  documents: DocumentRecord[];
  reviewNotes?: string;
  flaggedFields: string[];
  history: ApplicationHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PublicProfile {
  photoUrl: string;
  name: string;
  age: number;
  sex: 'Female' | 'Male' | 'Other';
  bloodGroup: string;
  allergies?: string[];
  emergencyContact?: {
    name: string;
    relation: string;
    mobile: string;
  };
}

export interface PatientRecord {
  id: string;
  userId: string;
  healthId: string;
  name: string;
  dob: string;
  dobEstimated?: boolean;
  sex: 'Female' | 'Male' | 'Other';
  bloodGroup: string;
  mobile: string;
  photoUrl: string;
  allergies: string[];
  emergencyContact: {
    name: string;
    relation: string;
    mobile: string;
  };
  publicProfilePrefs: {
    showEmergencyContact: boolean;
    showAllergies: boolean;
  };
}

export interface HealthCardRecord {
  id: string;
  patientId: string;
  serial: string;
  token: string;
  status: 'active' | 'blocked' | 'replaced';
  issuedAt: string;
}

export interface FoundCardReport {
  id: string;
  token?: string;
  note: string;
  contact?: string;
  reportedAt: string;
}

export interface PhoneSmsMessage {
  id: string;
  to: string;
  body: string;
  otpCode?: string;
  receivedAt: string;
  read: boolean;
}
