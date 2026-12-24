interface CurrencyFlagsProps {
  base: string;
  quote: string;
  size?: 'sm' | 'md';
}

function SingleFlagCircle({ code }: { code: string }) {
  const c = code.toUpperCase();

  switch (c) {
    case 'USD':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#b91c1c" />
          <rect y="5" width="32" height="4" fill="#ffffff" />
          <rect y="13" width="32" height="4" fill="#ffffff" />
          <rect y="21" width="32" height="4" fill="#ffffff" />
          <rect width="16" height="17" fill="#1e3a8a" />
          <circle cx="5" cy="5" r="1.2" fill="#fff" />
          <circle cx="10.5" cy="5" r="1.2" fill="#fff" />
          <circle cx="7.8" cy="8.5" r="1.2" fill="#fff" />
          <circle cx="5" cy="12" r="1.2" fill="#fff" />
          <circle cx="10.5" cy="12" r="1.2" fill="#fff" />
        </svg>
      );
    case 'EUR':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#1d4ed8" />
          <circle cx="16" cy="7.5" r="1.4" fill="#facc15" />
          <circle cx="16" cy="24.5" r="1.4" fill="#facc15" />
          <circle cx="7.5" cy="16" r="1.4" fill="#facc15" />
          <circle cx="24.5" cy="16" r="1.4" fill="#facc15" />
          <circle cx="10" cy="10" r="1.4" fill="#facc15" />
          <circle cx="22" cy="10" r="1.4" fill="#facc15" />
          <circle cx="10" cy="22" r="1.4" fill="#facc15" />
          <circle cx="22" cy="22" r="1.4" fill="#facc15" />
        </svg>
      );
    case 'GBP':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#1e3a8a" />
          <path d="M0 0L32 32M32 0L0 32" stroke="#ffffff" strokeWidth="6" />
          <path d="M0 0L32 32M32 0L0 32" stroke="#dc2626" strokeWidth="2.5" />
          <path d="M16 0V32M0 16H32" stroke="#ffffff" strokeWidth="8" />
          <path d="M16 0V32M0 16H32" stroke="#dc2626" strokeWidth="4.5" />
        </svg>
      );
    case 'JPY':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#f8fafc" />
          <circle cx="16" cy="16" r="7.5" fill="#dc2626" />
        </svg>
      );
    case 'AUD':
    case 'NZD':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#1e3a8a" />
          <path d="M0 0L16 16M16 0L0 16" stroke="#ffffff" strokeWidth="3.2" />
          <path d="M8 0V16M0 8H16" stroke="#dc2626" strokeWidth="2.4" />
          <circle cx="24" cy="11" r="1.8" fill={c === 'NZD' ? '#ef4444' : '#ffffff'} />
          <circle cx="21" cy="21" r="1.8" fill={c === 'NZD' ? '#ef4444' : '#ffffff'} />
          <circle cx="26" cy="23" r="1.6" fill={c === 'NZD' ? '#ef4444' : '#ffffff'} />
        </svg>
      );
    case 'CAD':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#ffffff" />
          <rect width="9" height="32" fill="#dc2626" />
          <rect x="23" width="9" height="32" fill="#dc2626" />
          <path d="M16 9L18 14L22 14L19 17L20 22L16 19.5L12 22L13 17L10 14L14 14Z" fill="#dc2626" />
        </svg>
      );
    case 'CHF':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#dc2626" />
          <rect x="13" y="7" width="6" height="18" rx="1" fill="#ffffff" />
          <rect x="7" y="13" width="18" height="6" rx="1" fill="#ffffff" />
        </svg>
      );
    case 'BDT':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#006a4e" />
          <circle cx="14.5" cy="16" r="7.5" fill="#f42a41" />
        </svg>
      );
    case 'BRL':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#15803d" />
          <polygon points="16,5 28,16 16,27 4,16" fill="#facc15" />
          <circle cx="16" cy="16" r="5.5" fill="#1d4ed8" />
        </svg>
      );
    case 'INR':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="11" fill="#f97316" />
          <rect y="11" width="32" height="10" fill="#ffffff" />
          <rect y="21" width="32" height="11" fill="#16a34a" />
          <circle cx="16" cy="16" r="3.4" fill="none" stroke="#1e3a8a" strokeWidth="1.4" />
        </svg>
      );
    case 'TRY':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#dc2626" />
          <circle cx="14" cy="16" r="6.5" fill="#ffffff" />
          <circle cx="16" cy="16" r="5.2" fill="#dc2626" />
          <circle cx="21" cy="16" r="2" fill="#ffffff" />
        </svg>
      );
    case 'MXN':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="11" height="32" fill="#15803d" />
          <rect x="11" width="10" height="32" fill="#ffffff" />
          <rect x="21" width="11" height="32" fill="#dc2626" />
          <circle cx="16" cy="16" r="3" fill="#92400e" />
        </svg>
      );
    case 'ZAR':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="16" fill="#dc2626" />
          <rect y="16" width="32" height="16" fill="#1d4ed8" />
          <path d="M0 4L14 16L0 28V4Z" fill="#0f172a" />
          <path d="M0 0L18 16L32 16" fill="none" stroke="#16a34a" strokeWidth="5" />
        </svg>
      );
    case 'PKR':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="9" height="32" fill="#ffffff" />
          <rect x="9" width="23" height="32" fill="#14532d" />
          <circle cx="20" cy="16" r="6" fill="#ffffff" />
          <circle cx="22" cy="15" r="5" fill="#14532d" />
        </svg>
      );
    case 'NGN':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="11" height="32" fill="#15803d" />
          <rect x="11" width="10" height="32" fill="#ffffff" />
          <rect x="21" width="11" height="32" fill="#15803d" />
        </svg>
      );
    case 'CNY':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#dc2626" />
          <circle cx="10" cy="11" r="3.5" fill="#facc15" />
          <circle cx="17" cy="7" r="1.2" fill="#facc15" />
          <circle cx="19" cy="11" r="1.2" fill="#facc15" />
          <circle cx="17" cy="15" r="1.2" fill="#facc15" />
        </svg>
      );
    case 'SGD':
    case 'IDR':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="16" fill="#dc2626" />
          <rect y="16" width="32" height="16" fill="#f8fafc" />
        </svg>
      );
    case 'PLN':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="16" fill="#f8fafc" />
          <rect y="16" width="32" height="16" fill="#dc2626" />
        </svg>
      );
    case 'SEK':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#006aa7" />
          <rect x="9" width="5" height="32" fill="#fecc02" />
          <rect y="13.5" width="32" height="5" fill="#fecc02" />
        </svg>
      );
    case 'NOK':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#ba0c2f" />
          <rect x="8.5" width="7" height="32" fill="#ffffff" />
          <rect y="12.5" width="32" height="7" fill="#ffffff" />
          <rect x="10.2" width="3.6" height="32" fill="#00205b" />
          <rect y="14.2" width="32" height="3.6" fill="#00205b" />
        </svg>
      );
    case 'DKK':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#c8102e" />
          <rect x="9.5" width="4.5" height="32" fill="#ffffff" />
          <rect y="13.75" width="32" height="4.5" fill="#ffffff" />
        </svg>
      );
    case 'HUF':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="11" fill="#cd2a3e" />
          <rect y="11" width="32" height="10" fill="#ffffff" />
          <rect y="21" width="32" height="11" fill="#436f4d" />
        </svg>
      );
    case 'HKD':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#de2910" />
          <circle cx="16" cy="11.5" r="2.6" fill="#ffffff" />
          <circle cx="20.2" cy="14.6" r="2.6" fill="#ffffff" />
          <circle cx="18.6" cy="19.6" r="2.6" fill="#ffffff" />
          <circle cx="13.4" cy="19.6" r="2.6" fill="#ffffff" />
          <circle cx="11.8" cy="14.6" r="2.6" fill="#ffffff" />
          <circle cx="16" cy="16" r="2.2" fill="#de2910" />
        </svg>
      );
    case 'CNH':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect width="32" height="32" fill="#dc2626" />
          <circle cx="10" cy="11" r="3.5" fill="#facc15" />
          <circle cx="17" cy="7" r="1.2" fill="#facc15" />
          <circle cx="19" cy="11" r="1.2" fill="#facc15" />
          <circle cx="17" cy="15" r="1.2" fill="#facc15" />
        </svg>
      );
    case 'BTC':
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#f59e0b] font-display text-[11px] font-bold text-[#071104]">
          ₿
        </div>
      );
    case 'ETH':
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#4f46e5] font-display text-[11px] font-bold text-white">
          Ξ
        </div>
      );
    case 'XAU':
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#eab308] font-mono text-[9px] font-bold text-[#0b141a]">
          AU
        </div>
      );
    case 'XAG':
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#94a3b8] font-mono text-[9px] font-bold text-[#0b141a]">
          AG
        </div>
      );
    default:
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#153442] font-mono text-[9px] font-semibold text-[#cbe9f2]">
          {c.slice(0, 2)}
        </div>
      );
  }
}

export function CurrencyFlags({ base, quote, size = 'md' }: CurrencyFlagsProps) {
  const dim = size === 'sm' ? 'h-6 w-6' : 'h-8 w-8';
  const overlap = size === 'sm' ? '-ml-2.5' : '-ml-3';

  return (
    <div className="flex shrink-0 items-center">
      <div className={`${dim} overflow-hidden rounded-full border-2 border-[#08131a] bg-[#0f2530]`}>
        <SingleFlagCircle code={base} />
      </div>
      <div className={`${dim} ${overlap} overflow-hidden rounded-full border-2 border-[#08131a] bg-[#0f2530]`}>
        <SingleFlagCircle code={quote} />
      </div>
    </div>
  );
}
