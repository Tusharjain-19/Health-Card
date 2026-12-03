import type {
  ApplicationRecord,
  ApplicationType,
  DocumentRecord,
  FoundCardReport,
  HealthCardRecord,
  PatientRecord,
  SessionContext,
  UserSession,
} from '@healthcard/shared';
import type { HealthCardApi, PublicScanResult } from '../api/types';
import { useSessionStore } from '../../stores/sessionStore';

const STORAGE_KEY = 'healthcard_v1_store';

export interface MockDb {
  users: UserSession[];
  applications: ApplicationRecord[];
  patients: PatientRecord[];
  cards: HealthCardRecord[];
  foundReports: FoundCardReport[];
  appSeq: number;
}

interface OtpEntry {
  requestId: string;
  mobile: string;
  code: string;
  purpose: 'login' | 'apply' | 'track';
  expiresAt: number;
  attempts: number;
}

const otpMemory = new Map<string, OtpEntry>();

const channel =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('healthcard') : null;

function emptyDb(): MockDb {
  return {
    users: [],
    applications: [],
    patients: [],
    cards: [],
    foundReports: [],
    appSeq: 0,
  };
}

function loadDb(): MockDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = emptyDb();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw) as MockDb;
  } catch {
    return emptyDb();
  }
}

function saveDb(db: MockDb): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    channel?.postMessage({ type: 'db_updated', at: Date.now() });
  } catch {
    // ignore quota errors in headless tests
  }
}

function calcAge(dob: string): number {
  const d = new Date(dob);
  const diff = Date.now() - d.getTime();
  return Math.max(0, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockApi: HealthCardApi = {
  auth: {
    async requestOtp(mobile, purpose) {
      await delay(90);
      const code = String(100000 + Math.floor(Math.random() * 900000));
      const requestId = `otp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const expiresAt = Date.now() + 5 * 60 * 1000;
      otpMemory.set(requestId, { requestId, mobile, code, purpose, expiresAt, attempts: 0 });

      useSessionStore.getState().pushSms({
        to: `+91 ${mobile}`,
        otpCode: code,
        body: `Your HealthCard verification OTP (${purpose}) is ${code}. Valid for 5 minutes.`,
      });

      return { requestId, expiresAt: new Date(expiresAt).toISOString() };
    },

    async verifyOtp(requestId, code) {
      await delay(90);
      const entry = otpMemory.get(requestId);
      if (!entry) throw new Error('OTP session expired. Request a new OTP.');
      if (Date.now() > entry.expiresAt) {
        otpMemory.delete(requestId);
        throw new Error('OTP expired. Request a new OTP.');
      }
      entry.attempts += 1;
      if (entry.attempts > 3) {
        otpMemory.delete(requestId);
        throw new Error('Too many wrong attempts. Request a new OTP.');
      }
      if (entry.code !== code.trim()) {
        throw new Error('Incorrect OTP. Please try again.');
      }
      otpMemory.delete(requestId);

      const db = loadDb();
      const existing = db.users.find((u) => u.mobile === entry.mobile) ?? null;
      if (entry.purpose === 'login' && existing) {
        useSessionStore.getState().setSession(existing);
        return { mobile: entry.mobile, session: existing };
      }

      useSessionStore.getState().setApplicantMobile(entry.mobile);
      return { mobile: entry.mobile, session: existing };
    },

    async login(identifier, password) {
      await delay(110);
      if (!password || password.length < 6) {
        throw new Error('Invalid credentials.');
      }
      const db = loadDb();
      const user = db.users.find(
        (u) => u.mobile === identifier.trim() || u.email?.toLowerCase() === identifier.trim().toLowerCase(),
      );
      if (!user) throw new Error('Account not found or invalid credentials.');
      useSessionStore.getState().setSession(user);
      return user;
    },

    async selectContext(context: SessionContext) {
      useSessionStore.getState().selectContext(context);
      const session = useSessionStore.getState().session;
      if (!session) throw new Error('Not logged in');
      return session;
    },
  },

  applications: {
    async getMyDraft(type: ApplicationType, mobile: string) {
      const db = loadDb();
      return (
        db.applications.find(
          (a) =>
            a.type === type &&
            a.applicantMobile === mobile &&
            (a.status === 'draft' || a.status === 'needs_info'),
        ) ?? null
      );
    },

    async createDraft(type: ApplicationType, mobile: string) {
      const db = loadDb();
      if (type === 'patient') {
        const activePatient = db.patients.find((p) => p.mobile === mobile);
        if (activePatient) {
          throw new Error('An active HealthCard is already linked to this mobile number.');
        }
      }
      const openApp = db.applications.find(
        (a) =>
          a.type === type &&
          a.applicantMobile === mobile &&
          ['submitted', 'under_review', 'approved'].includes(a.status),
      );
      if (openApp?.refNo) {
        throw new Error(`An application (${openApp.refNo}) is already ${openApp.status.replace('_', ' ')} for this mobile.`);
      }

      const now = new Date().toISOString();
      const draft: ApplicationRecord = {
        id: `app-${Date.now()}`,
        type,
        applicantUserId: `usr-app-${mobile}`,
        applicantMobile: mobile,
        status: 'draft',
        currentStep: 1,
        payload: {},
        documents: [],
        flaggedFields: [],
        history: [{ status: 'draft', at: now, note: 'Application started' }],
        createdAt: now,
        updatedAt: now,
      };
      db.applications.push(draft);
      saveDb(db);
      return draft;
    },

    async saveDraft(id, payload, currentStep) {
      const db = loadDb();
      const app = db.applications.find((a) => a.id === id);
      if (!app) throw new Error('Application draft not found.');
      if (app.status !== 'draft' && app.status !== 'needs_info') {
        throw new Error('Only drafts or applications needing info can be edited.');
      }
      app.payload = { ...app.payload, ...payload };
      app.currentStep = currentStep;
      app.updatedAt = new Date().toISOString();
      saveDb(db);
      return app;
    },

    async uploadDocument(id, kind, file) {
      const db = loadDb();
      const app = db.applications.find((a) => a.id === id);
      if (!app) throw new Error('Application not found.');
      const doc: DocumentRecord = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ownerType: 'application',
        ownerId: id,
        kind,
        fileName: file.name,
        mime: file.type,
        sizeBytes: file.size,
        dataUrl: file.dataUrl,
        uploadedAt: new Date().toISOString(),
      };
      app.documents = [...app.documents.filter((d) => d.kind !== kind), doc];
      app.updatedAt = new Date().toISOString();
      saveDb(db);
      return doc;
    },

    async deleteDocument(id, docId) {
      const db = loadDb();
      const app = db.applications.find((a) => a.id === id);
      if (!app) throw new Error('Application not found.');
      app.documents = app.documents.filter((d) => d.id !== docId);
      app.updatedAt = new Date().toISOString();
      saveDb(db);
    },

    async submit(id) {
      await delay(140);
      const db = loadDb();
      const app = db.applications.find((a) => a.id === id);
      if (!app) throw new Error('Application not found.');

      const now = new Date().toISOString();
      const isResubmit = app.status === 'needs_info';
      if (!app.refNo) {
        db.appSeq += 1;
        app.refNo = `APP-2026-${String(db.appSeq).padStart(6, '0')}`;
      }
      app.status = 'submitted';
      app.flaggedFields = [];
      app.history.push({
        status: 'submitted',
        at: now,
        note: isResubmit ? 'Updated and resubmitted by applicant' : 'Submitted for verification',
      });
      app.updatedAt = now;
      saveDb(db);

      useSessionStore.getState().pushSms({
        to: `+91 ${app.applicantMobile}`,
        body: `HealthCard: Application ${app.refNo} ${isResubmit ? 'resubmitted' : 'received'}. Track anytime at /track.`,
      });

      return { refNo: app.refNo, status: app.status };
    },

    async track(refNo, mobile) {
      await delay(100);
      const db = loadDb();
      const app = db.applications.find(
        (a) => a.refNo?.toUpperCase() === refNo.trim().toUpperCase() && a.applicantMobile === mobile.trim(),
      );
      if (!app) {
        throw new Error('No application found for this reference number and mobile.');
      }
      return app;
    },
  },

  cards: {
    async resolvePublic(token: string): Promise<PublicScanResult> {
      const start = Date.now();
      const db = loadDb();
      const validFormat = /^[A-Za-z0-9]{22}$/.test(token);
      const card = validFormat ? db.cards.find((c) => c.token === token && c.status === 'active') : undefined;
      const patient = card ? db.patients.find((p) => p.id === card.patientId) : undefined;

      const elapsed = Date.now() - start;
      if (elapsed < 150) await delay(150 - elapsed);

      if (!card || !patient) {
        return { status: 'inactive' };
      }

      return {
        status: 'active',
        patientUserId: patient.userId,
        profile: {
          photoUrl: patient.photoUrl,
          name: patient.name,
          age: calcAge(patient.dob),
          sex: patient.sex,
          bloodGroup: patient.bloodGroup,
          allergies: patient.publicProfilePrefs.showAllergies ? patient.allergies : undefined,
          emergencyContact: patient.publicProfilePrefs.showEmergencyContact
            ? patient.emergencyContact
            : undefined,
        },
      };
    },

    async reportFound(input) {
      await delay(100);
      const db = loadDb();
      db.foundReports.push({
        id: `fnd-${Date.now()}`,
        token: input.token,
        note: input.note,
        contact: input.contact,
        reportedAt: new Date().toISOString(),
      });
      saveDb(db);
    },
  },

  system: {
    async resetDemoData() {
      saveDb(emptyDb());
      useSessionStore.getState().logout();
    },
  },
};
