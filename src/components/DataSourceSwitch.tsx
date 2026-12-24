import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Radio } from 'lucide-react';
import type { DataProvider, LanguageMode } from '../types';

interface DataSourceSwitchProps {
  provider: DataProvider;
  language: LanguageMode;
  nxeConfigured: boolean | null;
  tradingviewCount: number;
  onChangeProvider: (provider: DataProvider) => void;
}

export function DataSourceSwitch({
  provider,
  language,
  nxeConfigured,
  tradingviewCount,
  onChangeProvider,
}: DataSourceSwitchProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isBn = language === 'bn';
  const nxeOn = provider === 'nxe';
  const tvOn = provider === 'tradingview';

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (next: DataProvider) => {
    setOpen(false);
    if (next !== provider) {
      onChangeProvider(next);
    }
  };

  return (
    <div ref={containerRef} className="relative inline-block w-full sm:w-auto">
      {/* Single collapsed option trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`flex min-h-[46px] w-full sm:w-auto sm:min-w-[270px] items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#b7f226] ${
          open
            ? 'border-[#b7f226]/55 bg-[#0e2026]/95 text-[#f4f9fb]'
            : 'border-[#8ac6d6]/16 bg-[#0a161e]/90 text-[#f4f9fb] hover:border-[#b7f226]/40 hover:bg-[#0e1e28]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Radio className="h-4 w-4 shrink-0 text-[#b7f226]" />
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7da2b0]">
              {isBn ? 'ডেটা ফিড সুইচ' : 'Data Feed Switch'}
            </div>
            <div className="truncate font-display text-sm font-bold leading-tight text-[#f4f9fb]">
              {tvOn ? 'TradingView · FXCM' : 'Quotex'}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="font-mono text-[10px] font-bold tracking-wider text-[#b7f226]">
            {tvOn ? `${tradingviewCount} ON` : 'ON'}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#8eaab5] transition-transform duration-200 ${open ? 'rotate-180 text-[#b7f226]' : ''}`}
          />
        </div>
      </button>

      {/* Expandable dropdown containing both exclusive ON/OFF options */}
      {open && (
        <div
          role="menu"
          aria-label={isBn ? 'ডেটা ফিড অপশন' : 'Data Feed Options'}
          className="anim-fade-in absolute left-0 right-0 sm:left-auto sm:right-0 sm:w-[330px] top-[calc(100%+8px)] z-40 rounded-2xl border border-[#8ac6d6]/20 bg-[#08131a]/98 p-2 shadow-2xl backdrop-blur-md"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-medium text-[#7da2b0]">
            {isBn ? 'যেকোনো একটি চালু করুন (অন্যটি অটো বন্ধ হবে)' : 'Select one feed (automatically turns the other OFF)'}
          </p>

          <div className="space-y-1.5">
            <button
              type="button"
              role="menuitemradio"
              aria-checked={nxeOn}
              onClick={() => handleSelect('nxe')}
              className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#b7f226] ${
                nxeOn
                  ? 'border-[#b7f226]/55 bg-[#12261a]/95 text-[#f4f9fb]'
                  : 'border-[#8ac6d6]/10 bg-[#060f14] text-[#8eaab5] hover:border-[#8ac6d6]/25 hover:text-[#d9eef5]'
              }`}
            >
              <div className="min-w-0">
                <div className="font-display text-sm font-bold tracking-tight">Quotex</div>
                <div className="mt-0.5 text-[11px] text-[#7f9ca7]">
                  {nxeConfigured === false
                    ? isBn
                      ? 'API কী প্রয়োজন · 5s–1h'
                      : 'API key required · 5s–1h'
                    : isBn
                      ? 'লাইভ QX ক্যান্ডেল · 5s–1h'
                      : 'Live QX candles · 5s–1h'}
                </div>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider ${
                  nxeOn ? 'text-[#b7f226]' : 'text-[#5f7d89]'
                }`}
              >
                <span
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                    nxeOn ? 'bg-[#b7f226]' : 'bg-[#172b36]'
                  }`}
                  aria-hidden="true"
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full transition-transform ${
                      nxeOn ? 'translate-x-[18px] bg-[#071104]' : 'translate-x-[3px] bg-[#6c8a96]'
                    }`}
                  />
                </span>
                <span>{nxeOn ? 'ON' : 'OFF'}</span>
              </span>
            </button>

            <button
              type="button"
              role="menuitemradio"
              aria-checked={tvOn}
              onClick={() => handleSelect('tradingview')}
              className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#b7f226] ${
                tvOn
                  ? 'border-[#b7f226]/55 bg-[#10262b]/95 text-[#f4f9fb]'
                  : 'border-[#8ac6d6]/10 bg-[#060f14] text-[#8eaab5] hover:border-[#8ac6d6]/25 hover:text-[#d9eef5]'
              }`}
            >
              <div className="min-w-0">
                <div className="font-display text-sm font-bold tracking-tight">TradingView · FXCM</div>
                <div className="mt-0.5 text-[11px] text-[#7f9ca7]">
                  {isBn
                    ? `${tradingviewCount}টি লাইভ মার্কেট · 1m–1h`
                    : `${tradingviewCount} live FXCM markets · 1m–1h`}
                </div>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider ${
                  tvOn ? 'text-[#b7f226]' : 'text-[#5f7d89]'
                }`}
              >
                <span
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                    tvOn ? 'bg-[#b7f226]' : 'bg-[#172b36]'
                  }`}
                  aria-hidden="true"
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full transition-transform ${
                      tvOn ? 'translate-x-[18px] bg-[#071104]' : 'translate-x-[3px] bg-[#6c8a96]'
                    }`}
                  />
                </span>
                <span>{tvOn ? 'ON' : 'OFF'}</span>
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
