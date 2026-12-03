import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { BrandLogo } from '@healthcard/ui';

export function HealthCardPreview() {
  const [qrUrl, setQrUrl] = useState<string>('');
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    QRCode.toDataURL('https://healthcard.health', {
      width: 140,
      margin: 1,
      color: { dark: '#111C1A', light: '#FFFFFF' },
    })
      .then(setQrUrl)
      .catch(() => {});
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[420px] select-none">
      <div
        className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-[#0C594B]/20 via-[#A67C37]/15 to-transparent blur-2xl"
        aria-hidden="true"
      />

      <div className="relative">
        {!flipped ? (
          <div className="hc-transition relative rounded-2xl border border-[#DFDBD0] bg-gradient-to-br from-[#FFFFFF] via-[#FAF8F3] to-[#EFECE4] p-6 shadow-xl hover:-translate-y-1 sm:rotate-2 hover:rotate-0">
            <div className="flex items-start justify-between border-b border-[#DFDBD0] pb-4">
              <BrandLogo />
              <div className="text-right">
                <span className="inline-flex items-center rounded-full bg-[#E3F0ED] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0C594B]">
                  Verified
                </span>
                <p className="mt-1 text-[10px] font-medium text-[#52605D]">
                  One card. Every hospital.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4">
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-[#52605D]">
                    Card Holder
                  </p>
                  <p className="font-display text-lg font-bold text-[#111C1A]">Full Name</p>
                </div>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#52605D]">
                      DOB
                    </p>
                    <p className="font-mono-num text-xs font-semibold text-[#111C1A]">
                      DD/MM/YYYY
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#52605D]">
                      Sex
                    </p>
                    <p className="text-xs font-semibold text-[#111C1A]">M / F / O</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#52605D]">
                      Blood
                    </p>
                    <span className="inline-block rounded-md bg-[#C8432B] px-2 py-0.5 font-mono-num text-xs font-bold text-white">
                      Group
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 rounded-xl border border-[#DFDBD0] bg-white p-1.5 shadow-xs">
                {qrUrl ? (
                  <img src={qrUrl} alt="HealthCard QR preview" className="h-20 w-20" />
                ) : (
                  <div className="h-20 w-20 rounded bg-[#EFECE4]" />
                )}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-[#111C1A] px-4 py-3 text-white">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-widest text-white/60">
                  Health ID
                </p>
                <p className="font-mono-num text-sm font-semibold tracking-wider text-white">
                  XXXX XXXXX XXXXX
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-wider text-white/60">Serial</p>
                <p className="font-mono-num text-[11px] font-medium text-[#DFB86C]">HC-XXXXXX</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="hc-transition relative rounded-2xl border border-[#233531] bg-[#111C1A] p-6 text-white shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#DFB86C]">
                Access &amp; Emergency Rules
              </span>
              <span className="font-mono-num text-[11px] text-white/60">HC-XXXXXX</span>
            </div>
            <ul className="mt-4 space-y-2.5 text-xs text-white/80">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6EE7B7]" />
                Anyone scanning sees identity &amp; blood group only
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6EE7B7]" />
                Doctors &amp; labs require patient OTP approval
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DFB86C]" />
                Emergency contact shown only if enabled by holder
              </li>
            </ul>
            <div className="mt-5 rounded-xl bg-white/5 p-3.5 text-[11px] text-white/70">
              Found this card? Report at <strong className="text-white">healthcard.health/found</strong>
            </div>
          </div>
        )}

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="glass-surface hc-transition inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#111C1A] hover:scale-[1.03] cursor-pointer"
          >
            {flipped ? 'Show card front' : 'Flip card to see back'}
          </button>
        </div>
      </div>
    </div>
  );
}
