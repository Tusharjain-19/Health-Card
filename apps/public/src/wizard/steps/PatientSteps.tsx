import { Input } from '@healthcard/ui';

export function PatientSteps({
  step,
  form,
  onChange,
}: {
  step: number;
  form: Record<string, any>;
  onChange: (section: string, key: string, value: unknown) => void;
}) {
  if (step === 1) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Full Name (as on ID)"
            placeholder="Full name"
            value={form.personal?.fullName ?? ''}
            onChange={(e) => onChange('personal', 'fullName', e.target.value)}
          />
        </div>
        <Input
          label="Date of Birth"
          type="date"
          value={form.personal?.dob ?? ''}
          onChange={(e) => onChange('personal', 'dob', e.target.value)}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#52605D]">
            Sex
          </label>
          <select
            value={form.personal?.sex ?? 'Female'}
            onChange={(e) => onChange('personal', 'sex', e.target.value)}
            className="h-11 rounded-lg border border-[#DFDBD0] bg-white px-3 text-sm"
          >
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#52605D]">
            Blood Group
          </label>
          <select
            value={form.personal?.bloodGroup ?? 'B+'}
            onChange={(e) => onChange('personal', 'bloodGroup', e.target.value)}
            className="h-11 rounded-lg border border-[#DFDBD0] bg-white px-3 text-sm"
          >
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Address Line 1"
            placeholder="House / Flat, Street"
            value={form.address?.line1 ?? ''}
            onChange={(e) => onChange('address', 'line1', e.target.value)}
          />
        </div>
        <Input
          label="City / Town"
          value={form.address?.city ?? ''}
          onChange={(e) => onChange('address', 'city', e.target.value)}
        />
        <Input
          label="District"
          value={form.address?.district ?? ''}
          onChange={(e) => onChange('address', 'district', e.target.value)}
        />
        <Input
          label="State / UT"
          value={form.address?.state ?? ''}
          onChange={(e) => onChange('address', 'state', e.target.value)}
        />
        <Input
          label="PIN Code"
          mono
          maxLength={6}
          value={form.address?.pincode ?? ''}
          onChange={(e) => onChange('address', 'pincode', e.target.value)}
        />
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Emergency Contact Name"
          value={form.emergency?.name ?? ''}
          onChange={(e) => onChange('emergency', 'name', e.target.value)}
        />
        <Input
          label="Relation"
          placeholder="Father / Spouse"
          value={form.emergency?.relation ?? ''}
          onChange={(e) => onChange('emergency', 'relation', e.target.value)}
        />
        <div className="sm:col-span-2">
          <Input
            label="Emergency Mobile"
            mono
            hint="Must be different from your own mobile number"
            value={form.emergency?.mobile ?? ''}
            onChange={(e) => onChange('emergency', 'mobile', e.target.value)}
          />
        </div>
      </div>
    );
  }

  if (step === 5) {
    return (
      <div className="space-y-4">
        <label className="flex items-start gap-3 rounded-xl border border-[#DFDBD0] p-4 cursor-pointer">
          <input
            type="checkbox"
            checked={form.publicProfile?.showEmergencyContact ?? true}
            onChange={(e) => onChange('publicProfile', 'showEmergencyContact', e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#0C594B]"
          />
          <div>
            <p className="text-sm font-semibold">Show emergency contact on public QR scan</p>
            <p className="text-xs text-[#52605D]">
              Recommended so first responders can call your family if you are unconscious.
            </p>
          </div>
        </label>
        <label className="flex items-start gap-3 rounded-xl border border-[#DFDBD0] p-4 cursor-pointer">
          <input
            type="checkbox"
            checked={form.publicProfile?.showAllergies ?? false}
            onChange={(e) => onChange('publicProfile', 'showAllergies', e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#0C594B]"
          />
          <div>
            <p className="text-sm font-semibold">Show critical allergies on public QR scan</p>
            <p className="text-xs text-[#52605D]">
              Helps emergency teams avoid dangerous drug reactions.
            </p>
          </div>
        </label>
      </div>
    );
  }

  return null;
}
