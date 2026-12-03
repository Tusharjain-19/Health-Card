import { Link } from 'react-router-dom';
import { Badge, Button, Card, Reveal } from '@healthcard/ui';

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-14">
      <Reveal>
        <div className="max-w-3xl space-y-4">
          <Badge tone="brand">End-to-end architecture</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            How HealthCard works across every visit
          </h1>
          <p className="text-base leading-relaxed text-[#52605D] sm:text-lg">
            Think of HealthCard as version-controlled medical history owned by the patient.
            Hospitals, labs, and pharmacies append verified records - never overwrite them - and only
            read your history when you grant time-limited OTP consent.
          </p>
        </div>
      </Reveal>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            step: '01',
            title: 'Apply & verify',
            desc: 'Submit your details and ID proof online. Platform Admins verify documents and issue your 14-digit Verhoeff-checked Health ID.',
          },
          {
            step: '02',
            title: 'Carry one QR card',
            desc: 'Your physical card and mobile app hold only a revocable token URL - never medical data on the plastic itself.',
          },
          {
            step: '03',
            title: 'Approve with OTP',
            desc: 'At the clinic, the doctor scans your card and requests access. You approve a 6-digit OTP (or tap Approve in your app) for 60 minutes.',
          },
          {
            step: '04',
            title: 'Append-only & audited',
            desc: 'Consultations, prescriptions, and lab reports are appended with source provenance. Every single view is logged for you to inspect.',
          },
        ].map((item, i) => (
          <Reveal key={item.step} delay={i * 70}>
            <Card className="p-6 h-full hc-transition hover:-translate-y-1">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#E3F0ED] font-mono-num text-xs font-bold text-[#0C594B]">
                {item.step}
              </span>
              <h2 className="mt-4 font-display text-lg font-bold">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#52605D]">{item.desc}</p>
            </Card>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <Card className="p-8">
          <div className="grid gap-8 lg:grid-cols-2 items-center">
            <div className="space-y-4">
              <Badge tone="coral">Emergency &amp; Lost Card Safety</Badge>
              <h2 className="font-display text-2xl font-bold">Built for real-world edge cases</h2>
              <ul className="space-y-3 text-sm text-[#52605D]">
                <li>
                  <strong className="text-[#111C1A]">No smartphone?</strong> OTPs work over standard
                  SMS - just read the 6-digit code to your doctor.
                </li>
                <li>
                  <strong className="text-[#111C1A]">Patient unconscious?</strong> Verified doctors
                  can trigger 30-minute break-glass emergency access (summary only, written reason
                  required, audited by HealthCard Trust Team).
                </li>
                <li>
                  <strong className="text-[#111C1A]">Lost card?</strong> Block it in one tap. The
                  old QR immediately shows &ldquo;Not active&rdquo; while your Health ID and records
                  stay intact.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#DFDBD0] bg-[#EFECE4]/70 p-6 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#52605D]">
                Get started
              </p>
              <p className="text-sm text-[#111C1A]">
                Apply for a personal HealthCard or track an existing application status online.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/apply">
                  <Button variant="primary" size="sm">Apply for HealthCard</Button>
                </Link>
                <Link to="/track">
                  <Button variant="secondary" size="sm">Track application</Button>
                </Link>
              </div>
            </div>
          </div>
        </Card>
      </Reveal>

      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#111C1A] p-8 text-white">
          <div>
            <h2 className="font-display text-2xl font-bold">Ready to apply?</h2>
            <p className="mt-1 text-sm text-white/75">
              Start a patient or organisation application in minutes.
            </p>
          </div>
          <Link to="/apply">
            <Button variant="primary" size="lg">Start application →</Button>
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
