import type { ApplicationType } from '@healthcard/shared';
import { Input } from '@healthcard/ui';

export function OrgSteps({
  appType,
  step,
  form,
  onChange,
}: {
  appType: Exclude<ApplicationType, 'patient' | 'doctor'>;
  step: number;
  form: Record<string, any>;
  onChange: (section: string, key: string, value: unknown) => void;
}) {
  if (step === 1) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Registered Organisation Name"
            value={form.orgDetails?.orgName ?? ''}
            onChange={(e) => onChange('orgDetails', 'orgName', e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <Input
            label="Address Line 1"
            value={form.orgDetails?.addressLine1 ?? ''}
            onChange={(e) => onChange('orgDetails', 'addressLine1', e.target.value)}
          />
        </div>
        <Input
          label="City"
          value={form.orgDetails?.city ?? ''}
          onChange={(e) => onChange('orgDetails', 'city', e.target.value)}
        />
        <Input
          label="State"
          value={form.orgDetails?.state ?? ''}
          onChange={(e) => onChange('orgDetails', 'state', e.target.value)}
        />
        <Input
          label="PIN Code"
          mono
          value={form.orgDetails?.pincode ?? ''}
          onChange={(e) => onChange('orgDetails', 'pincode', e.target.value)}
        />
        <Input
          label="Official Phone"
          mono
          value={form.orgDetails?.officialPhone ?? ''}
          onChange={(e) => onChange('orgDetails', 'officialPhone', e.target.value)}
        />
        <div className="sm:col-span-2">
          <Input
            label="Official Email"
            type="email"
            value={form.orgDetails?.officialEmail ?? ''}
            onChange={(e) => onChange('orgDetails', 'officialEmail', e.target.value)}
          />
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {appType === 'hospital' && (
          <>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#52605D]">
                Registration Act
              </label>
              <select
                value={form.registration?.act ?? 'KPME'}
                onChange={(e) => onChange('registration', 'act', e.target.value)}
                className="h-11 rounded-lg border border-[#DFDBD0] bg-white px-3 text-sm"
              >
                <option value="KPME">KPME</option>
                <option value="CEA">CEA</option>
                <option value="State Clinical Act">State Clinical Act</option>
              </select>
            </div>
            <Input
              label="Registration No."
              mono
              value={form.registration?.registrationNo ?? ''}
              onChange={(e) => onChange('registration', 'registrationNo', e.target.value)}
            />
            <Input
              label="Valid Till"
              type="date"
              value={form.registration?.validTill ?? ''}
              onChange={(e) => onChange('registration', 'validTill', e.target.value)}
            />
            <Input
              label="Bed Count"
              type="number"
              value={form.registration?.beds ?? ''}
              onChange={(e) => onChange('registration', 'beds', e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                label="Specialities"
                value={form.registration?.specialities ?? ''}
                onChange={(e) => onChange('registration', 'specialities', e.target.value)}
              />
            </div>
          </>
        )}
        {appType === 'lab' && (
          <>
            <Input
              label="Registration Act"
              value={form.registration?.act ?? ''}
              onChange={(e) => onChange('registration', 'act', e.target.value)}
            />
            <Input
              label="Registration No."
              mono
              value={form.registration?.registrationNo ?? ''}
              onChange={(e) => onChange('registration', 'registrationNo', e.target.value)}
            />
            <Input
              label="Lead Pathologist Name"
              value={form.registration?.pathologistName ?? ''}
              onChange={(e) => onChange('registration', 'pathologistName', e.target.value)}
            />
            <Input
              label="Council Registration No."
              mono
              value={form.registration?.pathologistCouncilReg ?? ''}
              onChange={(e) => onChange('registration', 'pathologistCouncilReg', e.target.value)}
            />
          </>
        )}
        {appType === 'pharmacy' && (
          <>
            <Input
              label="Drug Licence (Form 20)"
              mono
              value={form.registration?.drugLicenceForm20 ?? ''}
              onChange={(e) => onChange('registration', 'drugLicenceForm20', e.target.value)}
            />
            <Input
              label="Drug Licence (Form 21)"
              mono
              value={form.registration?.drugLicenceForm21 ?? ''}
              onChange={(e) => onChange('registration', 'drugLicenceForm21', e.target.value)}
            />
            <Input
              label="Valid Till"
              type="date"
              value={form.registration?.validTill ?? ''}
              onChange={(e) => onChange('registration', 'validTill', e.target.value)}
            />
            <Input
              label="Pharmacist Name"
              value={form.registration?.pharmacistName ?? ''}
              onChange={(e) => onChange('registration', 'pharmacistName', e.target.value)}
            />
            <Input
              label="State Pharmacy Council Reg No."
              mono
              value={form.registration?.pharmacistCouncilReg ?? ''}
              onChange={(e) => onChange('registration', 'pharmacistCouncilReg', e.target.value)}
            />
            <Input
              label="GSTIN (15 chars)"
              mono
              value={form.registration?.gstin ?? ''}
              onChange={(e) => onChange('registration', 'gstin', e.target.value.toUpperCase())}
            />
          </>
        )}
        {appType === 'insurer' && (
          <>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#52605D]">
                Entity Type
              </label>
              <select
                value={form.registration?.entityKind ?? 'Insurer'}
                onChange={(e) => onChange('registration', 'entityKind', e.target.value)}
                className="h-11 rounded-lg border border-[#DFDBD0] bg-white px-3 text-sm"
              >
                <option value="Insurer">Insurer</option>
                <option value="TPA">TPA</option>
              </select>
            </div>
            <Input
              label="IRDAI Reg / TPA Licence No."
              mono
              value={form.registration?.irdaiRegNo ?? ''}
              onChange={(e) => onChange('registration', 'irdaiRegNo', e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                label="CIN or PAN"
                mono
                value={form.registration?.cinOrPan ?? ''}
                onChange={(e) => onChange('registration', 'cinOrPan', e.target.value.toUpperCase())}
              />
            </div>
          </>
        )}
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Authorised Signatory Name"
          value={form.signatory?.signatoryName ?? ''}
          onChange={(e) => onChange('signatory', 'signatoryName', e.target.value)}
        />
        <Input
          label="Designation"
          value={form.signatory?.designation ?? ''}
          onChange={(e) => onChange('signatory', 'designation', e.target.value)}
        />
        <div className="sm:col-span-2">
          <Input
            label="Signatory Mobile"
            mono
            value={form.signatory?.signatoryMobile ?? ''}
            onChange={(e) => onChange('signatory', 'signatoryMobile', e.target.value)}
          />
        </div>
      </div>
    );
  }

  return null;
}
