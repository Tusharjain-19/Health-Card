import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { indianMobileSchema, type UserSession } from '@healthcard/shared';
import { Badge, Button, Card, Input, api } from '@healthcard/ui';

export function LoginPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'otp' | 'password'>('otp');
  const [mobile, setMobile] = useState('');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const afterLogin = (session: UserSession) => {
    if (session.contexts.length > 1) {
      navigate('/select-context');
    } else {
      navigate(`/${session.activeContext.panel}`);
    }
  };

  const handleOtpRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = indianMobileSchema.safeParse(mobile);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid mobile');
      return;
    }
    setLoading(true);
    try {
      const res = await api.auth.requestOtp(parsed.data, 'login');
      setRequestId(res.requestId);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestId) return;
    setError('');
    setLoading(true);
    try {
      const res = await api.auth.verifyOtp(requestId, otp);
      if (!res.session) {
        setError('No registered account found for this mobile number.');
        return;
      }
      afterLogin(res.session);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await api.auth.login(identifier, password);
      afterLogin(session);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <Card className="hidden lg:block lg:col-span-5 p-8 bg-[#111C1A] text-white border-0">
          <Badge tone="brand">Role-scoped access</Badge>
          <h1 className="mt-4 font-display text-2xl font-bold">Sign in to HealthCard</h1>
          <p className="mt-2 text-sm leading-relaxed text-white/75">
            Unified authentication for patients, doctors, hospitals, diagnostic labs, pharmacies,
            insurers, and platform administrators.
          </p>
          <ul className="mt-6 space-y-2 text-xs text-white/80">
            <li>• Patients sign in securely via 6-digit mobile OTP.</li>
            <li>• Organisation staff &amp; doctors sign in with verified credentials.</li>
          </ul>
        </Card>

        <div className="lg:col-span-7">
          <Card className="p-6">
            <div className="mb-5 flex rounded-xl bg-[#EFECE4] p-1">
              <button
                type="button"
                onClick={() => {
                  setTab('otp');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold hc-transition cursor-pointer ${
                  tab === 'otp' ? 'bg-white shadow-xs text-[#111C1A]' : 'text-[#52605D]'
                }`}
              >
                Mobile OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('password');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold hc-transition cursor-pointer ${
                  tab === 'password' ? 'bg-white shadow-xs text-[#111C1A]' : 'text-[#52605D]'
                }`}
              >
                Password
              </button>
            </div>

            {tab === 'otp' ? (
              !requestId ? (
                <form onSubmit={handleOtpRequest} className="space-y-4">
                  <Input
                    label="Mobile Number"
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
                  <Button type="submit" loading={loading} className="w-full">
                    Send OTP
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleOtpVerify} className="space-y-4">
                  <Input
                    label="Enter 6-Digit OTP"
                    placeholder="6-digit code"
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
                    <Button type="submit" loading={loading} className="flex-1">
                      Verify &amp; sign in
                    </Button>
                    <Button variant="ghost" onClick={() => setRequestId(null)}>
                      Back
                    </Button>
                  </div>
                </form>
              )
            ) : (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <Input
                  label="Mobile or Email"
                  placeholder="Enter registered mobile or email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {error && (
                  <p className="text-sm font-medium text-[#B91C1C]" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" loading={loading} className="w-full">
                  Sign in
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
