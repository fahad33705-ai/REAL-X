import { ArrowRight, CheckCircle2, Clock, RefreshCw, ShieldCheck, Square, XCircle } from 'lucide-react';
import {
  extractCurrencyCodes,
  formatCandleClock,
  formatEntryWindow,
  formatTimeframe,
  getDisplayMtgTime,
  getDisplayTargetTime,
  type BotStage,
  type LanguageMode,
  type MarketItem,
  type OutcomeStatus,
  type ScanMode,
  type SignalResult,
} from '../types';
import { CurrencyFlags } from './CurrencyFlags';
import { RobotMascot, type MascotMode } from './RobotMascot';

interface SignalStageProps {
  stage: BotStage;
  selectedMarket: MarketItem | null;
  selectedTf: number;
  scanMode: ScanMode;
  signal: SignalResult | null;
  liveTimeSec: number;
  scanError: string | null;
  scanAttempt?: number;
  scanRetryInSec?: number;
  lastWaitReason?: string | null;
  language: LanguageMode;
  autoTrackingActive: boolean;
  onChangeScanMode: (mode: ScanMode) => void;
  onStartEngine: () => void;
  onScanMarket: () => void;
  onStopScanning?: () => void;
}

export function SignalStage({
  stage,
  selectedMarket,
  selectedTf,
  scanMode,
  signal,
  liveTimeSec,
  scanError,
  scanAttempt = 0,
  scanRetryInSec = 0,
  lastWaitReason = null,
  language,
  autoTrackingActive,
  onChangeScanMode,
  onStartEngine,
  onScanMarket,
  onStopScanning,
}: SignalStageProps) {
  const isBn = language === 'bn';

  const isCall = signal?.direction === 'CALL';
  const isPut = signal?.direction === 'PUT';
  const isWait = signal?.direction === 'WAIT';

  const mascotMode: MascotMode =
    stage === 'sleeping'
      ? 'sleeping'
      : stage === 'scanning'
        ? 'scanning'
        : stage === 'signal' && signal
          ? signal.direction === 'PUT'
            ? 'put'
            : signal.direction === 'WAIT'
              ? 'wait'
              : 'call'
          : 'ready';

  const stepLabel = stage === 'sleeping' ? (isBn ? 'ইঞ্জিন স্ট্যাটাস' : 'Engine Status') : isBn ? 'ধাপ ২' : 'Step 2';

  let title = isBn ? 'কাইরো ঘুমিয়ে আছে' : 'Kairo is sleeping';
  let subtitle = isBn
    ? 'মার্কেট নির্বাচন করে প্রাইস অ্যাকশন অ্যানালাইসিস শুরু করতে ইঞ্জিন চালু করুন।'
    : 'Start the engine when you are ready to select a market and begin price-action analysis.';

  if (stage === 'ready') {
    if (!selectedMarket) {
      title = isBn ? 'একটি মার্কেট বেছে নিন' : 'Choose a market';
      subtitle = isBn
        ? 'স্ক্যান শুরু করতে তালিকা থেকে যেকোনো একটি পেয়ার নির্বাচন করুন।'
        : 'Select a pair from the list to begin scanning.';
    } else {
      title = isBn ? 'স্ক্যান করার জন্য প্রস্তুত' : 'Ready to Scan';
      subtitle =
        scanMode === 'sniper'
          ? isBn
            ? `${selectedMarket.name} (${formatTimeframe(selectedTf)}) — স্নাইপার মোড: ৩+ কনফ্লুয়েন্স মিললেই শুধু সিগন্যাল দেবে।`
            : `${selectedMarket.name} (${formatTimeframe(selectedTf)}) — Sniper mode only fires when 3+ raw price-action checks align.`
          : isBn
            ? `${selectedMarket.name} (${formatTimeframe(selectedTf)}) — পূর্ববর্তী ক্যান্ডেল বিশ্লেষণ করে রানিং ক্যান্ডেল শেষের আগেই সিগন্যাল দেবে।`
            : `${selectedMarket.name} (${formatTimeframe(selectedTf)}) — Reads prior candles fast for a pre-close next-candle edge.`;
    }
  } else if (stage === 'scanning') {
    if (scanRetryInSec > 0) {
      title = isBn ? 'পরবর্তী ক্যান্ডেলের অপেক্ষায়' : 'Waiting for Next Candle';
      subtitle = '';
    } else {
      title = isBn ? 'লাইভ ক্যান্ডেল ও মার্কেট রিড' : 'Reading Live Market';
      subtitle = isBn
        ? 'রানিং ক্যান্ডেল, পূর্ববর্তী ১৮০টি ক্যান্ডেল, স্ট্রং লেভেল ও ট্র্যাপ ফিল্টার যাচাই করা হচ্ছে...'
        : 'Reading the running candle, 180 prior bars, working levels, and trap filters...';
    }
  } else if (stage === 'signal' && signal) {
    if (isWait) {
      title = isBn ? 'এই ক্যান্ডেল স্কিপ করুন' : 'Skip This Candle';
      subtitle = isBn
        ? 'অ্যাকুরেসি বাঁচাতে মার্কেট পরিষ্কার না থাকায় এআই অপেক্ষা করতে বলছে।'
        : 'Market noise or conflicting structure detected — skipping protects accuracy.';
    } else {
      title = isBn ? 'সিগন্যাল প্রস্তুত' : 'Signal Ready';
      subtitle = isBn
        ? 'পূর্ববর্তী মার্কেট অ্যানালাইসিস থেকে পরবর্তী ক্যান্ডেলের জন্য ডাইরেক্ট সিগন্যাল।'
        : 'Prepared from raw candle structure for the exact next candle.';
    }
  }

  const outcomeLabel = (outcome?: OutcomeStatus) => {
    switch (outcome) {
      case 'WIN':
        return isBn ? 'উইন (ডাইরেক্ট)' : 'WIN (Direct)';
      case 'MTG_WIN':
        return isBn ? 'উইন (MTG ১-স্টেপ)' : 'WIN (MTG Step 1)';
      case 'LOSS':
        return isBn ? 'লস' : 'LOSS';
      case 'DOJI':
        return isBn ? 'ডোজি' : 'DOJI';
      default:
        return isBn ? 'ক্যান্ডেল ক্লোজ অপেক্ষমাণ' : 'Pending Close';
    }
  };

  return (
    <div className="signal-card-surface anim-fade-in flex h-full flex-col items-center justify-between rounded-3xl px-5 py-7 sm:px-8 sm:py-9 text-center">
      {/* Top Status Heading */}
      <div className="w-full max-w-md">
        <p className="text-xs font-semibold tracking-wider text-[#7ca1af]">{stepLabel}</p>

        <h2
          className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#f4f9fb] sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          {title}
        </h2>

        {subtitle && <p className="mt-2.5 text-sm leading-relaxed text-[#94aab5]">{subtitle}</p>}

        {/* Sniper vs Aggressive Accuracy Filter Mode */}
        {stage !== 'sleeping' && (
          <div className="mx-auto mt-4 inline-flex items-center gap-1 rounded-xl border border-[#8ac6d6]/12 bg-[#060f14] p-1">
            <button
              type="button"
              onClick={() => onChangeScanMode('sniper')}
              className={`min-h-[34px] rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#b7f226] ${
                scanMode === 'sniper'
                  ? 'bg-[#b7f226] text-[#071104]'
                  : 'text-[#8eaab5] hover:text-[#f4f9fb]'
              }`}
            >
              {isBn ? 'স্নাইপার' : 'Sniper'}
            </button>
            <button
              type="button"
              onClick={() => onChangeScanMode('aggressive')}
              className={`min-h-[34px] rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#b7f226] ${
                scanMode === 'aggressive'
                  ? 'bg-[#1a3442] text-[#f4f9fb]'
                  : 'text-[#8eaab5] hover:text-[#f4f9fb]'
              }`}
            >
              {isBn ? 'এগ্রেসিভ' : 'Aggressive'}
            </button>
          </div>
        )}

        {/* Active market header unboxed metadata */}
        {stage !== 'sleeping' && selectedMarket && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#b8d4de]">
            <CurrencyFlags
              base={extractCurrencyCodes(selectedMarket)[0]}
              quote={extractCurrencyCodes(selectedMarket)[1]}
              size="sm"
            />
            <span>{selectedMarket.name}</span>
            <span aria-hidden="true" className="text-[#4a6b78]">
              ·
            </span>
            <span className="font-mono tabular-nums text-[#b7f226]">{formatTimeframe(selectedTf)}</span>
            <span aria-hidden="true" className="text-[#4a6b78]">
              ·
            </span>
            <span
              className={`font-mono text-[11px] font-semibold ${
                selectedMarket.provider === 'tradingview' ? 'text-[#56ccf2]' : 'text-[#8eaab5]'
              }`}
            >
              {selectedMarket.provider === 'tradingview' ? 'FXCM' : 'NXE'}
            </span>
            {typeof selectedMarket.payout === 'number' && selectedMarket.payout > 0 && (
              <>
                <span aria-hidden="true" className="text-[#4a6b78]">
                  ·
                </span>
                <span className="font-mono tabular-nums">{selectedMarket.payout}%</span>
              </>
            )}
            <span aria-hidden="true" className="text-[#4a6b78]">
              ·
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#d7ecf3]">
              <Clock className="h-3 w-3 text-[#b7f226]" />
              {formatCandleClock(liveTimeSec)}
            </span>
          </div>
        )}

        {/* MTG / Non-MTG / Skip directive */}
        {stage === 'signal' && signal && (
          <p
            className={`mt-3.5 font-display text-xs font-bold tracking-[0.14em] ${
              signal.outcome === 'MTG_PENDING'
                ? 'text-[#38bdf8]'
                : isWait
                  ? 'text-[#fbbf24]'
                  : 'text-[#b7f226]'
            }`}
          >
            {signal.outcome === 'MTG_PENDING'
              ? isBn
                ? 'MTG ১-স্টেপ চালু · একই দিকে রিকভারি এন্ট্রি'
                : 'MTG 1-STEP ACTIVE · SAME DIRECTION RECOVERY'
              : isWait
                ? isBn
                  ? 'ক্যাপিটাল সেফটি · পরবর্তী ক্যান্ডেলের জন্য অপেক্ষা করুন'
                  : 'WAIT FILTER · PROTECTING ACCURACY'
                : isBn
                  ? 'ডাইরেক্ট + অটো ১-স্টেপ MTG'
                  : 'DIRECT + AUTO 1-STEP MTG'}
          </p>
        )}
      </div>

      {/* Central Mascot */}
      <div className="my-4 w-full max-w-sm">
        {stage === 'scanning' && (
          <p className="mb-1 text-[11px] font-semibold tracking-[0.22em] text-[#5ea5ba] font-mono tabular-nums">
            {isBn
              ? `অটো-স্ক্যান চলছে${scanAttempt > 1 ? ` · চেষ্টা #${scanAttempt}` : ''}`
              : `AUTO-SCANNING${scanAttempt > 1 ? ` · ATTEMPT #${scanAttempt}` : ''}`}
          </p>
        )}
        <RobotMascot mode={mascotMode} signalDirection={signal?.direction} compact={stage === 'signal'} />
      </div>

      {/* Previous skipped candle reason while continuous auto-scan waits */}
      {stage === 'scanning' && lastWaitReason && (
        <div className="mb-4 w-full max-w-md rounded-2xl border border-[#fbbf24]/25 bg-[#241c0d]/70 px-4 py-3 text-left text-xs leading-relaxed text-[#fde68a]">
          <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[11px] font-bold text-[#fcd34d] tabular-nums">
            <span>{isBn ? 'আগের ক্যান্ডেল স্কিপ' : 'Last Candle Skipped'}</span>
            {scanRetryInSec > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {isBn ? `${scanRetryInSec}s পর রিস্ক্যান` : `Retry in ${scanRetryInSec}s`}
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#f5df98]">{lastWaitReason}</p>
        </div>
      )}

      {/* Error banner if scan failed */}
      {scanError && (
        <div
          role="alert"
          className="mb-4 w-full max-w-md rounded-2xl border border-[#ff3b5c]/30 bg-[#2a1117]/75 px-4 py-3 text-left text-xs leading-relaxed text-[#ffc9d2]"
        >
          {scanError}
        </div>
      )}

      {/* Bottom Action Zone */}
      <div className="w-full max-w-md">
        {stage === 'sleeping' && (
          <button
            type="button"
            onClick={onStartEngine}
            className="inline-flex min-h-[54px] w-full max-w-[260px] items-center justify-center gap-2 rounded-2xl bg-[#b7f226] px-7 py-3.5 font-display text-[15px] font-bold text-[#071104] transition-all hover:bg-[#c9f851] active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7f226]"
          >
            <span>{isBn ? 'ইঞ্জিন চালু করুন' : 'Start Engine'}</span>
            <ArrowRight className="h-4 w-4 stroke-[2.5]" />
          </button>
        )}

        {stage === 'ready' && (
          <button
            type="button"
            onClick={onScanMarket}
            disabled={!selectedMarket}
            className={`inline-flex min-h-[54px] w-full max-w-[260px] items-center justify-center gap-2 rounded-2xl px-7 py-3.5 font-display text-[15px] font-bold transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7f226] ${
              !selectedMarket
                ? 'cursor-not-allowed bg-[#243d48] text-[#7c97a3]'
                : 'cursor-pointer bg-[#b7f226] text-[#071104] hover:bg-[#c9f851] active:scale-[0.98]'
            }`}
          >
            <span>{isBn ? 'মার্কেট স্ক্যান করুন' : 'Scan Market'}</span>
          </button>
        )}

        {stage === 'scanning' && (
          <div className="flex flex-col items-center gap-2.5">
            <div className="inline-flex min-h-[50px] w-full max-w-[260px] items-center justify-center gap-2 rounded-2xl bg-[#112a36] px-6 py-3 font-display text-sm font-bold text-[#a9dbe9] border border-[#5ea5ba]/25 whitespace-nowrap">
              <RefreshCw className="h-4 w-4 animate-spin text-[#b7f226]" />
              <span className="tabular-nums">
                {scanRetryInSec > 0
                  ? isBn
                    ? `পরের স্ক্যান ${scanRetryInSec}s পর...`
                    : `Next check in ${scanRetryInSec}s...`
                  : isBn
                    ? 'সিগন্যাল খোঁজা হচ্ছে...'
                    : 'Hunting Signal...'}
              </span>
            </div>

            {onStopScanning && (
              <button
                type="button"
                onClick={onStopScanning}
                className="inline-flex min-h-[42px] w-full max-w-[220px] items-center justify-center gap-2 rounded-xl border border-[#ff3b5c]/30 bg-[#241016]/80 px-5 py-2 text-xs font-semibold text-[#ff9eb0] hover:bg-[#33161e] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Square className="h-3 w-3 fill-current" />
                <span>{isBn ? 'স্ক্যানিং বন্ধ করুন' : 'Stop Scanning'}</span>
              </button>
            )}
          </div>
        )}

        {stage === 'signal' && signal && (
          <div className="space-y-4 text-left">
            {/* Primary CALL / PUT / WAIT Result Block */}
            <div
              className={`flex items-center justify-between gap-4 rounded-2xl px-5 py-4 sm:px-6 sm:py-5 ${
                isCall
                  ? 'bg-[#b7f226] text-[#071104]'
                  : isPut
                    ? 'bg-[#ff3b5c] text-white'
                    : 'border border-[#fbbf24]/40 bg-[#2a200d] text-[#fde68a]'
              }`}
            >
              <div>
                <div className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                  {signal.direction}
                </div>
                {isWait && (
                  <div className="mt-0.5 text-[11px] font-bold tracking-wide text-[#fcd34d]">
                    {isBn ? 'ট্রেড এড়িয়ে চলুন' : 'NO CLEAN EDGE'}
                  </div>
                )}
              </div>
              <div className="min-w-0 text-right">
                {!isWait ? (
                  <>
                    <div
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isCall ? 'text-[#1c330d]' : 'text-white/85'
                      }`}
                    >
                      {isBn ? 'এন্ট্রি টাইম' : 'Entry Time'}
                    </div>
                    <div
                      className={`font-mono text-2xl font-extrabold leading-tight tabular-nums sm:text-3xl ${
                        isCall ? 'text-[#071104]' : 'text-white'
                      }`}
                    >
                      {formatCandleClock(getDisplayTargetTime(signal), signal.tf)}
                    </div>
                    <div
                      className={`mt-1 inline-flex items-center justify-end gap-1.5 font-mono text-[13px] font-bold tabular-nums ${
                        isCall ? 'text-[#132607]' : 'text-white'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full animate-pulse ${
                          isCall ? 'bg-[#132607]' : 'bg-white'
                        }`}
                      />
                      <span>
                        {isBn ? 'লাইভ:' : 'Live:'} {formatCandleClock(liveTimeSec)}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-bold leading-snug text-[#fef3c7]">
                      {isBn ? 'পরবর্তী ক্যান্ডেল' : 'Next Candle'}
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#fde68a]">
                      {formatCandleClock(getDisplayTargetTime(signal), signal.tf)}
                    </div>
                    <div className="mt-1 inline-flex items-center justify-end gap-1.5 font-mono text-[12px] font-bold tabular-nums text-[#fcd34d]">
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#fbbf24] animate-pulse" />
                      <span>
                        {isBn ? 'লাইভ:' : 'Live:'} {formatCandleClock(liveTimeSec)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Pure Price-Action AI Breakdown & Confluence Checklist */}
            <div className="rounded-2xl border border-[#8ac6d6]/12 bg-[#071117]/80 p-4 sm:p-5">
              {/* Exact Entry Window line */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#8ac6d6]/10 pb-2.5 text-xs">
                <span className="font-medium text-[#8baab6]">
                  {isBn ? 'এন্ট্রি → এক্সপায়ারি' : 'Entry → Expiry'}
                </span>
                <span className="font-mono font-bold tabular-nums text-[#f4f9fb]">
                  {formatEntryWindow(getDisplayTargetTime(signal), signal.tf)}
                </span>
              </div>

              {typeof signal.providerClockDriftSec === 'number' &&
                Math.abs(signal.providerClockDriftSec) > 15 &&
                (() => {
                  const absDrift = Math.round(Math.abs(signal.providerClockDriftSec));
                  const mins = Math.floor(absDrift / 60);
                  const secs = absDrift % 60;
                  const driftLabel = isBn
                    ? mins > 0
                      ? `${mins} মিনিট ${secs} সেকেন্ড`
                      : `${secs} সেকেন্ড`
                    : mins > 0
                      ? `${mins}m ${secs}s`
                      : `${secs}s`;
                  return (
                    <p className="mb-3 rounded-xl border border-[#fbbf24]/25 bg-[#241c0d]/75 px-3 py-2 text-[10px] leading-snug text-[#fde68a]">
                      {isBn
                        ? `সতর্কতা: ${signal.provider === 'tradingview' ? 'FXCM' : 'NXE'} সার্ভারের নিজের ডেটা বর্তমানে রিয়েল লাইভ টাইম থেকে ${driftLabel} ${signal.providerClockDriftSec > 0 ? 'পিছিয়ে' : 'এগিয়ে'} আছে। দেখানো ঘড়ি রিয়েল লাইভ টাইমের সাথে মিলানো — একদম ০-সেকেন্ড লাইভ ডেটার জন্য Data Feed Switch থেকে TradingView FXCM চালু করুন।`
                        : `Warning: ${signal.provider === 'tradingview' ? 'FXCM' : 'NXE'} server feed is currently ${driftLabel} ${signal.providerClockDriftSec > 0 ? 'behind' : 'ahead of'} real time. Displayed clock is synced to live time — switch Data Feed Switch to TradingView FXCM for exact 0s real-time candles.`}
                    </p>
                  );
                })()}

              {signal.lateWindow && !isWait && (
                <p className="mb-3 rounded-xl bg-[#2a1d0d]/80 px-3 py-2 text-[11px] font-medium text-[#fde68a]">
                  {isBn
                    ? 'ক্যান্ডেল ওপেন হতে আর কয়েক সেকেন্ড বাকি — এন্ট্রি টাইম মিলিয়ে ঠিক ওপেনিংয়ে এন্ট্রি নিন।'
                    : 'Only a few seconds remain before candle open — enter right at the opening clock tick.'}
                </p>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#f4f9fb]">{signal.setupName}</h3>
                <span
                  className={`font-mono text-xs tabular-nums font-semibold ${
                    isWait || signal.confidence < 69
                      ? 'text-[#fcd34d]'
                      : signal.confidence >= 84
                        ? 'text-[#b7f226]'
                        : 'text-[#8ee37a]'
                  }`}
                >
                  {signal.entryGrade ? `${signal.entryGrade} · ` : ''}
                  {signal.confidence}%
                  {typeof signal.chopScore === 'number' && (
                    <span className="ml-2 font-normal text-[#7f9ca7]">
                      {isBn ? 'নয়েজ' : 'Chop'} {signal.chopScore}
                    </span>
                  )}
                  {typeof signal.liveEdgeScore === 'number' && (
                    <span className="ml-2 font-normal text-[#7fd3eb]">
                      {isBn ? 'কোয়ালিটি' : 'Edge'} {signal.liveEdgeScore}
                    </span>
                  )}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#b2c9d3]">{signal.reasoning}</p>

              {/* Human-Style Chart Reading Summary (Running Candle First, Market Condition, Pattern, Strong Level, Psychology) */}
              {(signal.runningCandleRead ||
                signal.marketCondition ||
                signal.activePattern ||
                signal.strongLevelNote ||
                signal.buyerSellerRead) && (
                <div className="mt-3 space-y-2 border-t border-[#8ac6d6]/10 pt-3 text-[11px] leading-snug">
                  {signal.runningCandleRead && (
                    <div className="rounded-xl border border-[#5ea5ba]/25 bg-[#0b1f29]/75 px-3 py-2">
                      <div className="text-[10px] font-semibold text-[#7fd3eb]">
                        {isBn ? 'রানিং ক্যান্ডেল লাইভ রিড' : 'Live Running Candle Read'}
                      </div>
                      <div className="mt-0.5 text-[#e6f6fa]">{signal.runningCandleRead}</div>
                    </div>
                  )}

                  {(signal.marketCondition || signal.activePattern) && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {signal.marketCondition && (
                        <div>
                          <div className="text-[10px] font-medium text-[#6f8e9b]">
                            {isBn ? 'মার্কেট অবস্থা' : 'Market Condition'}
                          </div>
                          <div className="mt-0.5 font-semibold text-[#e2f1f6]">{signal.marketCondition}</div>
                        </div>
                      )}
                      {signal.activePattern && (
                        <div>
                          <div className="text-[10px] font-medium text-[#6f8e9b]">
                            {isBn ? 'সক্রিয় প্যাটার্ন' : 'Active Pattern'}
                          </div>
                          <div className="mt-0.5 font-semibold text-[#b7f226]">{signal.activePattern}</div>
                        </div>
                      )}
                    </div>
                  )}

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
                        {isBn ? 'বায়ার/সেলার চাপ: ' : 'Buyer / Seller Flow: '}
                      </span>
                      <span className="text-[#c6dce5]">{signal.buyerSellerRead}</span>
                    </div>
                  )}

                  {isWait && signal.trapWarnings && signal.trapWarnings.length > 0 && (
                    <div className="rounded-xl border border-[#fbbf24]/25 bg-[#241c0d]/70 px-3 py-2 text-[10px] text-[#fde68a]">
                      <div className="font-bold text-[#fcd34d]">
                        {isBn ? 'ট্র্যাপ সতর্কতা' : 'Trap Filters Triggered'}
                      </div>
                      <div className="mt-0.5 leading-relaxed">{signal.trapWarnings.slice(0, 2).join(' · ')}</div>
                    </div>
                  )}
                </div>
              )}

              {signal.confluences && signal.confluences.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-[#8ac6d6]/10 pt-3">
                  {signal.confluences.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[11px] leading-snug text-[#c6dce5]">
                      <ShieldCheck
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          isWait ? 'text-[#fbbf24]' : 'text-[#b7f226]'
                        }`}
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Raw Key Levels with real touch counts + Reversal Magnet */}
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#8ac6d6]/10 pt-3 font-mono text-xs tabular-nums sm:grid-cols-4">
                <div>
                  <div className="text-[10px] font-sans font-medium text-[#6f8e9b]">
                    {isBn ? 'এন্ট্রি' : 'Entry'}
                  </div>
                  <div className="mt-0.5 font-semibold text-[#f4f9fb]">
                    {signal.entryPrice.toFixed(signal.precision)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-sans font-medium text-[#6f8e9b]">
                    {isBn ? 'সাপোর্ট' : 'Support'}
                    {typeof signal.supportTouches === 'number' && signal.supportTouches > 0 ? ` (${signal.supportTouches}x)` : ''}
                  </div>
                  <div className="mt-0.5 font-semibold text-[#b7f226]">
                    {signal.supportLevel.toFixed(signal.precision)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-sans font-medium text-[#6f8e9b]">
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
                  <div className="text-[10px] font-sans font-medium text-[#6f8e9b]">
                    {isBn ? 'রিভার্সাল জোন' : 'Reversal Zone'}
                  </div>
                  <div className="mt-0.5 font-semibold text-[#fde68a]">
                    {(typeof signal.reversalZone === 'number' ? signal.reversalZone : signal.supportLevel).toFixed(
                      signal.precision,
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-2.5 text-right font-mono text-[10px] tabular-nums text-[#6d8d9b]">
                {isBn
                  ? `মোট ${signal.candlesAnalyzed}টি পূর্ববর্তী ক্যান্ডেল বিশ্লেষণ করা হয়েছে (কোনো ইন্ডিকেটর ছাড়া)`
                  : `Read ${signal.candlesAnalyzed} naked candles (zero indicators)`}
              </div>

              {/* Live 1-Step MTG Recovery Alert Strip */}
              {!isWait && signal.outcome === 'MTG_PENDING' && (
                <div className="mt-4 rounded-2xl border border-[#38bdf8]/40 bg-[#0c2736]/85 px-4 py-3 text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#7fd3eb]">
                    <span>
                      {isBn ? '১ম ক্যান্ডেল মিস — MTG ১-স্টেপ নিন!' : 'Step 1 Missed — Take MTG Step 1'}
                    </span>
                    <span className="font-mono tabular-nums text-[#f4f9fb]">
                      {signal.direction === 'CALL' ? '↑ CALL' : '↓ PUT'} ·{' '}
                      {formatCandleClock(getDisplayMtgTime(signal), signal.tf)}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#9ecad9]">
                    <span>
                      {formatEntryWindow(getDisplayMtgTime(signal), signal.tf)}
                    </span>
                    {typeof signal.mtgOpenPrice === 'number' && typeof signal.mtgLivePrice === 'number' && (
                      <span>
                        {signal.mtgOpenPrice.toFixed(signal.precision)} → {signal.mtgLivePrice.toFixed(signal.precision)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Automatic Win / Loss Tracker Status (hidden for WAIT) */}
              {!isWait && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#8ac6d6]/10 pt-3">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {signal.outcome === 'WIN' || signal.outcome === 'MTG_WIN' ? (
                      <CheckCircle2 className="h-4 w-4 text-[#b7f226]" />
                    ) : signal.outcome === 'LOSS' ? (
                      <XCircle className="h-4 w-4 text-[#ff4f6d]" />
                    ) : (
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${
                          signal.outcome === 'MTG_PENDING' ? 'text-[#38bdf8]' : 'text-[#6ba7ba]'
                        } ${autoTrackingActive ? 'animate-spin' : ''}`}
                      />
                    )}
                    <span
                      className={
                        signal.outcome === 'WIN' || signal.outcome === 'MTG_WIN'
                          ? 'text-[#b7f226]'
                          : signal.outcome === 'LOSS'
                            ? 'text-[#ff617d]'
                            : signal.outcome === 'MTG_PENDING'
                              ? 'text-[#7fd3eb]'
                              : 'text-[#a2bec9]'
                      }
                    >
                      {signal.outcome === 'WIN' ||
                      signal.outcome === 'LOSS' ||
                      signal.outcome === 'DOJI' ||
                      signal.outcome === 'MTG_WIN'
                        ? outcomeLabel(signal.outcome)
                        : signal.outcome === 'MTG_PENDING'
                          ? isBn
                            ? 'MTG ট্র্যাকিং চলছে...'
                            : 'Tracking MTG Step 1...'
                          : isBn
                            ? 'অটো ট্র্যাকিং চলছে...'
                            : 'Auto-tracking close...'}
                    </span>
                  </div>

                  <div className="font-mono text-[11px] tabular-nums text-[#8ab1bf]">
                    {typeof signal.resolvedOpenPrice === 'number' && typeof signal.resolvedClosePrice === 'number' ? (
                      <span>
                        {signal.resolvedOpenPrice.toFixed(signal.precision)} →{' '}
                        <span
                          className={
                            signal.outcome === 'WIN'
                              ? 'font-semibold text-[#b7f226]'
                              : signal.outcome === 'LOSS' || signal.outcome === 'MTG_PENDING' || signal.outcome === 'MTG_WIN'
                                ? 'font-semibold text-[#ff617d]'
                                : 'text-[#f4f9fb]'
                          }
                        >
                          {signal.resolvedClosePrice.toFixed(signal.precision)}
                        </span>
                      </span>
                    ) : typeof signal.resolvedOpenPrice === 'number' && typeof signal.liveTargetPrice === 'number' ? (
                      <span>
                        {signal.resolvedOpenPrice.toFixed(signal.precision)} → {signal.liveTargetPrice.toFixed(signal.precision)}
                      </span>
                    ) : (
                      <span>{isBn ? 'ক্লোজ হলে রেজাল্ট অটো দেখাবে' : 'Updates automatically at close'}</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Rescan CTA */}
            <button
              type="button"
              onClick={onScanMarket}
              className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border px-6 py-3 font-display text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                isPut
                  ? 'border-[#ff3b5c]/30 bg-[#1c1015] text-[#f4f9fb] hover:bg-[#29151d]'
                  : isWait
                    ? 'border-[#fbbf24]/30 bg-[#1e180c] text-[#fde68a] hover:bg-[#2c2311]'
                    : 'border-[#8ac6d6]/18 bg-[#0e2029] text-[#f4f9fb] hover:bg-[#152e3a]'
              }`}
            >
              <RefreshCw className="h-4 w-4" />
              <span>{isBn ? 'পরবর্তী ক্যান্ডেল স্ক্যান করুন' : 'Scan Next Candle'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
