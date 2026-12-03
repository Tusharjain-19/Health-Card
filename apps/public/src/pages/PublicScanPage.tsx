import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge, Button, Card, api, useSessionStore, type PublicScanResult } from '@healthcard/ui';

export function PublicScanPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const session = useSessionStore((s) => s.session);
  const [result, setResult] = useState<PublicScanResult | null>(null);

  useEffect(() => {
    let mounted = true;
    setResult(null);
    api.cards.resolvePublic(token).then((res) => {
      if (!mounted) return;
      if (res.status === 'active' && session?.userId === res.patientUserId) {
        navigate('/patient', { replace: true });
        return;
      }
      setResult(res);
    });
    return () => {
      mounted = false;
    };
  }, [token, session?.userId, navigate]);

  if (!result) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <Card className="p-6 space-y-4 animate-pulse">
          <div className="h-6 w-40 rounded bg-[#EFECE4]" />
          <div className="h-16 rounded bg-[#EFECE4]" />
          <div className="h-12 rounded bg-[#EFECE4]" />
        </Card>
      </div>
    );
  }

  if (result.status === 'inactive') {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <Card className="p-8 text-center">
          <Badge tone="neutral">Inactive</Badge>
          <h1 className="mt-3 font-display text-xl font-bold text-[#111C1A]">
            This card is not active
          </h1>
          <p className="mt-2 text-sm text-[#52605D]">
            This QR code has been blocked, replaced, or is invalid. No patient information is
            available.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link to={`/found?token=${encodeURIComponent(token)}`}>
              <Button variant="primary" className="w-full">
                If you found this card, report it
              </Button>
            </Link>
            <Link to="/">
              <Button variant="ghost" className="w-full">
                Back to home
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const { profile } = result;
  const initials = profile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <Card className="overflow-hidden">
        <div className="bg-[#111C1A] px-5 py-3.5 text-white flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider">
            HealthCard · Emergency Info
          </span>
          <Badge tone="coral">Public Scan</Badge>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E3F0ED] font-display text-xl font-bold text-[#0C594B]">
              {initials}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#111C1A]">{profile.name}</h1>
              <p className="text-sm text-[#52605D]">
                {profile.age} yrs · {profile.sex}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#EFECE4] px-4 py-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#52605D]">
              Blood Group
            </span>
            <span className="rounded-xl bg-[#C8432B] px-4 py-1.5 font-mono-num text-2xl font-extrabold text-white">
              {profile.bloodGroup}
            </span>
          </div>

          {profile.allergies && profile.allergies.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">Allergies</p>
              <p className="mt-1 text-sm font-semibold text-[#111C1A]">
                {profile.allergies.join(', ')}
              </p>
            </div>
          )}

          {profile.emergencyContact && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#DFDBD0] p-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#52605D]">
                  Emergency Contact
                </p>
                <p className="text-sm font-semibold text-[#111C1A]">
                  {profile.emergencyContact.name} ({profile.emergencyContact.relation})
                </p>
              </div>
              <a href={`tel:${profile.emergencyContact.mobile}`}>
                <Button variant="primary" size="sm">Call</Button>
              </a>
            </div>
          )}

          <div className="border-t border-[#DFDBD0] pt-4 space-y-3">
            {session && session.activeContext.role !== 'patient' ? (
              <Link to={`/${session.activeContext.panel}`}>
                <Button variant="secondary" className="w-full">
                  Open in {session.activeContext.panel} panel
                </Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button variant="secondary" className="w-full">
                  Healthcare provider? Log in to request full access
                </Button>
              </Link>
            )}
            <p className="text-center text-[11px] text-[#52605D]">
              This page shows only what the card holder chose to share publicly.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
