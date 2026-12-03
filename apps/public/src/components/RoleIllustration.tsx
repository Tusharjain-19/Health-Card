export type RoleIllustrationKind =
  | 'patient'
  | 'doctor'
  | 'hospital'
  | 'lab'
  | 'pharmacy'
  | 'insurer';

export function RoleIllustration({ kind }: { kind: RoleIllustrationKind }) {
  return (
    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E3F0ED] p-1.5">
      {kind === 'patient' && (
        <svg viewBox="0 0 48 48" fill="none" className="h-full w-full" aria-hidden="true">
          {/* Faceless, gender-neutral bust */}
          <circle cx="24" cy="16" r="7" fill="#0C594B" />
          <path
            d="M11 39C11 31.82 16.82 26 24 26C31.18 26 37 31.82 37 39V41H11V39Z"
            fill="#0C594B"
          />
          <rect x="27" y="31" width="7" height="5" rx="1.5" fill="#DFB86C" />
        </svg>
      )}

      {kind === 'doctor' && (
        <svg viewBox="0 0 48 48" fill="none" className="h-full w-full" aria-hidden="true">
          {/* Faceless, gender-neutral clinician in coat + stethoscope */}
          <circle cx="24" cy="14" r="6.5" fill="#E8C5B0" />
          <path
            d="M18 11.5C18 8.8 20.6 7 24 7C27.4 7 30 8.8 30 11.5"
            stroke="#111C1A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M11 39C11 31.27 16.82 25 24 25C31.18 25 37 31.27 37 39V41H11V39Z"
            fill="#FFFFFF"
            stroke="#0C594B"
            strokeWidth="1.75"
          />
          {/* Stethoscope */}
          <path
            d="M18 26V31C18 34.31 20.69 37 24 37C27.31 37 30 34.31 30 31V26"
            stroke="#0C594B"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="30" cy="32" r="2.5" fill="#DFB86C" />
        </svg>
      )}

      {kind === 'hospital' && (
        <svg viewBox="0 0 48 48" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="10" y="12" width="28" height="28" rx="4" fill="#0C594B" />
          <rect x="21" y="17" width="6" height="12" rx="1" fill="#F7F5F0" />
          <rect x="18" y="20" width="12" height="6" rx="1" fill="#F7F5F0" />
          <rect x="20" y="33" width="8" height="7" rx="1" fill="#DFB86C" />
        </svg>
      )}

      {kind === 'lab' && (
        <svg viewBox="0 0 48 48" fill="none" className="h-full w-full" aria-hidden="true">
          <path
            d="M19 10H29M21 10V19L13.5 33.5C12.5 35.4 13.9 38 16.1 38H31.9C34.1 38 35.5 35.4 34.5 33.5L27 19V10"
            stroke="#0C594B"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 30H31.5L33.5 34C34 35 33.2 36.2 32 36.2H16C14.8 36.2 14 35 14.5 34L16.5 30Z"
            fill="#DFB86C"
          />
        </svg>
      )}

      {kind === 'pharmacy' && (
        <svg viewBox="0 0 48 48" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="13" y="15" width="22" height="24" rx="4" fill="#0C594B" />
          <rect x="17" y="10" width="14" height="5" rx="1.5" fill="#DFB86C" />
          <rect x="22.5" y="22" width="3" height="10" rx="1" fill="#F7F5F0" />
          <rect x="19" y="25.5" width="10" height="3" rx="1" fill="#F7F5F0" />
        </svg>
      )}

      {kind === 'insurer' && (
        <svg viewBox="0 0 48 48" fill="none" className="h-full w-full" aria-hidden="true">
          <path
            d="M24 8L37 13.5V23.5C37 31.8 31.4 38.6 24 41C16.6 38.6 11 31.8 11 23.5V13.5L24 8Z"
            fill="#0C594B"
          />
          <path
            d="M18.5 24.5L22.2 28.2L30 20.5"
            stroke="#DFB86C"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

