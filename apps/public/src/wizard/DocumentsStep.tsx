import type { DocumentRecord } from '@healthcard/shared';
import type { RequiredDocSpec } from './wizardConfig';

export function DocumentsStep({
  requiredDocs,
  documents,
  onUpload,
  onDelete,
}: {
  requiredDocs: RequiredDocSpec[];
  documents: DocumentRecord[];
  onUpload: (kind: string, file: File | undefined) => void;
  onDelete: (docId: string) => void;
}) {
  const uploadedByKind = new Map(documents.map((d) => [d.kind, d]));

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#52605D]">
        Accepted formats: <strong>PDF, JPG, PNG</strong> up to <strong>5 MB</strong> each.
      </p>
      <div className="space-y-3">
        {requiredDocs.map((item) => {
          const uploaded = uploadedByKind.get(item.kind);
          return (
            <div
              key={item.kind}
              className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border p-4 ${
                uploaded ? 'border-emerald-300 bg-emerald-50/60' : 'border-[#DFDBD0] bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 ${
                    uploaded ? 'bg-[#166534]' : 'bg-[#DFDBD0]'
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-[#111C1A]">{item.label}</p>
                  {item.hint && <p className="text-xs text-[#52605D]">{item.hint}</p>}
                  {uploaded && (
                    <p className="mt-1 text-xs font-medium text-[#166534]">
                      Uploaded: {uploaded.fileName}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFDBD0] bg-white px-3 py-2 text-xs font-semibold hover:bg-[#EFECE4] cursor-pointer">
                  {uploaded ? 'Replace' : 'Upload'}
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="sr-only"
                    onChange={(e) => onUpload(item.kind, e.target.files?.[0])}
                  />
                </label>
                {uploaded && (
                  <button
                    type="button"
                    onClick={() => onDelete(uploaded.id)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                    aria-label={`Remove ${item.label}`}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
