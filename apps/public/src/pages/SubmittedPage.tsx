import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Button, Card } from '@healthcard/ui';

export function SubmittedPage() {
  const { refNo = '' } = useParams();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(refNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <Card className="p-8 text-center">
        <Badge tone="success">Submitted</Badge>
        <h1 className="mt-3 font-display text-2xl font-bold text-[#111C1A]">
          Application submitted
        </h1>
        <p className="mt-2 text-sm text-[#52605D]">
          Keep this reference number to track your verification status. A confirmation SMS has also
          been sent to your registered mobile.
        </p>

        <div className="mt-6 flex items-center justify-between rounded-xl border border-[#DFDBD0] bg-[#EFECE4] px-4 py-3">
          <span className="font-mono-num text-lg font-bold tracking-wide text-[#111C1A]">
            {refNo}
          </span>
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>

        <div className="mt-6 rounded-xl border border-[#DFDBD0] p-4 text-left text-sm">
          <p className="font-semibold text-[#111C1A] mb-2">What happens next</p>
          <ol className="list-decimal list-inside space-y-1.5 text-[#52605D]">
            <li>HealthCard Trust Team reviews your details and uploaded documents.</li>
            <li>If anything is unclear, your status updates to &ldquo;Needs info&rdquo; so you can fix it.</li>
            <li>Once approved, your Health ID / Org Code is issued immediately.</li>
          </ol>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={`/track?ref=${encodeURIComponent(refNo)}`}>
            <Button variant="primary">Track status →</Button>
          </Link>
          <Link to="/">
            <Button variant="secondary">Back to home</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
