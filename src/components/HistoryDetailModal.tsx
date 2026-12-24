import { useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  formatCandleClock,
  formatEntryWindow,
  formatTimeframe,
  getDisplayMtgTime,
  getDisplayTargetTime,
  type LanguageMode,
  type SignalResult,
} from '../types';

interface HistoryDetailModalProps {
  signal: SignalResult;
  language: LanguageMode;
  onBack: () => void;
}

export function HistoryDetailModal({ signal, language, onBack }: HistoryDetailModalProps) {
  const isBn = language === 'bn';
  const isCall = signal.direction === 'CALL';
  const isPut = signal.direction === 'PUT';
  const isWait = signal.direction === 'WAIT';

  const isWin = signal.outcome === 'WIN';
  const isMtgWin = signal.outcome === 'MTG_WIN';
  const isLoss = signal.outcome === 'LOSS';
  const isDoji = signal.outcome === 'DOJI';
  const isMtgPending = signal.outcome === 'MTG_PENDING';

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onBack]);

  const outcomeBadge = () => {
    if (isWin) {
      return {
        label: isBn ? 'উইন (ডাইরেক্ট)' : 'WIN · Direct',
        cls: 'border-[#b7f226]/40 bg-[#1a2e0d] text-[#b7f226]',
        icon: <CheckCircle2 className="h-4 w-4 text-[#b7f226]" />,
      };
    }
    if (isMtgWin) {
      return {
        label: isBn ? 'উইন (MTG ১-স্টেপ)' : 'WIN · MTG Step 1',
        cls: 'border-[#38bdf8]/40 bg-[#0d2736] text-[#7fd3eb]',
        icon: <CheckCircle2 className="h-4 w-4 text-[#7fd3eb]" />,
      };
    }
    if (isLoss) {
      return {
        label: isBn ? 'লস' : 'LOSS',
        cls: 'border-[#ff3b5c]/40 bg-[#2e1018] text-[#ff617d]',
        icon: <XCircle className="h-4 w-4 text-[#ff617d]" />,
      };
    }
    if (isDoji) {
      return {
        label: isBn ? 'ডোজি' : 'DOJI',
        cls: 'border-[#8ac6d6]/30 bg-[#13252e] text-[#c7dde5]',
        icon: <RefreshCw className="h-3.5 w-3.5 text-[#9bb2bc]" />,
      };
    }
    if (isMtgPending) {
      return {
        label: isBn ? 'MTG ট্র্যাকিং...' : 'MTG Pending',
        cls: 'border-[#facc15]/40 bg-[#2b230d] text-[#fde047]',
        icon: <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#fde047]" />,
      };
    }
    return {
      label: isBn ? 'ট্র্যাকিং...' : 'Pending Close',
      cls: 'border-[#8ac6d6]/25 bg-[#0e2029] text-[#a2bec9]',
      icon: <Clock className="h-3.5 w-3.5 text-[#7fd3eb]" />,
    };
  };

  const badge = outcomeBadge();
  const displayTarget = getDisplayTargetTime(signal);
  const displayMtg = getDisplayMtgTime(signal);
  const createdDateObj = new Date(signal.createdAt);
  const createdDateText = Number.isNaN(createdDateObj.getTime())
    ? '—'
    : createdDateObj.toLocaleString(isBn ? 'bn-BD' : 'en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      });

  const directOpen =
    typeof signal.resolvedOpenPrice === 'number' && Number.isFinite(signal.resolvedOpenPrice)
      ? signal.resolvedOpenPrice
      : signal.entryPrice;
  const directClose = signal.resolvedClosePrice;
  const hasDirectClose = typeof directClose === 'number' && Number.isFinite(directClose);
  const hasMtgPrices =
    typeof signal.mtgOpenPrice === 'number' &&
    Number.isFinite(signal.mtgOpenPrice) &&
    typeof signal.mtgClosePrice === 'number' &&
    Number.isFinite(signal.mtgClosePrice);
  const hasLivePrice =
    !hasDirectClose &&
    typeof signal.resolvedOpenPrice === 'number' &&
    Number.isFinite(signal.resolvedOpenPrice) &&
    typeof signal.liveTargetPrice === 'number' &&
    Number.isFinite(signal.liveTargetPrice);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#030a0e]/92 backdrop-blur-md anim-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? 'সিগন্যালের বিস্তারিত তথ্য' : 'Signal details'}
      onClick={onBack}
    >
      {/* Inner container stops backdrop click */}
      <div
        className="mx-auto flex h-full w-full max-w-2xl flex-col bg-[#051015] sm:my-6 sm:h-[calc(100vh-3rem)] sm:rounded-3xl sm:border sm:border-[#8ac6d6]/16 sm:shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Header with Back Button */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#8ac6d6]/12 bg-[#07151c]/95 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#8ac6d6]/20 bg-[#0d202a] px-3.5 py-2 text-xs font-bold text-[#f4f9fb] transition-colors hover:border-[#b7f226]/50 hover:bg-[#142d3b] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#b7f226]"
          >
            <ArrowLeft className="h-4 w-4 text-[#b7f226]" />
            <span>{isBn ? 'ব্যাক' : 'Back'}</span>
          </button>

          <div className="min-w-0 text-right">
            <div className="truncate font-display text-sm font-bold text-[#f4f9fb]">
              {signal.symbol}{' '}
              <span className="font-mono text-xs font-semibold text-[#b7f226]">
                {formatTimeframe(signal.tf)}
              </span>
            </div>
            <div className="font-mono text-[10px] font-semibold text-[#7fd3eb]">
              {signal.provider === 'tradingview' ? 'FXCM' : 'Quotex'}
              {signal.scanMode ? ` · ${signal.scanMode === 'sniper' ? (isBn ? 'স্নাইপার' : 'Sniper') : isBn ? 'এগ্রেসিভ' : 'Aggressive'}` : ''}
            </div>
          </div>
        </div>

        {/* Scrollable Full Detail Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-4">
          {/* Primary Direction + Outcome Banner */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4 ${
              isCall
                ? 'bg-[#b7f226] text-[#071104]'
                : isPut
                  ? 'bg-[#ff3b5c] text-white'
                  : 'border border-[#fbbf24]/40 bg-[#2a200d] text-[#fde68a]'
            }`}
          >
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider opacity-80">
                {isBn ? 'সিগন্যাল দিক' : 'Direction'}
              </div>
              <div className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                {isCall ? '↑ CALL' : isPut ? '↓ PUT' : 'WAIT'}
              </div>
            </div>

            <div className="text-right">
              <div
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  isCall ? 'text-[#1c330d]' : isPut ? 'text-white/85' : 'text-[#fcd34d]'
                }`}
              >
                {isBn ? 'এন্ট্রি টাইম' : 'Entry Time'}
              </div>
              <div className="font-mono text-2xl font-extrabold leading-tight tabular-nums">
                {formatCandleClock(displayTarget, signal.tf)}
              </div>
              <div className="font-mono text-[11px] font-semibold tabular-nums opacity-85">
                {formatEntryWindow(displayTarget, signal.tf)}
              </div>
            </div>
          </div>

          {/* Outcome + Trade Open -> Close Receipt */}
          <div className="rounded-2xl border border-[#8ac6d6]/14 bg-[#07131a]/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#8ac6d6]/10">
              <span className="text-xs font-semibold text-[#8baab6]">
                {isBn ? 'ফলাফল ও প্রাইস মুভ' : 'Outcome & Price Move'}
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${badge.cls}`}>
                {badge.icon}
                <span>{badge.label}</span>
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
              <div>
                <div className="font-sans text-[10px] font-medium text-[#6f8e9b]">
                  {isBn ? 'ডাইরেক্ট ওপেন → ক্লোজ' : 'Direct Open → Close'}
                </div>
                <div className="mt-1 font-bold text-[#e2f1f6]">
                  {directOpen.toFixed(signal.precision)}
                  {hasDirectClose && (
                    <span
                      className={`ml-1.5 ${
                        isWin ? 'text-[#b7f226]' : isMtgWin || isLoss ? 'text-[#ff617d]' : 'text-[#f4f9fb]'
                      }`}
                    >
                      → {directClose.toFixed(signal.precision)}
                    </span>
                  )}
                  {hasLivePrice && (
                    <span className="ml-1.5 text-[#7fd3eb]">
                      → {signal.liveTargetPrice!.toFixed(signal.precision)}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <div className="font-sans text-[10px] font-medium text-[#6f8e9b]">
                  {isBn ? 'স্ক্যান করা হয়েছে' : 'Recorded At'}
                </div>
                <div className="mt-1 text-[11px] font-medium text-[#b8ced7]">{createdDateText}</div>
              </div>
            </div>

            {(hasMtgPrices || (typeof signal.mtgOpenPrice === 'number' && typeof signal.mtgLivePrice === 'number')) && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#8ac6d6]/10 pt-3 text-xs font-mono tabular-nums">
                <span className="font-sans text-[11px] font-semibold text-[#7fd3eb]">
                  {isBn ? 'MTG ১-স্টেপ' : 'MTG Step 1'} ({formatCandleClock(displayMtg, signal.tf)})
                </span>
                <span className={isMtgWin ? 'font-bold text-[#b7f226]' : isLoss ? 'font-bold text-[#ff617d]' : 'text-[#d8ecf3]'}>
                  {signal.mtgOpenPrice!.toFixed(signal.precision)} →{' '}
                  {(hasMtgPrices ? signal.mtgClosePrice! : signal.mtgLivePrice!).toFixed(signal.precision)}
                </span>
              </div>
            )}

            {signal.mtgNote && (
              <div className="mt-2.5 text-[10px] font-semibold tracking-wider text-[#6f8e9b]">
                {signal.mtgNote}
              </div>
            )}
          </div>

          {/* Clock Drift Warning (if present when scanned) */}
          {typeof signal.providerClockDriftSec === 'number' &&
            Math.abs(signal.providerClockDriftSec) > 15 && (
              <div className="rounded-xl border border-[#fbbf24]/25 bg-[#241c0d]/75 px-3.5 py-2.5 text-[11px] leading-snug text-[#fde68a]">
                {isBn
                  ? `নোট: স্ক্যানের সময় ফিডের ঘড়ি রিয়েল টাইম থেকে ${Math.round(Math.abs(signal.providerClockDriftSec))} সেকেন্ড ${signal.providerClockDriftSec > 0 ? 'পিছিয়ে' : 'এগিয়ে'} ছিল। দেখানো এন্ট্রি টাইম লাইভ ঘড়ির সাথে মিলানো।`
                  : `Note: Feed clock differed from real time by ${Math.round(Math.abs(signal.providerClockDriftSec))}s during scan. Displayed clock is aligned to live time.`}
              </div>
            )}

          {/* Setup Name, Confidence, Grade, Chop, Edge */}
          <div className="rounded-2xl border border-[#8ac6d6]/12 bg-[#071117]/85 p-4 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#f4f9fb]">{signal.setupName}</h3>
              <span
                className={`font-mono text-xs tabular-nums font-bold ${
                  isWait || signal.confidence < 69
                    ? 'text-[#fcd34d]'
                    : signal.confidence >= 84
                      ? 'text-[#b7f226]'
                      : 'text-[#8ee37a]'
                }`}
              >
                {signal.entryGrade ? `${signal.entryGrade} · ` : ''}
                {signal.confidence}%
              </span>
            </div>

            {/* Compact Metric Strip */}
            <div className="grid grid-cols-3 gap-2 border-y border-[#8ac6d6]/10 py-2.5 text-center font-mono text-xs tabular-nums">
              <div>
                <div className="font-sans text-[10px] text-[#6f8e9b]">{isBn ? 'কনফিডেন্স' : 'Confidence'}</div>
                <div
                  className={`mt-0.5 font-bold ${
                    isWait || signal.confidence < 69
                      ? 'text-[#fcd34d]'
                      : signal.confidence >= 84
                        ? 'text-[#b7f226]'
                        : 'text-[#8ee37a]'
                  }`}
                >
                  {signal.confidence}%
                </div>
              </div>
              <div>
                <div className="font-sans text-[10px] text-[#6f8e9b]">{isBn ? 'নয়েজ (Chop)' : 'Chop Score'}</div>
                <div className="mt-0.5 font-bold text-[#d8ecf3]">
                  {typeof signal.chopScore === 'number' ? signal.chopScore : '—'}
                </div>
              </div>
              <div>
                <div className="font-sans text-[10px] text-[#6f8e9b]">{isBn ? 'কোয়ালিটি (Edge)' : 'Edge Score'}</div>
                <div className="mt-0.5 font-bold text-[#7fd3eb]">
                  {typeof signal.liveEdgeScore === 'number' ? signal.liveEdgeScore : '—'}
                </div>
              </div>
            </div>

            {/* Full AI Reasoning */}
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6f8e9b]">
                {isBn ? 'মূল বিশ্লেষণ' : 'Full Analysis Reasoning'}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#cfe3ea]">{signal.reasoning}</p>
            </div>
          </div>

          {/* Human-Style Chart Reading Details */}
          {(signal.runningCandleRead ||
            signal.candleRead ||
            signal.marketCondition ||
            signal.activePattern ||
            signal.macroStructure ||
            signal.horizonAlignment ||
            signal.strongLevelNote ||
            signal.buyerSellerRead) && (
            <div className="rounded-2xl border border-[#8ac6d6]/12 bg-[#071117]/85 p-4 space-y-3 text-xs leading-relaxed">
              <div className="text-[11px] font-bold tracking-wide text-[#f4f9fb]">
                {isBn ? 'চার্ট রিডিং ও প্রাইস-অ্যাকশন নোটস' : 'Chart Reading & Price-Action Notes'}
              </div>

              {signal.runningCandleRead && (
                <div className="rounded-xl border border-[#5ea5ba]/25 bg-[#0b1f29]/75 px-3 py-2.5">
                  <div className="text-[10px] font-semibold text-[#7fd3eb]">
                    {isBn ? 'রানিং ক্যান্ডেল লাইভ রিড' : 'Live Running Candle Read'}
                  </div>
                  <div className="mt-0.5 text-[#e6f6fa]">{signal.runningCandleRead}</div>
                </div>
              )}

              {signal.candleRead && (
                <div className="rounded-xl border border-[#8ac6d6]/12 bg-[#0a171f]/80 px-3 py-2.5">
                  <div className="text-[10px] font-semibold text-[#8baab6]">
                    {isBn ? 'পূর্ববর্তী ক্যান্ডেল বিশ্লেষণ' : 'Prior Candle Read'}
                  </div>
                  <div className="mt-0.5 text-[#cfe3ea]">{signal.candleRead}</div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {signal.marketCondition && (
                  <div className="rounded-xl bg-[#0a171f]/70 px-3 py-2">
                    <div className="text-[10px] font-medium text-[#6f8e9b]">
                      {isBn ? 'মার্কেট অবস্থা' : 'Market Condition'}
                    </div>
                    <div className="mt-0.5 font-semibold text-[#e2f1f6]">{signal.marketCondition}</div>
                  </div>
                )}
                {signal.activePattern && (
                  <div className="rounded-xl bg-[#0a171f]/70 px-3 py-2">
                    <div className="text-[10px] font-medium text-[#6f8e9b]">
                      {isBn ? 'সক্রিয় প্যাটার্ন' : 'Active Pattern'}
                    </div>
                    <div className="mt-0.5 font-semibold text-[#b7f226]">{signal.activePattern}</div>
                  </div>
                )}
                {signal.macroStructure && (
                  <div className="rounded-xl bg-[#0a171f]/70 px-3 py-2">
                    <div className="text-[10px] font-medium text-[#6f8e9b]">
                      {isBn ? 'ম্যাক্রো স্ট্রাকচার' : 'Macro Structure'}
                    </div>
                    <div className="mt-0.5 font-semibold text-[#d8ecf3]">{signal.macroStructure}</div>
                  </div>
                )}
                {signal.horizonAlignment && (
                  <div className="rounded-xl bg-[#0a171f]/70 px-3 py-2">
                    <div className="text-[10px] font-medium text-[#6f8e9b]">
                      {isBn ? 'মাল্টি-হরাইজন এলাইনমেন্ট' : 'Horizon Alignment'}
                    </div>
                    <div className="mt-0.5 font-semibold text-[#7fd3eb]">{signal.horizonAlignment}</div>
                  </div>
                )}
              </div>

              {signal.strongLevelNote && (
                <div>
                  <span className="font-semibold text-[#8baab6]">
                    {isBn ? 'কাজ করা স্ট্রং লেভেল: ' : 'Working Level: '}
                  </span>
                  <span className="text-[#c6dce5]">{signal.strongLevelNote}</span>
                </div>
              )}

              {signal.buyerSellerRead && (
                <div>
                  <span className="font-semibold text-[#8baab6]">
                    {isBn ? 'বায়ার / সেলার চাপ: ' : 'Buyer / Seller Flow: '}
                  </span>
                  <span className="text-[#c6dce5]">{signal.buyerSellerRead}</span>
                </div>
              )}
            </div>
          )}

          {/* Trap Warnings */}
          {signal.trapWarnings && signal.trapWarnings.length > 0 && (
            <div className="rounded-2xl border border-[#fbbf24]/25 bg-[#241c0d]/70 p-4 text-xs text-[#fde68a]">
              <div className="font-bold text-[#fcd34d]">
                {isBn ? 'ট্র্যাপ সতর্কতা' : 'Trap Warnings'}
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] leading-relaxed">
                {signal.trapWarnings.map((warn, idx) => (
                  <li key={idx}>{warn}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Confluences */}
          {signal.confluences && signal.confluences.length > 0 && (
            <div className="rounded-2xl border border-[#8ac6d6]/12 bg-[#071117]/85 p-4">
              <div className="mb-2.5 text-[11px] font-bold tracking-wide text-[#f4f9fb]">
                {isBn ? 'কনফ্লুয়েন্স পয়েন্টস' : 'Confluences'}
              </div>
              <ul className="space-y-2">
                {signal.confluences.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs leading-snug text-[#c6dce5]">
                    <ShieldCheck
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isWait ? 'text-[#fbbf24]' : 'text-[#b7f226]'
                      }`}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Key Price Levels */}
          <div className="rounded-2xl border border-[#8ac6d6]/12 bg-[#071117]/85 p-4">
            <div className="mb-3 text-[11px] font-bold tracking-wide text-[#f4f9fb]">
              {isBn ? 'গুরুত্বপূর্ণ প্রাইস লেভেল' : 'Key Price Levels'}
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono text-xs tabular-nums sm:grid-cols-4">
              <div>
                <div className="font-sans text-[10px] font-medium text-[#6f8e9b]">
                  {isBn ? 'এন্ট্রি' : 'Entry'}
                </div>
                <div className="mt-0.5 font-semibold text-[#f4f9fb]">
                  {signal.entryPrice.toFixed(signal.precision)}
                </div>
              </div>
              <div>
                <div className="font-sans text-[10px] font-medium text-[#6f8e9b]">
                  {isBn ? 'সাপোর্ট' : 'Support'}
                  {typeof signal.supportTouches === 'number' && signal.supportTouches > 0
                    ? ` (${signal.supportTouches}x)`
                    : ''}
                </div>
                <div className="mt-0.5 font-semibold text-[#b7f226]">
                  {signal.supportLevel.toFixed(signal.precision)}
                </div>
              </div>
              <div>
                <div className="font-sans text-[10px] font-medium text-[#6f8e9b]">
                  {isBn ? 'রেজিস্ট্যান্স' : 'Resistance'}
                  {typeof signal.resistanceTouches === 'number' && signal.resistanceTouches > 0
                    ? ` (${signal.resistanceTouches}x)`
                    : ''}
                </div>
                <div className="mt-0.5 font-semibold text-[#ff617d]">
                  {signal.resistanceLevel.toFixed(signal.precision)}
                </div>
              </div>
              <div>
                <div className="font-sans text-[10px] font-medium text-[#6f8e9b]">
                  {isBn ? 'রিভার্সাল জোন' : 'Reversal Zone'}
                </div>
                <div className="mt-0.5 font-semibold text-[#fde68a]">
                  {(typeof signal.reversalZone === 'number'
                    ? signal.reversalZone
                    : signal.supportLevel
                  ).toFixed(signal.precision)}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#8ac6d6]/10 pt-2.5 font-mono text-[10px] tabular-nums text-[#6d8d9b]">
              <span>
                {isBn
                  ? `বিশ্লেষণকৃত ক্যান্ডেল: ${signal.candlesAnalyzed} / ${signal.totalCandlesLoaded}`
                  : `Candles analyzed: ${signal.candlesAnalyzed} / ${signal.totalCandlesLoaded}`}
              </span>
              {typeof signal.scanDurationMs === 'number' && signal.scanDurationMs > 0 && (
                <span>
                  {isBn
                    ? `স্ক্যান সময়: ${(signal.scanDurationMs / 1000).toFixed(1)}s`
                    : `Scan time: ${(signal.scanDurationMs / 1000).toFixed(1)}s`}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Back CTA */}
        <div className="shrink-0 border-t border-[#8ac6d6]/12 bg-[#07151c]/95 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#8ac6d6]/22 bg-[#0e2029] px-5 py-2.5 font-display text-sm font-bold text-[#f4f9fb] transition-colors hover:border-[#b7f226]/50 hover:bg-[#152f3c] active:scale-[0.98] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-[#b7f226]" />
            <span>{isBn ? 'হিস্ট্রিতে ফিরে যান' : 'Back to History'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
