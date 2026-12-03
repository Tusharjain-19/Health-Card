import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  validateDocumentFile,
  type ApplicationRecord,
  type ApplicationType,
} from '@healthcard/shared';
import { Badge, Button, Card, api, useSessionStore } from '@healthcard/ui';
import { WIZARD_CONFIG } from '../wizard/wizardConfig';
import { OtpGateCard } from '../wizard/OtpGateCard';
import { DocumentsStep } from '../wizard/DocumentsStep';
import { PatientSteps } from '../wizard/steps/PatientSteps';
import { DoctorSteps } from '../wizard/steps/DoctorSteps';
import { OrgSteps } from '../wizard/steps/OrgSteps';

export function ApplyWizardPage({ mode }: { mode: 'patient' | 'doctor' | 'org' }) {
  const { type: orgParam } = useParams();
  const appType: ApplicationType =
    mode === 'patient'
      ? 'patient'
      : mode === 'doctor'
      ? 'doctor'
      : (['hospital', 'lab', 'pharmacy', 'insurer'].includes(orgParam ?? '')
          ? (orgParam as ApplicationType)
          : 'hospital');

  const config = WIZARD_CONFIG[appType];
  const { steps, requiredDocs } = config;
  const [searchParams, setSearchParams] = useSearchParams();
  const step = Math.min(Math.max(1, Number(searchParams.get('step') ?? '1')), steps.length);
  const navigate = useNavigate();

  const { applicantMobile, setApplicantMobile } = useSessionStore();
  const [draft, setDraft] = useState<ApplicationRecord | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [stepError, setStepError] = useState('');
  const [gateError, setGateError] = useState('');
  const [loading, setLoading] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);

  useEffect(() => {
    if (!applicantMobile) return;
    let mounted = true;
    (async () => {
      try {
        let existing = await api.applications.getMyDraft(appType, applicantMobile);
        if (!existing) {
          existing = await api.applications.createDraft(appType, applicantMobile);
        }
        if (!mounted) return;
        setDraft(existing);
        setForm(existing.payload ?? {});
      } catch (err) {
        if (mounted) setGateError((err as Error).message);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [applicantMobile, appType]);

  const setStep = (next: number) => {
    setStepError('');
    setSearchParams({ step: String(next) });
  };

  const updateSection = (section: string, key: string, value: unknown) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...(prev[section] ?? {}), [key]: value },
    }));
  };

  const handleFileUpload = async (kind: string, file: File | undefined) => {
    if (!file || !draft) return;
    setStepError('');
    const fileErr = validateDocumentFile(file);
    if (fileErr) {
      setStepError(fileErr);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const doc = await api.applications.uploadDocument(draft.id, kind, {
          name: file.name,
          type: file.type as 'application/pdf' | 'image/jpeg' | 'image/png',
          size: file.size,
          dataUrl: String(reader.result ?? ''),
        });
        setDraft((prev) =>
          prev ? { ...prev, documents: [...prev.documents.filter((d) => d.kind !== kind), doc] } : prev,
        );
      } catch (err) {
        setStepError((err as Error).message);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteDoc = async (docId: string) => {
    if (!draft) return;
    await api.applications.deleteDocument(draft.id, docId);
    setDraft((prev) =>
      prev ? { ...prev, documents: prev.documents.filter((d) => d.id !== docId) } : prev,
    );
  };

  const handleNext = async () => {
    if (!draft || !applicantMobile) return;
    const err = config.validateStep(step, form, draft, applicantMobile);
    if (err) {
      setStepError(err);
      return;
    }
    setLoading(true);
    try {
      const updated = await api.applications.saveDraft(draft.id, form, step + 1);
      setDraft(updated);
      setStep(step + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!draft) return;
    if (!consentChecked) {
      setStepError('Please confirm the privacy & verification notice before submitting.');
      return;
    }
    setLoading(true);
    try {
      await api.applications.saveDraft(draft.id, form, step);
      const res = await api.applications.submit(draft.id);
      navigate(`/apply/submitted/${encodeURIComponent(res.refNo)}`);
    } catch (err) {
      setStepError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!applicantMobile || !draft) {
    return (
      <div>
        <OtpGateCard
          appType={appType}
          initialMobile={applicantMobile}
          onVerified={(m) => setApplicantMobile(m)}
        />
        {gateError && (
          <p className="text-center text-sm font-medium text-[#B91C1C]" role="alert">
            {gateError}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 pb-24">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="brand" className="capitalize">
            {appType} Application
          </Badge>
          <span className="text-xs text-[#52605D]">
            Step {step} of {steps.length} · Verified:{' '}
            <strong className="font-mono-num">{applicantMobile}</strong>
          </span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold">{steps[step - 1]}</h1>

        <div className="mt-4 grid grid-cols-5 sm:grid-cols-6 gap-1.5">
          {steps.map((label, idx) => {
            const n = idx + 1;
            return (
              <div key={label} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full hc-transition ${
                    n === step ? 'bg-[#0C594B]' : n < step ? 'bg-[#166534]' : 'bg-[#DFDBD0]'
                  }`}
                />
                <p className="hidden sm:block text-[11px] font-medium truncate text-[#52605D]">
                  {label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {draft.status === 'needs_info' && draft.reviewNotes && (
        <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm">
          <p className="font-semibold text-[#111C1A]">Reviewer requested updates:</p>
          <p className="text-[#111C1A]/85">{draft.reviewNotes}</p>
        </div>
      )}

      <Card className="p-6 space-y-5">
        {appType === 'patient' && <PatientSteps step={step} form={form} onChange={updateSection} />}
        {appType === 'doctor' && <DoctorSteps step={step} form={form} onChange={updateSection} />}
        {appType !== 'patient' && appType !== 'doctor' && (
          <OrgSteps appType={appType} step={step} form={form} onChange={updateSection} />
        )}

        {step === 4 && (
          <DocumentsStep
            requiredDocs={requiredDocs}
            documents={draft.documents}
            onUpload={handleFileUpload}
            onDelete={handleDeleteDoc}
          />
        )}

        {step === steps.length && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#DFDBD0] bg-[#EFECE4]/50 p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Summary</p>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-[#0C594B] underline cursor-pointer"
                >
                  Edit details
                </button>
              </div>
              <pre className="overflow-x-auto text-xs text-[#52605D] font-mono-num">
                {JSON.stringify(form, null, 2)}
              </pre>
              <p className="text-xs text-[#111C1A]">
                <strong>Documents attached:</strong> {draft.documents.length} / {requiredDocs.length}
              </p>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-[#DFDBD0] p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#0C594B]"
              />
              <span className="text-xs leading-relaxed text-[#52605D]">
                I confirm that the information provided is accurate and consent to verification
                under HealthCard&apos;s privacy notice.
              </span>
            </label>
          </div>
        )}

        {stepError && (
          <p className="text-sm font-medium text-[#B91C1C]" role="alert">
            {stepError}
          </p>
        )}

        <div className="flex items-center justify-between border-t border-[#DFDBD0] pt-4">
          <Button variant="secondary" disabled={step === 1} onClick={() => setStep(step - 1)}>
            ← Back
          </Button>
          {step < steps.length ? (
            <Button variant="primary" loading={loading} onClick={handleNext}>
              Save &amp; continue →
            </Button>
          ) : (
            <Button variant="primary" loading={loading} onClick={handleSubmit}>
              Submit application →
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
