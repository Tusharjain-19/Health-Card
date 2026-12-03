# Doctor - design.md

| | |
|---|---|
| Users | Busy OPD doctors: 3–8 minutes per patient |
| Device | Desktop/laptop in the consultation room; tablet on rounds |
| Theme | `--accent: #4338CA` indigo; icon rail sidebar (collapsed) to maximise workspace width |
| Layout | **Scan-first** home; **split workspace**: left = patient context (read), right = consultation (write) |
| Speed rules | Keyboard shortcuts (`/` search drug, `Ctrl+Enter` sign & save, `N` next patient); dose quick-pick buttons; templates |

## Navigation (icon rail)
Home · Queue · Scan · My patients · Profile. Top bar: Doctor name + **Doctor ID** (mono) + affiliation switcher + break-glass indicator if active.

## Screens

### S1 Home
Left: "Next patient" big card (token, name, age/sex, wait time) + **Call next** button. Right: tiles (Waiting · Seen today · New lab results · Follow-ups today). Below: queue list.

### S2 Workspace
```
┌ PatientHeader: [photo] Ananya Rao · 24 F · B+ · 5821 47390 16286 · ALLERGY: Penicillin ┐
├ ConsentBar: Access by OTP · Summary, Visits, Rx, Lab, Docs · 52 min left [Extend][End] ┤
├──────── Context (40%) ──────────────┬──────────── Consultation (60%) ─────────────────┤
│ [Summary|Timeline|Lab|Docs]          │ Vitals  BP [120]/[80] Pulse [78] SpO2 [98] …   │
│ Conditions: Asthma (since 2019)      │ Complaint  [Fever 3 days, cough        ]       │
│ Active meds: Salbutamol inhaler SOS  │ Examination [                           ]      │
│ Last visit: 12/10/2026 Nandi Care   │ Diagnosis  [search ICD-10 / text] (Prov|Final) │
│ Abnormal labs: Hb 10.9 L (Nov)       │ Rx  ┌ drug ───── strength form  1-0-1  AF 5d ┐ │
│ ─ AI summary (V3, collapsed) ─       │     │ Paracetamol 650 mg tab [1-0-1] AF 3d 6 │ │
│                                      │     └ + Add (/)                              ┘ │
│                                      │ Lab  [x] CBC [ ] LFT [ ] CRP   Priority ○R ●U  │
│                                      │ Follow-up [10/12/2026]                         │
│                                      │                    [Preview]  [Sign & save]    │
└──────────────────────────────────────┴───────────────────────────────────────────────┘
```

### S3 Prescription row
Inline row editor: drug combobox (shows generic + strength options) → form auto-filled → dose pattern chips `1-0-1 · 1-1-1 · 1-0-0 · 0-0-1 · SOS` → timing chips `Before food · After food · Bedtime` → duration stepper (days) → qty auto (`pattern sum × days`, editable) → instructions. Warnings appear as an inline coloured strip under the row.

### S4 Prescription preview / print
A4 layout: hospital name and address, doctor name, qualifications, registration no., **Doctor ID**, date, patient name/age/sex/Health ID, Rx table, advice, follow-up, signature line, Rx no. + QR to the patient's record (provider-only).

### S5 Break-glass dialog
Coral header "Emergency access", explanation (30 min, limited data, patient notified, reviewed by HealthCard), reason textarea (min 20 characters, counter), **Confirm emergency access**.

### S6 Lab tab
`LabResultTable` grouped by report, with trend sparkline per test; click → full chart.
