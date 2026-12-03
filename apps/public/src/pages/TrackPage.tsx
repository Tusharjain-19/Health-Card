import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { trackLookupSchema, type ApplicationRecord } from '@healthcard/shared';
import { Badge, Button, Card, Input, api } from '@healthcard/ui';

export function TrackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [refNo, setRefNo] = useState(searchParams.get('ref') ?? '');
  const [mobile, setMobile] = useState('');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [app, setApp] = useState<ApplicationRecord | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = trackLookupSchema.safeParse({ refNo, mobile });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid details');
      return;
    }
    setLoading(true);
    try {
      const res = await api.auth.requestOtp(parsed.data.mobile, 'track');
      setRequestId(res.requestId);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestId) return;
    setError('');
    setLoading(true);
    try {
      await api.auth.verifyOtp(requestId, otp);
      const record = await api.applications.track(refNo, mobile);
      setApp(record);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Track your application</h1>
        <p className="mt-1 text-sm text-[#52605D]">
          Enter your reference number and registered mobile number to check verification status.
        </p>
      </div>

      {!app ? (
        <Card className="p-6">
          {!requestId ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <Input
                label="Reference Number"
                placeholder="APP-YYYY-NNNNNN"
                mono
                value={refNo}
                onChange={(e) => setRefNo(e.target.value.toUpperCase())}
              />
              <Input
                label="Registered Mobile"
                placeholder="10-digit mobile number"
                mono
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
              {error && (
                <p className="text-sm font-medium text-[#B91C1C]" role="alert">
                  {error}
                </p>
              )}
              <Button type="submit" loading={loading} className="w-full sm:w-auto">
                Send verification OTP
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyAndTrack} className="space-y-4">
              <p className="text-sm text-[#52605D]">
                Enter the 6-digit OTP sent to <strong className="text-[#111C1A]">{mobile}</strong>.
              </p>
              <Input
                label="6-Digit OTP"
                placeholder="6-digit OTP"
                mono
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              {error && (
                <p className="text-sm font-medium text-[#B91C1C]" role="alert">
                  {error}
                </p>
              )}
              <div className="flex gap-2">
                <Button type="submit" loading={loading}>
                  Verify &amp; view status
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setRequestId(null);
                    setOtp('');
                    setError('');
                  }}
                >
                  Change details
                </Button>
              </div>
            </form>
          )}
        </Card>
      ) : (
        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFDBD0] pb-4">
            <div>
              <p className="font-mono-num text-lg font-bold">{app.refNo}</p>
              <p className="text-xs text-[#52605D] capitalize">{app.type} application</p>
            </div>
            <Badge
              tone={
                app.status === 'approved'
                  ? 'success'
                  : app.status === 'needs_info'
                  ? 'warning'
                  : app.status === 'rejected'
                  ? 'danger'
                  : 'info'
              }
            >
              {app.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>

          {app.status === 'needs_info' && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm space-y-2">
              <p className="font-semibold text-[#111C1A]">Action needed from reviewer</p>
              <p className="text-[#111C1A]/85">{app.reviewNotes}</p>
              <Button
                size="sm"
                onClick={() =>
                  navigate(app.type === 'patient' ? '/apply/patient' : `/apply/org/${app.type}`)
                }
              >
                Update &amp; resubmit application
              </Button>
            </div>
          )}

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#52605D] mb-3">
              Status timeline
            </h2>
            <ol className="space-y-3">
              {app.history.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm">
                  <span
                    className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                      idx === app.history.length - 1 ? 'bg-[#0C594B]' : 'bg-[#166534]'
                    }`}
                  />
                  <div>
                    <p className="font-semibold capitalize text-[#111C1A]">
                      {item.status.replace('_', ' ')}
                    </p>
                    {item.note && <p className="text-[#52605D]">{item.note}</p>}
                    <p className="text-xs text-[#52605D]">
                      {new Date(item.at).toLocaleString()}
                      {item.by ? ` · ${item.by}` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Card>
      )}
    </div>
  );
}
