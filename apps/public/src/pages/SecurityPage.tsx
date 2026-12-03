import { Link } from 'react-router-dom';
import { Badge, Button, Card, Reveal } from '@healthcard/ui';

export function SecurityPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-12">
      <Reveal>
        <div className="max-w-3xl space-y-4">
          <Badge tone="brand">Zero-trust clinical design</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Security, consent &amp; Verhoeff safety
          </h1>
          <p className="text-base leading-relaxed text-[#52605D] sm:text-lg">
            Healthcare software fails when wrong-patient lookups happen or records are silently
            altered. HealthCard enforces mathematical ID checks, OTP consent, and append-only logs.
          </p>
        </div>
      </Reveal>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            num: '01',
            title: 'Zero-PII QR Tokens',
            desc: 'The QR code contains only an opaque 22-character random token. The server enforces active/blocked status in constant time.',
          },
          {
            num: '02',
            title: 'Verhoeff Check Digits',
            desc: 'All 14-digit Health IDs and 10-digit Doctor IDs use the Verhoeff algorithm to catch single-digit typos and adjacent transpositions.',
          },
          {
            num: '03',
            title: 'Append-Only Clinical Records',
            desc: 'Prescriptions and lab reports are never deleted or overwritten. Corrections create a new linked version with an amendment reason.',
          },
          {
            num: '04',
            title: 'Transparent Audit Log',
            desc: 'Every read and every write is recorded with actor, role, organisation, and timestamp - visible directly to the patient.',
          },
          {
            num: '05',
            title: 'Purpose-Limited Scopes',
            desc: 'Pharmacies see active prescriptions only. Labs see identity and lab orders. Insurers see only what the patient explicitly shares.',
          },
          {
            num: '06',
            title: 'DPDP Act 2023 Aligned',
            desc: 'Specific, time-bound, withdrawable consent with masked Aadhaar handling (only last 4 digits stored) and no government emblems.',
          },
        ].map((item, idx) => (
          <Reveal key={item.title} delay={idx * 60}>
            <Card className="p-6 h-full">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E3F0ED] font-mono-num text-xs font-bold text-[#0C594B]">
                {item.num}
              </span>
              <h2 className="mt-4 font-display text-lg font-bold">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#52605D]">{item.desc}</p>
            </Card>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DFDBD0] bg-white p-6">
          <div>
            <h3 className="font-display text-lg font-bold">Constant-time card status verification</h3>
            <p className="text-sm text-[#52605D]">
              Blocked, replaced, and unknown QR tokens return the exact same response with
              constant-time padding so card status cannot be enumerated.
            </p>
          </div>
          <Link to="/found">
            <Button variant="secondary" size="sm">Report a found card</Button>
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
