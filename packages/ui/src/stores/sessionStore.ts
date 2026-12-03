import { create } from 'zustand';
import type { PhoneSmsMessage, SessionContext, UserSession } from '@healthcard/shared';

interface SessionState {
  session: UserSession | null;
  applicantMobile: string | null;
  smsMessages: PhoneSmsMessage[];
  phoneSimulatorOpen: boolean;
  setSession: (session: UserSession | null) => void;
  selectContext: (context: SessionContext) => void;
  setApplicantMobile: (mobile: string | null) => void;
  pushSms: (msg: Omit<PhoneSmsMessage, 'id' | 'receivedAt' | 'read'>) => void;
  markAllSmsRead: () => void;
  setPhoneSimulatorOpen: (open: boolean) => void;
  logout: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  session: null,
  applicantMobile: null,
  smsMessages: [],
  phoneSimulatorOpen: false,
  setSession: (session) => set({ session }),
  selectContext: (context) =>
    set((s) => (s.session ? { session: { ...s.session, activeContext: context } } : s)),
  setApplicantMobile: (applicantMobile) => set({ applicantMobile }),
  pushSms: (msg) =>
    set((s) => ({
      smsMessages: [
        {
          ...msg,
          id: `sms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          receivedAt: new Date().toISOString(),
          read: false,
        },
        ...s.smsMessages,
      ],
      phoneSimulatorOpen: true,
    })),
  markAllSmsRead: () =>
    set((s) => ({
      smsMessages: s.smsMessages.map((m) => ({ ...m, read: true })),
    })),
  setPhoneSimulatorOpen: (phoneSimulatorOpen) => set({ phoneSimulatorOpen }),
  logout: () => set({ session: null, applicantMobile: null }),
}));
