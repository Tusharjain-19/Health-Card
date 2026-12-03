import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card } from '@healthcard/ui';
import { RoleIllustration, type RoleIllustrationKind } from '../components/RoleIllustration';

const APPLY_OPTIONS = [
  {
    id: 'patient',
    tag: 'PAT',
    title: 'Patient (Individual)',
    desc: 'Get your lifelong HealthCard, digital QR, and OTP-protected medical timeline.',
    to: '/apply/patient',
    docs: ['Passport-style photo (plain background)', 'Masked Aadhaar / PAN / Voter ID / Passport', 'Address proof (utility bill or ID)'],
  },
  {
    id: 'doctor',
    tag: 'DOC',
    title: 'Doctor (Individual)',
    desc: 'Get your verified 10-digit Doctor ID to scan patient HealthCards and request OTP access.',
    to: '/apply/doctor',
    docs: [
      'NMC / State Medical Council Registration Certificate',
      'MBBS / Medical Degree Certificate',
      'Government Photo ID (PAN / Passport / DL)',
      'Passport-style photo',
    ],
  },
  {
    id: 'hospital',
    tag: 'HSP',
    title: 'Hospital / Clinic',
    desc: 'Register your clinical establishment to onboard doctors, OPD, and admissions.',
    to: '/apply/org/hospital',
    docs: ['CEA / KPME / State Clinical Registration', 'Organisation PAN', 'Signatory ID + authorisation letter', 'Address proof'],
  },
  {
    id: 'lab',
    tag: 'LAB',
    title: 'Diagnostic Laboratory',
    desc: 'Accept digital lab orders and publish structured reports directly to patients & doctors.',
    to: '/apply/org/lab',
    docs: ['Lab registration certificate', 'Pathologist medical council registration', 'Organisation PAN (NABL optional)'],
  },
  {
    id: 'pharmacy',
    tag: 'PHR',
    title: 'Pharmacy',
    desc: 'View active prescriptions only after patient OTP and log dispensing cleanly.',
    to: '/apply/org/pharmacy',
    docs: ['Retail Drug Licences (Form 20 & Form 21)', 'Pharmacist State Council registration', 'GSTIN certificate & PAN'],
  },
  {
    id: 'insurer',
    tag: 'INS',
    title: 'Insurer / TPA',
    desc: 'Request and verify patient-shared admission records for faster claim settlement.',
    to: '/apply/org/insurer',
    docs: ['IRDAI registration / TPA licence', 'CIN / PAN document', 'Authorised signatory ID + letter'],
  },
];

export function ApplyChooserPage() {
  const [expanded, setExpanded] = useState<string | null>('patient');

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Apply for HealthCard</h1>
        <p className="mt-1.5 text-sm text-[#52605D]">
          Choose who is applying. Drafts autosave after mobile OTP verification.
        </p>
      </div>

      <div className="space-y-4">
        {APPLY_OPTIONS.map((opt) => {
          const isOpen = expanded === opt.id;
          return (
            <Card key={opt.id} className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <RoleIllustration kind={opt.id as RoleIllustrationKind} />
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#111C1A]">{opt.title}</h2>
                    <p className="mt-0.5 text-sm text-[#52605D]">{opt.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:shrink-0">
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : opt.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#52605D] hover:bg-[#EFECE4] cursor-pointer"
                  >
                    Docs needed {isOpen ? '−' : '+'}
                  </button>
                  <Link to={opt.to}>
                    <Button variant="primary" size="sm">Start →</Button>
                  </Link>
                </div>
              </div>

              {isOpen && (
                <div className="mt-4 border-t border-[#DFDBD0] pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#52605D] mb-2">
                    Documents you&apos;ll need
                  </p>
                  <ul className="grid gap-1.5 sm:grid-cols-2 text-sm text-[#111C1A]">
                    {opt.docs.map((doc) => (
                      <li key={doc} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0C594B]" />
                        {doc}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-[#DFDBD0] bg-[#EFECE4] p-4 text-sm text-[#52605D]">
        <strong className="text-[#111C1A]">Hospital-affiliated doctors:</strong> Independent doctors
        can apply directly above. Doctors working at a registered hospital can also be onboarded by
        their hospital administrator - either way, you receive one lifelong 10-digit Doctor ID.
      </div>
    </div>
  );
}
