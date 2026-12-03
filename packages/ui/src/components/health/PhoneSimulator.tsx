import { useState } from 'react';
import { Check, Copy, MessageSquare, Smartphone, X } from 'lucide-react';
import { useSessionStore } from '../../stores/sessionStore';

export function PhoneSimulator() {
  const { smsMessages, phoneSimulatorOpen, setPhoneSimulatorOpen, markAllSmsRead } =
    useSessionStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const unreadCount = smsMessages.filter((m) => !m.read).length;

  const handleCopy = async (id: string, otp: string) => {
    try {
      await navigator.clipboard.writeText(otp);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard errors in restricted environments
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {phoneSimulatorOpen && (
        <div
          className="glass-surface hc-transition w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl shadow-xl overflow-hidden"
          role="dialog"
          aria-label="DEMO Phone Simulator"
        >
          <div className="flex items-center justify-between bg-[var(--ink)] px-4 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#A67C37]" />
              <span className="text-xs font-semibold tracking-wide">OTP &amp; SMS Inbox</span>
            </div>
            <button
              type="button"
              onClick={() => setPhoneSimulatorOpen(false)}
              className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close Phone Simulator"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto p-3 space-y-2.5">
            {smsMessages.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                No demo SMS messages yet. Request an OTP in any form to see it appear here.
              </p>
            ) : (
              smsMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-xs shadow-xs"
                >
                  <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--ink)]">{msg.to}</span>
                    <span>{new Date(msg.receivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-[var(--ink)] leading-relaxed">{msg.body}</p>
                  {msg.otpCode && (
                    <div className="mt-2 flex items-center justify-between rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5">
                      <span className="font-mono-num text-sm font-semibold tracking-widest text-[var(--accent)]">
                        {msg.otpCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.otpCode!)}
                        className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)] hover:bg-white/60 cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Copy OTP
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          const next = !phoneSimulatorOpen;
          setPhoneSimulatorOpen(next);
          if (next) markAllSmsRead();
        }}
        className="glass-dark hc-transition inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
      >
        <MessageSquare className="h-4 w-4 text-[#A67C37]" />
        <span>SMS Inbox</span>
        {unreadCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--coral)] px-1.5 text-[11px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
