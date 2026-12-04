/** Ilustrasi SVG asli Flooreka Health Hub (tiada imej pihak ketiga). */

export function HeroIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 500" className={className} role="img" aria-label="Ilustrasi keluarga di hadapan Poliklinik Flooreka">
      <defs>
        <linearGradient id="hb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6f2ee" />
          <stop offset="1" stopColor="#effaf8" />
        </linearGradient>
        <linearGradient id="hb-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#eef4f3" />
        </linearGradient>
        <linearGradient id="hb-roof" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#277c73" />
          <stop offset="1" stopColor="#33998d" />
        </linearGradient>
        <filter id="hb-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#1f514c" floodOpacity="0.16" />
        </filter>
      </defs>
      {/* latar blob */}
      <path d="M78 140C120 52 236 20 340 38c104 18 186 86 196 186 10 100-46 196-152 236-106 40-252 24-318-58C0 320 36 228 78 140Z" fill="url(#hb-sky)" />
      {/* matahari & awan */}
      <circle cx="452" cy="92" r="34" fill="#ffcda8" opacity=".9" />
      <g fill="#fff" opacity=".95">
        <ellipse cx="128" cy="110" rx="40" ry="16" />
        <ellipse cx="156" cy="100" rx="26" ry="18" />
        <ellipse cx="400" cy="150" rx="34" ry="12" />
        <ellipse cx="420" cy="142" rx="20" ry="14" />
      </g>
      {/* tanah */}
      <ellipse cx="290" cy="430" rx="240" ry="34" fill="#c3da69" opacity=".55" />
      {/* bangunan klinik */}
      <g filter="url(#hb-shadow)">
        <rect x="150" y="170" width="270" height="230" rx="18" fill="url(#hb-wall)" />
        <rect x="138" y="152" width="294" height="40" rx="14" fill="url(#hb-roof)" />
        {/* papan tanda */}
        <rect x="226" y="120" width="118" height="52" rx="14" fill="#fff" stroke="#ade4dc" strokeWidth="3" />
        <rect x="274" y="130" width="22" height="32" rx="4" fill="#abc83c" />
        <rect x="269" y="135" width="32" height="22" rx="4" fill="#abc83c" />
        {/* tingkap */}
        {[176, 244, 352].map((x) => (
          <g key={x}>
            <rect x={x} y="214" width="44" height="52" rx="8" fill="#bfe8f2" />
            <rect x={x} y="238" width="44" height="4" fill="#fff" opacity=".8" />
            <rect x={x + 20} y="214" width="4" height="52" fill="#fff" opacity=".8" />
          </g>
        ))}
        {/* pintu */}
        <rect x="300" y="300" width="64" height="100" rx="10" fill="#22645d" />
        <rect x="306" y="306" width="24" height="88" rx="6" fill="#7dcfc4" opacity=".55" />
        <rect x="334" y="306" width="24" height="88" rx="6" fill="#7dcfc4" opacity=".55" />
        <rect x="176" y="296" width="96" height="54" rx="10" fill="#effaf8" stroke="#d6f2ee" strokeWidth="2" />
        <path d="M196 323h56" stroke="#4fb4a8" strokeWidth="6" strokeLinecap="round" />
        <path d="M196 337h36" stroke="#ade4dc" strokeWidth="6" strokeLinecap="round" />
        <path d="M224 309c-6-8-20-4-16 6 3 7 16 13 16 13s13-6 16-13c4-10-10-14-16-6Z" fill="#fb7f3c" />
      </g>
      {/* pokok */}
      <g>
        <rect x="104" y="330" width="10" height="80" rx="5" fill="#8b6b4a" />
        <circle cx="109" cy="318" r="40" fill="#8fad21" />
        <circle cx="90" cy="300" r="22" fill="#abc83c" />
        <circle cx="128" cy="296" r="18" fill="#abc83c" />
        <rect x="466" y="340" width="9" height="70" rx="4" fill="#8b6b4a" />
        <circle cx="470" cy="330" r="32" fill="#33998d" />
        <circle cx="486" cy="314" r="16" fill="#4fb4a8" />
      </g>
      {/* keluarga */}
      <g>
        {/* dewasa */}
        <circle cx="214" cy="356" r="17" fill="#c68a5c" />
        <path d="M197 352c0-14 10-22 18-22s18 8 18 20c-6-6-14-8-22-6-6 2-10 6-14 8Z" fill="#2b3030" />
        <rect x="194" y="375" width="40" height="58" rx="16" fill="#33998d" />
        <rect x="198" y="425" width="12" height="26" rx="6" fill="#353a3a" />
        <rect x="218" y="425" width="12" height="26" rx="6" fill="#353a3a" />
        {/* kanak-kanak */}
        <circle cx="258" cy="388" r="12" fill="#e0ac69" />
        <path d="M246 386c0-10 6-15 12-15s12 5 12 13c-5-4-11-5-17-3l-7 5Z" fill="#3f2a1e" />
        <rect x="245" y="402" width="27" height="34" rx="11" fill="#fb7f3c" />
        <rect x="248" y="430" width="9" height="20" rx="4" fill="#465518" />
        <rect x="260" y="430" width="9" height="20" rx="4" fill="#465518" />
        <path d="M233 392c6 6 10 10 14 14" stroke="#c68a5c" strokeWidth="7" strokeLinecap="round" />
        {/* warga emas */}
        <circle cx="404" cy="358" r="16" fill="#f1c27d" />
        <path d="M388 356c0-12 8-19 16-19s16 7 16 17c-4-5-10-7-16-6-7 1-12 4-16 8Z" fill="#d1d5db" />
        <rect x="386" y="376" width="38" height="56" rx="15" fill="#abc83c" />
        <rect x="390" y="425" width="11" height="26" rx="5" fill="#4c5555" />
        <rect x="409" y="425" width="11" height="26" rx="5" fill="#4c5555" />
        <path d="M436 392v58" stroke="#8b6b4a" strokeWidth="5" strokeLinecap="round" />
        <path d="M424 392h12" stroke="#8b6b4a" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* hiasan */}
      <g fill="#abc83c" opacity=".8">
        <path d="M60 250c10-18 30-20 36-12-10 2-22 8-36 12Z" />
        <path d="M500 230c-6-16-24-22-32-14 10 2 20 6 32 14Z" />
      </g>
      <g fill="#fb7f3c">
        <circle cx="84" cy="200" r="5" />
        <circle cx="506" cy="270" r="4" />
        <circle cx="470" cy="210" r="3" />
      </g>
    </svg>
  );
}

export function PlayIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Ilustrasi permainan pendidikan kesihatan">
      <rect x="20" y="30" width="280" height="190" rx="34" fill="#fff" opacity=".18" />
      <g transform="rotate(-10 110 120)">
        <rect x="60" y="70" width="100" height="100" rx="22" fill="#fff" />
        {[
          [85, 95], [135, 95], [110, 120], [85, 145], [135, 145],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="9" fill="#277c73" />
        ))}
      </g>
      <g transform="rotate(12 220 110)">
        <rect x="175" y="60" width="90" height="120" rx="16" fill="#fff7ed" />
        <text x="220" y="135" textAnchor="middle" fontSize="54">🦷</text>
      </g>
      <circle cx="262" cy="196" r="20" fill="#abc83c" />
      <path d="M254 196l6 6 12-12" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 60l8 4 4 8 4-8 8-4-8-4-4-8-4 8z" fill="#fff" />
      <path d="M280 40l5 3 3 5 3-5 5-3-5-3-3-5-3 5z" fill="#fff" />
    </svg>
  );
}
