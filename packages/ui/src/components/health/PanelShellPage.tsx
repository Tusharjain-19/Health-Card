import type { PanelId } from '@healthcard/shared';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { BrandLogo } from './BrandLogo';
import { useSessionStore } from '../../stores/sessionStore';

const PANEL_META: Record<Exclude<PanelId, 'public'>, { title: string; sprint: string; summary: string }> = {
  admin: {
    title: 'Platform Admin',
    sprint: 'Sprint 3',
    summary: 'Review patient & organisation applications, issue Health/Doctor/Org IDs, manage card blocks, and explore audit logs.',
  },
  patient: {
    title: 'Patient App',
    sprint: 'Sprint 4',
    summary: 'Digital HealthCard + QR, lifelong medical timeline, OTP consent approvals, and access audit log.',
  },
  hospital: {
    title: 'Hospital Panel',
    sprint: 'Sprint 5',
    summary: 'Add doctors for verification, OPD registration & queue board, ward admissions, and discharge summaries.',
  },
  doctor: {
    title: 'Doctor Workspace',
    sprint: 'Sprint 6',
    summary: 'Scan + OTP consent, patient clinical summary, consultation notes, 1-0-1 prescription builder, and lab orders.',
  },
  lab: {
    title: 'Laboratory Panel',
    sprint: 'Sprint 7',
    summary: 'Order check-in, sample collection labels, result entry grid with High/Low flags, and pathologist sign-off.',
  },
  pharmacy: {
    title: 'Pharmacy Panel',
    sprint: 'Sprint 7',
    summary: 'Scan + OTP consent, active prescriptions only, full/partial dispensing, and generic substitution.',
  },
  insurance: {
    title: 'Insurance Panel',
    sprint: 'Sprint 8',
    summary: 'Claim registration, patient-shared record viewer, and verification checklist.',
  },
};

export function PanelShellPage({
  panel,
  publicUrl = 'http://localhost:5173',
}: {
  panel: Exclude<PanelId, 'public'>;
  publicUrl?: string;
}) {
  const meta = PANEL_META[panel];
  const { session, logout } = useSessionStore();

  return (
    <div data-panel={panel} className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="glass-surface sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <a href={publicUrl} className="hover:opacity-90">
              <BrandLogo />
            </a>
            <Badge tone="brand">{meta.title}</Badge>
          </div>
          <div className="flex items-center gap-3">
            {session && (
              <span className="hidden text-xs font-medium text-[var(--text-muted)] sm:inline">
                {session.activeContext.label}
              </span>
            )}
            <a href={`${publicUrl}/login`}>
              <Button variant="secondary" size="sm" onClick={() => logout()}>
                Switch role
              </Button>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-16">
        <Card className="p-8">
          <div className="mb-3 flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold">{meta.title}</h1>
            <Badge tone="info">{meta.sprint}</Badge>
          </div>
          <p className="text-[15px] leading-relaxed text-[var(--text-muted)]">{meta.summary}</p>
          <p className="mt-4 rounded-xl bg-[var(--surface-subtle)] p-3.5 text-xs text-[var(--text-muted)]">
            This standalone app is wired and themed per <code className="font-mono-num">apps/{panel}/docs/</code>.
            Full screens will be built in <strong>{meta.sprint}</strong>.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={publicUrl}>
              <Button variant="primary">← Back to Public site</Button>
            </a>
          </div>
        </Card>
      </main>
    </div>
  );
}
