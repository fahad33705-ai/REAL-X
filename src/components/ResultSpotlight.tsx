import { ArrowLeft, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import {
  formatCandleClock,
  formatEntryWindow,
  formatTimeframe,
  getDisplayMtgTime,
  getDisplayTargetTime,
  type LanguageMode,
  type SignalResult,
} from '../types';
import { RobotMascot } from './RobotMascot';

interface ResultSpotlightProps {
  result: SignalResult;
  language: LanguageMode;
  onScanAgain: () => void;
  onDismiss: () => void;
}

function DiamondGlint({ className, color }: { className: string; color: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`pointer-events-none absolute ${className}`}
      fill={color}
      aria-hidden="true"
    >
      <path d="M12 0C12 7.5 16.5 12 24 12C16.5 12 12 16.5 12 24C12 16.5 7.5 12 0 12C7.5 12 12 7.5 12 0Z" />
    </svg>
  );
}

export function ResultSpotlight({ result, language, onScanAgain, onDismiss }: ResultSpotlightProps) {
  const isBn = language === 'bn';
  const isMtgWin = result.outcome === 'MTG_WIN';
  const isWin = result.outcome === 'WIN' || isMtgWin;
  const isLoss = result.outcome === 'LOSS';

  const accentHex = isWin ? '#b7f226' : isLoss ? '#ff4f6d' : '#56ccf2';
  const haloStyle = isMtgWin
    ? 'radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(183, 242, 38, 0.2) 45%, transparent 74%)'
    : isWin
      ? 'radial-gradient(circle, rgba(183, 242, 38, 0.28) 0%, rgba(16, 98, 56, 0.16) 45%, transparent 74%)'
      : isLoss
        ? 'radial-gradient(circle, rgba(255, 59, 92, 0.30) 0%, rgba(128, 18, 42, 0.16) 45%, transparent 74%)'
        : 'radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, rgba(18, 72, 98, 0.14) 45%, transparent 74%)';

  const cardGradient = isMtgWin
    ? 'linear-gradient(160deg, rgba(16, 46, 54, 0.96) 0%, rgba(11, 24, 18, 0.98) 55%, rgba(15, 34, 22, 0.97) 100%)'
    : isWin
      ? 'linear-gradient(160deg, rgba(19, 44, 18, 0.96) 0%, rgba(7, 17, 16, 0.98) 55%, rgba(10, 26, 20, 0.97) 100%)'
      : isLoss
        ? 'linear-gradient(160deg, rgba(48, 15, 24, 0.96) 0%, rgba(16, 8, 14, 0.98) 55%, rgba(28, 12, 18, 0.97) 100%)'
        : 'linear-gradient(160deg, rgba(12, 34, 46, 0.96) 0%, rgba(7, 16, 22, 0.98) 55%, rgba(10, 24, 34, 0.97) 100%)';

  const borderColor = isWin
    ? 'rgba(183, 242, 38, 0.45)'
    : isLoss
      ? 'rgba(255, 79, 109, 0.45)'
      : 'rgba(86, 204, 242, 0.38)';

  const welcomeHeadline = isMtgWin
    ? isBn
      ? 'অভিনন্দন — MTG উইন!'
      : 'MTG WIN!'
    : isWin
      ? isBn
        ? 'অভিনন্দন — উইন!'
        : 'Welcome, WIN!'
      : isLoss
        ? isBn
          ? 'এবার লস হয়েছে'
          : 'LOSS — Stay Sharp'
        : isBn
          ? 'ডোজি — সমতা'
          : 'DOJI — Draw';

  const subCopy = isMtgWin
    ? isBn
      ? '১-স্টেপ MTG ক্যান্ডেল সফলভাবে আপনার দিকে ক্লোজ হয়ে রিকভারি উইন এসেছে।'
      : '1-Step MTG recovery candle closed cleanly in your direction.'
    : isWin
      ? isBn
        ? 'আপনার ডাইরেক্ট প্রাইস-অ্যাকশন এন্ট্রি প্রথম ক্যান্ডেলেই উইন হয়েছে।'
        : 'Your direct next-candle call closed in profit on Step 1.'
      : isLoss
        ? isBn
          ? result.mtgEnabled
            ? 'ডাইরেক্ট ও ১-স্টেপ MTG—উভয় ক্যান্ডেল বিপরীত দিকে ক্লোজ হয়েছে।'
            : 'এই ক্যান্ডেলটি বিপরীত দিকে ক্লোজ হয়েছে—পরবর্তী ক্লিন সেটআপের জন্য প্রস্তুত হন।'
          : result.mtgEnabled
            ? 'Both the direct candle and 1-Step MTG closed against the call.'
            : 'This candle closed against the call—wait cleanly for the next high-confluence setup.'
        : isBn
          ? 'ওপেন এবং ক্লোজ প্রাইস একই ছিল।'
          : 'The target candle opened and closed at the exact same level.';

  const openPrice = result.resolvedOpenPrice ?? result.entryPrice;
  const closePrice = result.resolvedClosePrice;

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#03080b] px-4 py-10">
      {/* Ambient viewport glow */}
      <div
        className="pointer-events-none absolute h-[620px] w-[620px] rounded-full blur-3xl anim-halo-breath"
        style={{ background: haloStyle }}
      />

      {/* Twinkling background diamond glints */}
      <div className="pointer-events-none absolute inset-0 mx-auto max-w-2xl">
        <DiamondGlint className="left-[10%] top-[18%] h-5 w-5 anim-sparkle-1" color={accentHex} />
        <DiamondGlint className="right-[12%] top-[14%] h-6 w-6 anim-sparkle-2" color={accentHex} />
        <DiamondGlint className="left-[16%] bottom-[20%] h-4 w-4 anim-sparkle-3" color="#f4f9fb" />
        <DiamondGlint className="right-[14%] bottom-[22%] h-5 w-5 anim-sparkle-4" color={accentHex} />
        <DiamondGlint className="left-[46%] top-[10%] h-4 w-4 anim-sparkle-5" color="#f4f9fb" />
        <DiamondGlint className="right-[40%] bottom-[12%] h-4 w-4 anim-sparkle-6" color={accentHex} />
      </div>

      {/* Main Shimmering Result Card */}
      <article
        className="anim-result-pop relative z-10 w-full max-w-[440px] overflow-hidden rounded-[2rem] p-7 text-center shadow-2xl sm:p-9"
        style={{ background: cardGradient, border: `1px solid ${borderColor}` }}
      >
        {/* Diagonal shimmer sheen sweep */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 anim-shimmer-sweep"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${
              isWin
                ? 'rgba(198, 248, 81, 0.22)'
                : isLoss
                  ? 'rgba(255, 110, 134, 0.22)'
                  : 'rgba(120, 214, 245, 0.2)'
            } 50%, transparent 100%)`,
          }}
        />

        {/* Subtle inner sparkles */}
        <DiamondGlint className="right-6 top-6 h-4 w-4 anim-sparkle-2" color={accentHex} />
        <DiamondGlint className="left-7 top-16 h-3 w-3 anim-sparkle-4" color="#f4f9fb" />

        {/* Result Icon */}
        <div className="relative z-10 flex justify-center">
          {isWin ? (
            <CheckCircle2 className="h-12 w-12 text-[#b7f226]" />
          ) : isLoss ? (
            <XCircle className="h-12 w-12 text-[#ff4f6d]" />
          ) : (
            <RefreshCw className="h-11 w-11 text-[#56ccf2]" />
          )}
        </div>

        {/* Big Bold Outcome Headline */}
        <p
          className={`relative z-10 mt-3 font-mono text-xs font-bold tracking-[0.28em] ${
            isWin ? 'text-[#c9f851]' : isLoss ? 'text-[#ff7890]' : 'text-[#8adcf5]'
          }`}
        >
          {isMtgWin
            ? 'AUTO VERIFIED · MTG WIN'
            : isWin
              ? 'AUTO VERIFIED · WIN'
              : isLoss
                ? 'AUTO VERIFIED · LOSS'
                : 'AUTO VERIFIED · DOJI'}
        </p>

        <h1
          className="relative z-10 mt-2 font-display text-4xl font-extrabold tracking-tight text-[#f4f9fb] sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          {welcomeHeadline}
        </h1>

        <p className="relative z-10 mx-auto mt-2.5 max-w-xs text-sm leading-relaxed text-[#b2c7d0]">
          {subCopy}
        </p>

        {/* Celebratory / Supportive Mascot */}
        <div className="relative z-10 my-2">
          <RobotMascot
            mode={isWin ? 'call' : isLoss ? 'put' : 'ready'}
            badgeLabel={isWin ? 'WIN' : isLoss ? 'LOSS' : undefined}
            compact
          />
        </div>

        {/* Clean Unboxed Trade Receipt */}
        <div className="relative z-10 mt-2 rounded-2xl border border-white/10 bg-black/30 p-4 text-left text-xs">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/8">
            <span className="font-display text-sm font-bold text-[#f4f9fb]">
              {result.symbol} · {formatTimeframe(result.tf)}
              <span className="ml-2 font-mono text-[11px] font-semibold text-[#7fd3eb]">
                {result.provider === 'tradingview' ? 'FXCM' : 'NXE'}
              </span>
            </span>
            <span
              className={`font-display text-sm font-extrabold ${
                result.direction === 'CALL' ? 'text-[#b7f226]' : 'text-[#ff5c77]'
              }`}
            >
              {result.direction === 'CALL' ? '↑ CALL' : '↓ PUT'}
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-3 font-mono tabular-nums">
            <div>
              <div className="font-sans text-[10px] font-medium text-[#8ba5b0]">
                {isBn ? 'এন্ট্রি টাইম' : 'Entry Time'}
              </div>
              <div className="mt-0.5 text-sm font-bold text-[#f4f9fb]">
                {formatCandleClock(getDisplayTargetTime(result), result.tf)}
              </div>
              <div className="text-[10px] text-[#7c97a3]">
                {formatEntryWindow(getDisplayTargetTime(result), result.tf)}
              </div>
            </div>

            <div className="text-right">
              <div className="font-sans text-[10px] font-medium text-[#8ba5b0]">
                {isBn ? 'ওপেন → ক্লোজ' : 'Open → Close'}
              </div>
              <div className="mt-0.5 text-xs font-bold text-[#d9eef5]">
                {openPrice.toFixed(result.precision)}
              </div>
              {typeof closePrice === 'number' && (
                <div
                  className={`text-sm font-extrabold ${
                    isWin && !isMtgWin ? 'text-[#b7f226]' : isMtgWin || isLoss ? 'text-[#ff5c77]' : 'text-[#f4f9fb]'
                  }`}
                >
                  → {closePrice.toFixed(result.precision)}
                </div>
              )}
            </div>
          </div>

          {typeof result.mtgOpenPrice === 'number' && typeof result.mtgClosePrice === 'number' && (
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/8 pt-2.5 font-mono text-[11px] tabular-nums">
              <span className="font-sans font-semibold text-[#7fd3eb]">
                {isBn ? 'MTG ১-স্টেপ' : 'MTG Step 1'}
                {result.mtgTargetCandleTime ? ` (${formatCandleClock(getDisplayMtgTime(result), result.tf)})` : ''}
              </span>
              <span className={isMtgWin ? 'font-bold text-[#b7f226]' : 'font-bold text-[#ff5c77]'}>
                {result.mtgOpenPrice.toFixed(result.precision)} → {result.mtgClosePrice.toFixed(result.precision)}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="relative z-10 mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onScanAgain}
            className={`inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 font-display text-[15px] font-bold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isWin
                ? 'bg-[#b7f226] text-[#071104] hover:bg-[#c9f851] focus-visible:outline-[#b7f226]'
                : isLoss
                  ? 'bg-[#ff3b5c] text-white hover:bg-[#ff5370] focus-visible:outline-[#ff3b5c]'
                  : 'bg-[#38bdf8] text-[#04131c] hover:bg-[#5ecbfa] focus-visible:outline-[#38bdf8]'
            }`}
          >
            <RefreshCw className="h-4 w-4" />
            <span>{isBn ? 'পরবর্তী ক্যান্ডেল স্ক্যান করুন' : 'Scan Next Candle'}</span>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#9bb6c2] hover:bg-white/6 hover:text-[#f4f9fb] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isBn ? 'মার্কেট সিলেক্টে ফিরে যান' : 'Back to Select Market'}</span>
          </button>
        </div>
      </article>
    </div>
  );
}
