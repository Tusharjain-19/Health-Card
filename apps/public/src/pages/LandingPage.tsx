import { Link } from 'react-router-dom';
import { Badge, Button, Card, Reveal } from '@healthcard/ui';
import { HealthCardPreview } from '../components/HealthCardPreview';

export function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7 space-y-6">
            <Badge tone="brand">Patient-owned · OTP-gated</Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#111C1A] sm:text-5xl leading-[1.12]">
              One card. Every hospital.
              <span className="block text-[#0C594B]">Your health history, on your terms.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#52605D] sm:text-lg">
              Carry one lifelong HealthCard across clinics, labs, pharmacies, and insurers. Doctors
              see your full history only after you approve by OTP - and every view is logged.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/apply">
                <Button size="lg" variant="primary">
                  Apply for your card →
                </Button>
              </Link>
              <Link to="/organisations">
                <Button size="lg" variant="secondary">
                  For hospitals &amp; labs
                </Button>
              </Link>
              <Link to="/how-it-works">
                <Button size="lg" variant="ghost">
                  See how it works
                </Button>
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-5">
            <HealthCardPreview />
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-[#DFDBD0] bg-white/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#0C594B]">
                  Simple 4-step workflow
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#111C1A] sm:text-3xl">
                  How HealthCard works
                </h2>
              </div>
              <Link to="/how-it-works">
                <Button variant="ghost" size="sm">
                  Full walkthrough →
                </Button>
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Apply online',
                desc: 'Verify your mobile via OTP, upload ID & address proof, and submit in minutes.',
              },
              {
                step: '02',
                title: 'Get your card',
                desc: 'Receive a unique 14-digit Health ID with Verhoeff check digit and a QR card.',
              },
              {
                step: '03',
                title: 'Scan at any desk',
                desc: 'Hospitals, labs, and pharmacies scan your QR - seeing only your name & blood group first.',
              },
              {
                step: '04',
                title: 'Approve with OTP',
                desc: 'Share full records for a limited time. Revoke anytime and view every access in your log.',
              },
            ].map((item, idx) => (
              <Reveal key={item.step} delay={idx * 70}>
                <Card className="p-6 h-full hc-transition hover:-translate-y-1">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#E3F0ED] font-mono-num text-xs font-bold text-[#0C594B]">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-[#111C1A]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52605D]">{item.desc}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Who sees what */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal>
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#0C594B]">
                Privacy by design
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#111C1A] sm:text-3xl">
                Who sees what
              </h2>
            </div>
            <Link to="/security">
              <Button variant="ghost" size="sm">
                Security &amp; Verhoeff safety →
              </Button>
            </Link>
          </div>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              tone: 'coral' as const,
              badge: 'Public Scan',
              title: 'Anyone scanning the QR',
              desc: 'Sees only name, photo, age, sex, blood group, and emergency contact (if you allow it). Zero medical history.',
            },
            {
              tone: 'brand' as const,
              badge: 'OTP Consent',
              title: 'Providers with your OTP',
              desc: 'Doctors see full history for 60 min; labs see open orders; pharmacies see active prescriptions only.',
            },
            {
              tone: 'success' as const,
              badge: 'Owner',
              title: 'You (Card Holder)',
              desc: 'Own your lifelong timeline, block a lost card in one tap, and inspect every single read in your audit log.',
            },
          ].map((col, idx) => (
            <Reveal key={col.badge} delay={idx * 80}>
              <Card className="p-6 h-full hc-transition hover:-translate-y-0.5">
                <Badge tone={col.tone}>{col.badge}</Badge>
                <h3 className="mt-3 text-lg font-bold text-[#111C1A]">{col.title}</h3>
                <p className="mt-2 text-sm text-[#52605D] leading-relaxed">{col.desc}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* For organisations */}
      <section className="border-t border-[#DFDBD0] bg-[#EFECE4]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#0C594B]">
                  Connected ecosystem
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#111C1A] sm:text-3xl">
                  For healthcare organisations
                </h2>
              </div>
              <Link to="/organisations">
                <Button variant="primary">Explore organisation panels →</Button>
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { tag: 'HSP', title: 'Hospitals', path: '/apply/org/hospital', desc: 'OPD queues, admissions, and doctor onboarding.' },
              { tag: 'LAB', title: 'Laboratories', path: '/apply/org/lab', desc: 'Receive doctor orders and publish flagged reports.' },
              { tag: 'PHR', title: 'Pharmacies', path: '/apply/org/pharmacy', desc: 'Dispense verified active prescriptions safely.' },
              { tag: 'INS', title: 'Insurers & TPAs', path: '/apply/org/insurer', desc: 'Verify patient-shared claim documents in seconds.' },
            ].map((org, idx) => (
              <Reveal key={org.title} delay={idx * 60}>
                <Link to={org.path} className="block group h-full">
                  <Card className="p-6 h-full hc-transition group-hover:-translate-y-1 group-hover:border-[#0C594B]">
                    <span className="inline-block rounded-lg bg-[#E3F0ED] px-2.5 py-1 font-mono-num text-xs font-bold text-[#0C594B]">
                      {org.tag}
                    </span>
                    <h3 className="mt-3 text-base font-bold text-[#111C1A]">{org.title}</h3>
                    <p className="mt-1.5 text-sm text-[#52605D]">{org.desc}</p>
                  </Card>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
