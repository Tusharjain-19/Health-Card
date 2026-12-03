import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { foundCardSchema } from '@healthcard/shared';
import { Badge, Button, Card, Input, api } from '@healthcard/ui';

export function FoundCardPage() {
  const [searchParams] = useSearchParams();
  const [token] = useState(searchParams.get('token') ?? '');
  const [note, setNote] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = foundCardSchema.safeParse({ token, note, contact });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }
    setLoading(true);
    try {
      await api.cards.reportFound(parsed.data);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card className="p-6">
        {submitted ? (
          <div className="text-center space-y-3 py-4">
            <Badge tone="success">Logged</Badge>
            <h1 className="font-display text-xl font-bold">Thank you for reporting</h1>
            <p className="text-sm text-[#52605D]">
              The HealthCard Trust Team has logged your report. Please hand the card to a local
              clinic or destroy it if instructed.
            </p>
            <Link to="/">
              <Button variant="primary">Back to home</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h1 className="font-display text-xl font-bold">Found a HealthCard?</h1>
            <p className="text-sm text-[#52605D]">
              Let us know where you found the card so we can mark it safely.
            </p>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="found-note"
                className="text-xs font-semibold uppercase tracking-[0.06em] text-[#52605D]"
              >
                Where did you find it?
              </label>
              <textarea
                id="found-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe where the card was found"
                className="w-full rounded-lg border border-[#DFDBD0] bg-white p-3 text-sm"
              />
            </div>
            <Input
              label="Your contact (optional)"
              placeholder="Mobile or email"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
            {error && (
              <p className="text-sm font-medium text-[#B91C1C]" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" loading={loading} className="w-full">
              Submit report
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
