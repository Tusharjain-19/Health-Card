import { Input } from '@healthcard/ui';

export function DoctorSteps({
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
            label="Full Name (Dr. ...)"
            placeholder="Full name as on Medical Council register"
            value={form.doctorPersonal?.fullName ?? ''}
            onChange={(e) => onChange('doctorPersonal', 'fullName', e.target.value)}
          />
        </div>
        <Input
          label="Date of Birth"
          type="date"
          value={form.doctorPersonal?.dob ?? ''}
          onChange={(e) => onChange('doctorPersonal', 'dob', e.target.value)}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#52605D]">
            Sex
          </label>
          <select
            value={form.doctorPersonal?.sex ?? 'Male'}
            onChange={(e) => onChange('doctorPersonal', 'sex', e.target.value)}
            className="h-11 rounded-lg border border-[#DFDBD0] bg-white px-3 text-sm"
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <Input
            label="Professional Email"
            type="email"
            placeholder="doctor@clinic.example"
            value={form.doctorPersonal?.email ?? ''}
            onChange={(e) => onChange('doctorPersonal', 'email', e.target.value)}
          />
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="NMC / State Council Reg No."
          placeholder="Registration number"
          mono
          value={form.doctorReg?.councilRegNo ?? ''}
          onChange={(e) => onChange('doctorReg', 'councilRegNo', e.target.value)}
        />
        <Input
          label="Medical Council"
          placeholder="State / National Medical Council"
          value={form.doctorReg?.medicalCouncil ?? ''}
          onChange={(e) => onChange('doctorReg', 'medicalCouncil', e.target.value)}
        />
        <Input
          label="Medical Degree"
          placeholder="MBBS / MD / MS"
          value={form.doctorReg?.degree ?? ''}
          onChange={(e) => onChange('doctorReg', 'degree', e.target.value)}
        />
        <Input
          label="Primary Specialisation"
          placeholder="General Medicine / Paediatrics"
          value={form.doctorReg?.specialisation ?? ''}
          onChange={(e) => onChange('doctorReg', 'specialisation', e.target.value)}
        />
        <Input
          label="Years of Experience"
          type="number"
          value={form.doctorReg?.experienceYears ?? ''}
          onChange={(e) => onChange('doctorReg', 'experienceYears', e.target.value)}
        />
        <Input
          label="Clinic / Hospital Affiliation (Optional)"
          placeholder="Clinic or hospital name"
          value={form.doctorReg?.affiliatedHospital ?? ''}
          onChange={(e) => onChange('doctorReg', 'affiliatedHospital', e.target.value)}
        />
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Clinic / Practice Address"
            placeholder="Clinic name, street"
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

  return null;
}
