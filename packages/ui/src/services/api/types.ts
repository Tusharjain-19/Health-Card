import type {
  ApplicationRecord,
  ApplicationType,
  DocumentRecord,
  PublicProfile,
  SessionContext,
  UserSession,
} from '@healthcard/shared';

export type PublicScanResult =
  | { status: 'active'; profile: PublicProfile; patientUserId: string }
  | { status: 'inactive' };

export interface HealthCardApi {
  auth: {
    requestOtp: (
      mobile: string,
      purpose: 'login' | 'apply' | 'track',
    ) => Promise<{ requestId: string; expiresAt: string }>;
    verifyOtp: (
      requestId: string,
      code: string,
    ) => Promise<{ mobile: string; session: UserSession | null }>;
    login: (identifier: string, password: string) => Promise<UserSession>;
    selectContext: (context: SessionContext) => Promise<UserSession>;
  };
  applications: {
    getMyDraft: (type: ApplicationType, mobile: string) => Promise<ApplicationRecord | null>;
    createDraft: (type: ApplicationType, mobile: string) => Promise<ApplicationRecord>;
    saveDraft: (
      id: string,
      payload: Record<string, unknown>,
      currentStep: number,
    ) => Promise<ApplicationRecord>;
    uploadDocument: (
      id: string,
      kind: string,
      file: { name: string; type: 'application/pdf' | 'image/jpeg' | 'image/png'; size: number; dataUrl: string },
    ) => Promise<DocumentRecord>;
    deleteDocument: (id: string, docId: string) => Promise<void>;
    submit: (id: string) => Promise<{ refNo: string; status: ApplicationRecord['status'] }>;
    track: (refNo: string, mobile: string) => Promise<ApplicationRecord>;
  };
  cards: {
    resolvePublic: (token: string) => Promise<PublicScanResult>;
    reportFound: (input: { token?: string; note: string; contact?: string }) => Promise<void>;
  };
  system: {
    resetDemoData: () => Promise<void>;
  };
}
