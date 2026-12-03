import { useState } from 'react';
import { indianMobileSchema, type ApplicationType } from '@healthcard/shared';
import { Badge, Button, Card, Input, api } from '@healthcard/ui';

export function OtpGateCard({
  appType,
  initialMobile,
  onVerified,
}: {
  appType: ApplicationType;
  initialMobile?: string | null;
  onVerified: (mobile: string) => void;
}) {
  const [mobileInput, setMobileInput] = useState(initialMobile ?? '');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleOtpRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = indianMobileSchema.safeParse(mobileInput);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid mobile');
      return;
    }
    setLoading(true);
    try {
      const res = await api.auth.requestOtp(parsed.data, 'apply');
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
      const res = await api.auth.verifyOtp(requestId, otpInput);
      onVerified(res.mobile);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card className="p-6 space-y-4">
        <Badge tone="brand" className="capitalize">
          {appType} Application
        </Badge>
        <h1 className="font-display text-2xl font-bold">Verify your mobile first</h1>
        <p className="text-sm text-[#52605D]">
          Your application draft autosaves to your verified mobile number.
        </p>

        {!requestId ? (
          <form onSubmit={handleOtpRequest} className="space-y-4">
            <Input
              label="Mobile Number"
              placeholder="10-digit mobile number"
              mono
              value={mobileInput}
              onChange={(e) => setMobileInput(e.target.value)}
            />
            {error && (
              <p className="text-sm font-medium text-[#B91C1C]" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" loading={loading} className="w-full">
              Send verification OTP
            </Button>
          </form>
        ) : (
          <form onSubmit={handleOtpVerify} className="space-y-4">
            <Input
              label="6-Digit OTP"
              placeholder="Enter 6-digit OTP"
              mono
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
            />
            {error && (
              <p className="text-sm font-medium text-[#B91C1C]" role="alert">
                {error}
              </p>
            )}
            <div className="flex gap-2">
              <Button type="submit" loading={loading} className="flex-1">
                Verify &amp; continue
              </Button>
              <Button variant="ghost" onClick={() => setRequestId(null)}>
                Change number
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
