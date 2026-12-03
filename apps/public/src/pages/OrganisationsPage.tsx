import { Link } from 'react-router-dom';
import { Badge, Button, Card, Reveal } from '@healthcard/ui';
import { RoleIllustration, type RoleIllustrationKind } from '../components/RoleIllustration';

const ORGS = [
  {
    id: 'hospital',
    code: 'HSP',
    title: 'Hospitals & Clinics',
    accent: 'text-[#1B4965] bg-[#E1ECF2]',
    desc: 'Streamline OPD registration, ward admissions, discharge summaries, and verified doctor onboarding.',
    bullets: [
      'Register doctors for Platform Admin council verification',
      'OPD queue board with token numbers',
      'Admission-scoped consent (valid until discharge + 24h)',
    ],
  },
  {
    id: 'lab',
    code: 'LAB',
    title: 'Diagnostic Laboratories',
    accent: 'text-[#5E3A5C] bg-[#EFE6EE]',
    desc: 'Receive digital orders from any doctor, track sample collection, and publish flagged lab reports.',
    bullets: [
      'Automatic High / Low / Critical reference range flags',
      'Pathologist sign-off with immutable provenance',
      'Instant delivery to both patient and ordering doctor',
    ],
  },
  {
    id: 'pharmacy',
    code: 'PHR',
    title: 'Pharmacies',
    accent: 'text-[#1F5E3B] bg-[#E2F0E8]',
    desc: 'Scan patient QR, verify OTP, and view active prescriptions only - zero unnecessary medical history.',
    bullets: [
      'Full or partial dispensing tracking',
      'Same-generic substitution logging',
      'Tablet & phone-first single-screen workflow',
    ],
  },
  {
    id: 'insurer',
    code: 'INS',
    title: 'Insurers & TPAs',
    accent: 'text-[#8C5319] bg-[#F6EBDD]',
    desc: 'Request admission records directly from the patient and verify authenticity in seconds.',
    bullets: [
      'Patient-shared claim scopes only (no over-collection)',
      'Built-in verification checklist (hospital, dates, diagnosis)',
      'Verified vs Discrepancy audit trail',
    ],
  },
];

export function OrganisationsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-12">
      <Reveal>
        <div className="max-w-3xl space-y-4">
          <Badge tone="brand">Connected care network</Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Built for hospitals, labs, pharmacies, and insurers
          </h1>
          <p className="text-base leading-relaxed text-[#52605D] sm:text-lg">
            Every organisation gets a dedicated, role-scoped panel - so staff never confuse workspaces
            and patients never lose control of their data.
          </p>
        </div>
      </Reveal>

      <div className="grid gap-6 md:grid-cols-2">
        {ORGS.map((org, idx) => (
          <Reveal key={org.id} delay={idx * 70}>
            <Card className="p-6 h-full flex flex-col justify-between hc-transition hover:-translate-y-1">
              <div>
                <RoleIllustration kind={org.id as RoleIllustrationKind} />
                <h2 className="mt-4 font-display text-xl font-bold">{org.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#52605D]">{org.desc}</p>
                <ul className="mt-4 space-y-2 text-sm text-[#111C1A]">
                  {org.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0C594B] shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-[#DFDBD0]">
                <Link to={`/apply/org/${org.id}`}>
                  <Button variant="primary" className="w-full">
                    Apply as {org.title.split(' ')[0]} →
                  </Button>
                </Link>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#EFECE4]">
          <div>
            <h3 className="font-display text-base font-bold">Are you an individual doctor?</h3>
            <p className="text-sm text-[#52605D]">
              Apply directly for your 10-digit Doctor ID (starting with 1–5) so you can scan
              patient HealthCards and request OTP access.
            </p>
          </div>
          <Link to="/apply/doctor" className="shrink-0">
            <Button variant="secondary">Apply as Doctor →</Button>
          </Link>
        </Card>
      </Reveal>
    </div>
  );
}
