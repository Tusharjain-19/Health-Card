import { useState } from 'react';
import { Badge, Card, Reveal } from '@healthcard/ui';

const FAQS = [
  {
    q: 'Is HealthCard linked to ABHA or Aadhaar?',
    a: 'No. HealthCard is an independent health record platform. Only masked IDs (last 4 digits) are stored for verification.',
  },
  {
    q: 'Why does a doctor need my OTP? Isn’t that slow?',
    a: 'It takes under 30 seconds and prevents anyone with a photo of your card from reading your medical history. During an inpatient admission, one OTP covers the entire stay.',
  },
  {
    q: 'What if I don’t have a smartphone?',
    a: 'The 6-digit OTP is delivered via standard SMS to any mobile phone - you simply read it out to the doctor or front desk.',
  },
  {
    q: 'What happens if I am unconscious in an emergency?',
    a: 'A verified doctor can trigger 30-minute break-glass emergency access (summary only) by entering a written reason. You are notified immediately and the HealthCard Trust Team reviews every emergency access.',
  },
  {
    q: 'What if I lose my physical card?',
    a: 'Block it in one tap from the Patient panel. The old QR stops working immediately, and a replacement card is issued with your exact same 14-digit Health ID.',
  },
  {
    q: 'Can I delete a prescription or lab report?',
    a: 'No. Clinical records are append-only to protect medical integrity. If something is wrong, a doctor or lab can issue an amended version with a reason, keeping full provenance.',
  },
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQS.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.a,
              },
            })),
          }),
        }}
      />
      <Reveal>
        <div className="space-y-3">
          <Badge tone="brand">Common questions</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-[#52605D]">
            Everything you need to know about how HealthCard protects patient privacy and works in clinics.
          </p>
        </div>
      </Reveal>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <Reveal key={item.q} delay={idx * 40}>
              <Card className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left cursor-pointer hover:bg-[#EFECE4]/50 hc-transition"
                >
                  <span className="font-display text-base font-bold text-[#111C1A]">{item.q}</span>
                  <span className="font-mono-num text-lg font-bold text-[#52605D] shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t border-[#DFDBD0] px-5 py-4 text-sm leading-relaxed text-[#52605D]">
                    {item.a}
                  </div>
                )}
              </Card>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
