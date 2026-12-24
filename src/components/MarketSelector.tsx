import { useEffect, useMemo, useState } from 'react';
import { Check, RefreshCw, Search, AlertCircle } from 'lucide-react';
import {
  TIMEFRAME_OPTIONS,
  TRADINGVIEW_TIMEFRAMES,
  extractCurrencyCodes,
  isOtcMarket,
  type DataProvider,
  type LanguageMode,
  type MarketItem,
} from '../types';
import { CurrencyFlags } from './CurrencyFlags';

interface MarketSelectorProps {
  provider: DataProvider;
  markets: MarketItem[];
  loading: boolean;
  error: string | null;
  errorCode: string | null;
  selectedMarket: MarketItem | null;
  selectedTf: number;
  language: LanguageMode;
  onSelectMarket: (market: MarketItem) => void;
  onSelectTf: (tf: number) => void;
  onChangeProvider: (provider: DataProvider) => void;
  onRetry: () => void;
}

type MarketFilter = 'all' | 'real' | 'otc' | 'major' | 'cross' | 'exotic';

export function MarketSelector({
  provider,
  markets,
  loading,
  error,
  errorCode,
  selectedMarket,
  selectedTf,
  language,
  onSelectMarket,
  onSelectTf,
  onChangeProvider,
  onRetry,
}: MarketSelectorProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MarketFilter>('all');

  const isBn = language === 'bn';
  const isTv = provider === 'tradingview';

  useEffect(() => {
    setFilter('all');
  }, [provider]);

  const filteredMarkets = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = markets.filter((m) => {
      if (isTv) {
        if (filter === 'major' && m.category !== 'major') return false;
        if (filter === 'cross' && m.category !== 'cross') return false;
        if (filter === 'exotic' && m.category !== 'exotic' && m.category !== 'metal') return false;
      } else {
        const otc = isOtcMarket(m);
        if (filter === 'real' && otc) return false;
        if (filter === 'otc' && !otc) return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.symbol.toLowerCase().includes(q) ||
        (m.tvSymbol ? m.tvSymbol.toLowerCase().includes(q) : false)
      );
    });
    // Keep open markets on top and closed (OFF) markets below
    return [...list].sort((a, b) => {
      const aClosed = a.isOpen === false ? 1 : 0;
      const bClosed = b.isOpen === false ? 1 : 0;
      return aClosed - bClosed;
    });
  }, [markets, query, filter, isTv]);

  const statusSummary = useMemo(() => {
    let open = 0;
    let closed = 0;
    for (const m of filteredMarkets) {
      if (m.isOpen === false) closed += 1;
      else open += 1;
    }
    return { open, closed };
  }, [filteredMarkets]);

  const counts = useMemo(() => {
    let real = 0;
    let otc = 0;
    let major = 0;
    let cross = 0;
    let exotic = 0;
    for (const m of markets) {
      if (isOtcMarket(m)) otc += 1;
      else real += 1;
      if (m.category === 'major') major += 1;
      else if (m.category === 'cross') cross += 1;
      else if (m.category === 'exotic' || m.category === 'metal') exotic += 1;
    }
    return { all: markets.length, real, otc, major, cross, exotic };
  }, [markets]);

  const filterTabs: Array<{ id: MarketFilter; label: string }> = isTv
    ? [
        { id: 'all', label: isBn ? `সব (${counts.all})` : `All (${counts.all})` },
        { id: 'major', label: isBn ? `মেজর (${counts.major})` : `Major (${counts.major})` },
        { id: 'cross', label: isBn ? `ক্রস (${counts.cross})` : `Cross (${counts.cross})` },
        { id: 'exotic', label: isBn ? `এক্সোটিক (${counts.exotic})` : `Exotic (${counts.exotic})` },
      ]
    : [
        { id: 'all', label: isBn ? `সব (${counts.all})` : `All (${counts.all})` },
        { id: 'real', label: isBn ? `রিয়েল (${counts.real})` : `Real (${counts.real})` },
        { id: 'otc', label: `OTC (${counts.otc})` },
      ];

  return (
    <div className="signal-card-surface flex h-full flex-col rounded-3xl p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#7da2b0]">
            {isBn
              ? `ধাপ ১ · ${isTv ? 'TradingView FXCM' : 'NXE API'}`
              : `Step 1 · ${isTv ? 'TradingView FXCM' : 'NXE API'}`}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#f4f9fb]">
            {isBn ? 'মার্কেট নির্বাচন' : 'Select Market'}
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-xs tabular-nums text-[#8ab8c7] whitespace-nowrap">
            {loading
              ? isBn
                ? 'লোড হচ্ছে...'
                : 'Loading...'
              : statusSummary.closed > 0
                ? isBn
                  ? `${statusSummary.open} চালু · ${statusSummary.closed} অফ`
                  : `${statusSummary.open} open · ${statusSummary.closed} off`
                : `${statusSummary.open} ${isBn ? 'টি চালু' : 'open'}`}
          </span>
          <button
            type="button"
            onClick={onRetry}
            disabled={loading}
            title={isBn ? 'মার্কেট স্ট্যাটাস রিফ্রেশ করুন' : 'Refresh market status'}
            aria-label={isBn ? 'মার্কেট স্ট্যাটাস রিফ্রেশ করুন' : 'Refresh market status'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#8ac6d6]/14 bg-[#07131a] text-[#8ab8c7] hover:border-[#b7f226]/40 hover:text-[#f4f9fb] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Timeframe selector */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#7da2b0]">
            {isBn ? 'ক্যান্ডেল টাইমফ্রেম' : 'Candle Timeframe'}
          </p>
          {isTv && (
            <span className="font-mono text-[10px] text-[#7fd3eb]">
              {isBn ? 'FXCM: 1m–1h সমর্থিত' : 'FXCM: 1m–1h live'}
            </span>
          )}
        </div>
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#060f14] p-1 border border-[#8ac6d6]/10 sm:grid-cols-8 lg:grid-cols-4">
          {TIMEFRAME_OPTIONS.map((option) => {
            const active = selectedTf === option.value;
            const disabled = isTv && !TRADINGVIEW_TIMEFRAMES.has(option.value);
            return (
              <button
                key={option.value}
                type="button"
                disabled={disabled}
                title={
                  disabled
                    ? isBn
                      ? '5s/15s/30s-এর জন্য NXE API চালু করুন'
                      : 'Switch to NXE API for 5s/15s/30s candles'
                    : undefined
                }
                onClick={() => onSelectTf(option.value)}
                className={`min-h-[38px] rounded-lg font-mono text-xs font-semibold tabular-nums transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#b7f226] ${
                  disabled
                    ? 'cursor-not-allowed text-[#3d5964] opacity-50'
                    : active
                      ? 'cursor-pointer bg-[#b7f226] text-[#071104]'
                      : 'cursor-pointer text-[#8eaab5] hover:bg-[#10232d] hover:text-[#f4f9fb]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b8b97]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isBn ? 'মার্কেট খুঁজুন (যেমন EUR/USD, EURJPY)...' : 'Search market (e.g. EURUSD, EURJPY)...'}
          aria-label="Search market"
          className="h-12 w-full rounded-xl border border-[#8ac6d6]/14 bg-[#060f14] pl-10 pr-4 text-sm text-[#f4f9fb] placeholder:text-[#5c7883] focus:border-[#b7f226]/60 focus:outline-none transition-colors"
        />
      </div>

      {/* Filter Tabs */}
      {markets.length > 0 && (
        <div className="mt-3 flex items-center gap-1 rounded-xl bg-[#060f14] p-1 border border-[#8ac6d6]/10 overflow-x-auto">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] flex-1 rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#b7f226] ${
                filter === tab.id
                  ? 'bg-[#152d38] text-[#f4f9fb]'
                  : 'text-[#7f9ca7] hover:text-[#d5e8ef]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Market List / Loading / Error */}
      <div className="custom-scroll mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1 min-h-[260px] max-h-[60vh] lg:max-h-[430px]">
        {loading && (
          <div className="space-y-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex h-[64px] items-center gap-3.5 rounded-2xl border border-[#8ac6d6]/8 bg-[#0b1820]/70 px-4 animate-pulse"
              >
                <div className="h-8 w-12 rounded-full bg-[#16303d]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-28 rounded bg-[#16303d]" />
                  <div className="h-2.5 w-20 rounded bg-[#112630]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-[#ff3b5c]/25 bg-[#1b0f14]/60 px-5 py-8 text-center">
            <AlertCircle className="h-7 w-7 text-[#ff5e77]" />
            <h3 className="mt-3 font-display text-base font-semibold text-[#f4f9fb]">
              {errorCode === 'NXE_KEY_MISSING'
                ? isBn
                  ? 'NXE API টোকেন সেট করা হয়নি'
                  : 'NXE API Token Required'
                : isBn
                  ? 'মার্কেট লোড করা যায়নি'
                  : 'Could Not Load Markets'}
            </h3>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#b2c3ca]">
              {errorCode === 'NXE_KEY_MISSING'
                ? isBn
                  ? 'Settings > Secrets প্যানেলে NXE_API_KEY যোগ করুন, অথবা এখনই NXE অফ করে TradingView FXCM (৪৫টি মার্কেট) চালু করুন।'
                  : 'Add NXE_API_KEY in Settings > Secrets, or switch off NXE and use live TradingView FXCM (45 markets) right now.'
                : error}
            </p>
            <div className="mt-5 flex flex-col gap-2 w-full max-w-[260px]">
              {!isTv && (
                <button
                  type="button"
                  onClick={() => onChangeProvider('tradingview')}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#b7f226] px-4 py-2 text-xs font-bold text-[#071104] hover:bg-[#c9f851] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isBn ? 'TradingView FXCM চালু করুন (৪৫)' : 'Turn ON TradingView FXCM (45)'}
                </button>
              )}
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#183340] px-5 py-2 text-xs font-semibold text-[#f4f9fb] hover:bg-[#214556] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {isBn ? 'আবার চেষ্টা করুন' : 'Retry Connection'}
              </button>
            </div>
          </div>
        )}

        {!loading && !error && filteredMarkets.length === 0 && (
          <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-[#8ac6d6]/10 bg-[#071218]/60 px-5 py-8 text-center">
            <p className="text-sm font-medium text-[#d5e8ef]">
              {markets.length === 0
                ? isBn
                  ? 'কোনো লাইভ মার্কেট পাওয়া যায়নি'
                  : 'No live markets available'
                : isBn
                  ? 'এই নামে কোনো মার্কেট মেলেনি'
                  : 'No markets match your search'}
            </p>
            <p className="mt-1.5 text-xs text-[#73909b]">
              {markets.length === 0
                ? isTv
                  ? isBn
                    ? 'TradingView FXCM ফিড পুনরায় চেষ্টা করুন।'
                    : 'Retry connecting to the live TradingView FXCM feed.'
                  : isBn
                    ? 'NXE QX সার্ভার চালু আছে কিনা যাচাই করুন।'
                    : 'Verify your NXE QX Chart API server is active.'
                : isBn
                  ? 'অন্য কোনো পেয়ারের নাম লিখে খুঁজুন।'
                  : 'Try another currency code or switch filter tabs.'}
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          filteredMarkets.map((market) => {
            const isClosed = market.isOpen === false;
            const selected = !isClosed && selectedMarket?.symbol === market.symbol;
            const [base, quote] = extractCurrencyCodes(market);
            const otc = isOtcMarket(market);

            return (
              <button
                key={market.symbol}
                type="button"
                disabled={isClosed}
                onClick={() => onSelectMarket(market)}
                className={`flex min-h-[64px] w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-[#b7f226] ${
                  isClosed
                    ? 'market-row-surface opacity-55 cursor-not-allowed'
                    : selected
                      ? 'market-row-selected cursor-pointer'
                      : 'market-row-surface cursor-pointer'
                }`}
              >
                <div className={isClosed ? 'grayscale opacity-75 shrink-0' : 'shrink-0'}>
                  <CurrencyFlags base={base} quote={quote} />
                </div>

                <div className="min-w-0 flex-1">
                  <div
                    className={`truncate font-display text-[15px] font-bold tracking-tight ${
                      isClosed ? 'text-[#8ba0a8]' : 'text-[#f4f9fb]'
                    }`}
                  >
                    {market.name}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] font-medium text-[#7e9ba7]">
                    {isTv ? (
                      <>
                        <span className={isClosed ? 'text-[#7f8f96] font-semibold' : 'text-[#56ccf2] font-semibold'}>
                          FXCM
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[10px] text-[#8eaab5] truncate">
                          {isClosed
                            ? isBn
                              ? 'মার্কেট বন্ধ'
                              : 'Market Closed'
                            : market.tvSymbol || `FX:${market.symbol}`}
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          {isClosed
                            ? isBn
                              ? 'মার্কেট বন্ধ'
                              : 'Market Closed'
                            : otc
                              ? isBn
                                ? 'ওটিসি মার্কেট'
                                : 'OTC Market'
                              : isBn
                                ? 'রিয়েল মার্কেট'
                                : 'Real Market'}
                        </span>
                        {!isClosed && typeof market.payout === 'number' && market.payout > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-[#b7f226]/90">{market.payout}%</span>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {isClosed ? (
                  <span className="inline-flex shrink-0 items-center rounded-md border border-[#ff3b5c]/30 bg-[#2a1016]/85 px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-[#ff7d93]">
                    {isBn ? 'অফ' : 'OFF'}
                  </span>
                ) : (
                  selected && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#b7f226] text-[#071104]">
                      <Check className="h-4 w-4 stroke-[2.8]" />
                    </div>
                  )
                )}
              </button>
            );
          })}
      </div>
    </div>
  );
}
