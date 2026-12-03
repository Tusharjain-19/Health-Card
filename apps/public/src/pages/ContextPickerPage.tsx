import { useNavigate } from 'react-router-dom';
import { Card, api, useSessionStore } from '@healthcard/ui';

export function ContextPickerPage() {
  const navigate = useNavigate();
  const session = useSessionStore((s) => s.session);

  if (!session) {
    navigate('/login');
    return null;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <h1 className="font-display text-2xl font-bold text-[#111C1A]">Choose workspace</h1>
      <p className="mt-1 text-sm text-[#52605D]">
        Signed in as <strong>{session.name}</strong>. Select which context to open:
      </p>

      <div className="mt-6 space-y-3">
        {session.contexts.map((ctx, i) => (
          <button
            key={i}
            type="button"
            onClick={async () => {
              await api.auth.selectContext(ctx);
              navigate(`/${ctx.panel}`);
            }}
            className="w-full text-left cursor-pointer"
          >
            <Card className="p-4 flex items-center justify-between hc-transition hover:border-[#0C594B]">
              <div>
                <p className="font-semibold text-[#111C1A]">{ctx.label}</p>
                <p className="text-xs text-[#52605D] capitalize">Panel: {ctx.panel}</p>
              </div>
              <span className="font-semibold text-[#0C594B]">→</span>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}
