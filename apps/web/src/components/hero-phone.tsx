export function HeroPhone() {
  return (
    <div className="hero-grid relative overflow-hidden rounded-3xl border border-black/15 bg-white p-4 shadow-[0_18px_50px_rgba(0,0,0,0.08)]">
      <svg
        viewBox="0 0 480 500"
        className="mx-auto block h-auto w-full max-w-[460px]"
        role="img"
        aria-label="VerifyMe phone showing a one-account NGN balance with verified service icons popping out of the screen"
      >
        <defs>
          <filter id="vm-phone-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#000000" floodOpacity="0.22" />
          </filter>
          <filter id="vm-badge-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#000000" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Connection rays from the phone screen to the floating service badges */}
        <g stroke="#000000" strokeWidth="1.4" strokeDasharray="4 5" opacity="0.45">
          <line x1="145" y1="148" x2="100" y2="132" />
          <line x1="335" y1="130" x2="376" y2="112" />
          <line x1="345" y1="248" x2="390" y2="248" />
          <line x1="145" y1="305" x2="104" y2="318" />
          <line x1="335" y1="378" x2="370" y2="382" />
        </g>

        {/* Phone body */}
        <g filter="url(#vm-phone-shadow)">
          <rect x="135" y="52" width="210" height="396" rx="38" fill="#000000" />
          <rect x="145" y="62" width="190" height="376" rx="29" fill="#ffffff" />
        </g>
        <rect x="214" y="72" width="52" height="11" rx="5.5" fill="#000000" />
        <text x="162" y="81" fontSize="9" fontWeight="700" fill="#000000">9:41</text>
        <rect x="302" y="74" width="18" height="8" rx="2" fill="none" stroke="#000000" strokeWidth="1.2" />
        <rect x="304" y="76" width="12" height="4" rx="1" fill="#000000" />

        {/* Phone screen content */}
        <text x="162" y="118" fontFamily="Georgia, serif" fontSize="17" fontWeight="700" fill="#000000">
          VerifyMe
        </text>
        <rect x="268" y="104" width="52" height="18" rx="9" fill="#000000" />
        <text x="294" y="116" textAnchor="middle" fontSize="7.5" fontWeight="700" letterSpacing="0.6" fill="#ffffff">
          LIVE
        </text>
        <line x1="162" y1="132" x2="318" y2="132" stroke="#000000" strokeOpacity="0.12" />

        <text x="162" y="156" fontSize="9" letterSpacing="1.1" fill="#000000" opacity="0.55">
          POSTED BALANCE
        </text>
        <text x="162" y="193" fontFamily="Georgia, serif" fontSize="34" fontWeight="700" fill="#000000">
          ₦0.00
        </text>
        <text x="162" y="210" fontSize="8.5" fill="#000000" opacity="0.6">
          Available after reservations
        </text>

        <line x1="162" y1="226" x2="318" y2="226" stroke="#000000" strokeOpacity="0.12" />
        {[
          ["Verified top-up", 250],
          ["Atomic reservation", 282],
          ["Approved services only", 314],
        ].map(([label, y]) => (
          <g key={String(label)}>
            <circle cx="169" cy={Number(y) - 3} r="8" fill="#000000" />
            <path
              d={`M${165} ${Number(y) - 3} l2.7 2.7 l5 -5.4`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x="184" y={Number(y)} fontSize="10" fontWeight="600" fill="#000000">
              {label}
            </text>
          </g>
        ))}

        <rect x="162" y="358" width="156" height="34" rx="17" fill="#000000" />
        <text x="240" y="379" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
          Create account
        </text>
        <rect x="208" y="422" width="64" height="4" rx="2" fill="#000000" opacity="0.75" />

        {/* Floating social / service icons popping out of the screen */}
        <g filter="url(#vm-badge-shadow)">
          {/* X */}
          <g transform="translate(72, 130)">
            <circle r="32" fill="#ffffff" stroke="#000000" strokeWidth="2" />
            <path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#000000" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M-11 -11 L-4 -11 L11 11 L4 11 Z" fill="#000000" opacity="0.12" />
          </g>

          {/* Instagram */}
          <g transform="translate(408, 112)">
            <circle r="34" fill="#000000" stroke="#000000" strokeWidth="2" />
            <rect x="-12" y="-12" width="24" height="24" rx="7" fill="none" stroke="#ffffff" strokeWidth="2.2" />
            <circle r="5.5" fill="none" stroke="#ffffff" strokeWidth="2.2" />
            <circle cx="7.5" cy="-7.5" r="1.5" fill="#ffffff" />
          </g>

          {/* Facebook */}
          <g transform="translate(420, 248)">
            <circle r="30" fill="#ffffff" stroke="#000000" strokeWidth="2" />
            <path
              d="M3 13 V1 H8 L9 -5 H3 V-8 C3 -10 4 -11 7 -11 H9 V-16 C8 -16 5 -16 3 -16 C-2 -16 -5 -13 -5 -8 V-5 H-10 V1 H-5 V13 Z"
              transform="scale(0.72)"
              fill="#000000"
            />
          </g>

          {/* TikTok / short-form */}
          <g transform="translate(74, 318)">
            <circle r="32" fill="#000000" stroke="#000000" strokeWidth="2" />
            <path
              d="M5 -14 C5 -10 8 -8 11 -8 V-3 C8 -3 6 -4 5 -5 V6 C5 10 2 13 -2 13 C-6 13 -9 10 -9 6 C-9 2 -6 -1 -2 -1 V4 C-4 4 -5 5 -5 6 C-5 7 -4 8 -2 8 C0 8 1 7 1 5 V-14 Z"
              transform="scale(0.82)"
              fill="#ffffff"
            />
          </g>

          {/* Verification seal */}
          <g transform="translate(392, 382)">
            <circle r="24" fill="#ffffff" stroke="#000000" strokeWidth="2" />
            <circle r="18" fill="#000000" />
            <path d="M-7 0 l5 5 l9 -10" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>

        {/* Sparkle accents */}
        <g fill="#000000">
          <path d="M110 62 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 Z" />
          <path d="M370 180 l1.6 5 l5 1.6 l-5 1.6 l-1.6 5 l-1.6 -5 l-5 -1.6 l5 -1.6 Z" opacity="0.75" />
          <path d="M118 408 l1.6 5 l5 1.6 l-5 1.6 l-1.6 5 l-1.6 -5 l-5 -1.6 l5 -1.6 Z" opacity="0.6" />
        </g>
      </svg>
      <p className="mt-1 text-center text-xs text-black/60">
        Posted balance reconstructed from the ledger · never from the browser
      </p>
    </div>
  );
}
