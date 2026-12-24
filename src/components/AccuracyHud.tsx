import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, History, Trash2 } from 'lucide-react';
import {
  formatCandleClock,
  formatTimeframe,
  getDisplayTargetTime,
  type LanguageMode,
  type SignalResult,
} from '../types';
import { HistoryDetailModal } from './HistoryDetailModal';

interface AccuracyHudProps {
  history: SignalResult[];
  language: LanguageMode;
  onClearHistory: () => void;
}

type HistoryFilter = 'all' | 'win' | 'loss';

export function AccuracyHud({ history, language, onClearHistory }: AccuracyHudProps) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const pushedHistoryStateRef = useRef(false);
  const isBn = language === 'bn';

  const selectedSignal = selectedHistoryId
    ? history.find((item) => item.id === selectedHistoryId) ?? null
    : null;

  const openSignalDetail = useCallback((item: SignalResult) => {
    setSelectedHistoryId(item.id);
    if (typeof window !== 'undefined' && !pushedHistoryStateRef.current) {
      try {
        window.history.pushState({ rnHistoryDetailId: item.id }, '');
        pushedHistoryStateRef.current = true;
      } catch {
        // Ignore history push errors in restricted contexts
      }
    }
  }, []);

  const closeSignalDetail = useCallback(() => {
    setSelectedHistoryId(null);
    if (typeof window !== 'undefined' && pushedHistoryStateRef.current) {
      pushedHistoryStateRef.current = false;
      try {
        window.history.back();
      } catch {
        // Ignore history back errors
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (pushedHistoryStateRef.current) {
        pushedHistoryStateRef.current = false;
        setSelectedHistoryId(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  let wins = 0;
  let mtgWins = 0;
  let losses = 0;
  let dojis = 0;
  let pending = 0;

  for (const item of history) {
    if (item.outcome === 'WIN') wins += 1;
    else if (item.outcome === 'MTG_WIN') mtgWins += 1;
    else if (item.outcome === 'LOSS') losses += 1;
    else if (item.outcome === 'DOJI') dojis += 1;
    else pending += 1;
  }

  const totalWins = wins + mtgWins;
  const totalResolved = totalWins + losses;
  const accuracy = totalResolved > 0 ? Math.round((totalWins / totalResolved) * 100) : null;

  const visibleHistory = history.filter((item) => {
    if (filter === 'win') return item.outcome === 'WIN' || item.outcome === 'MTG_WIN';
    if (filter === 'loss') return item.outcome === 'LOSS';
    return true;
  });

  const formatTime = (ms: number) =>
    new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const statusText = (outcome?: SignalResult['outcome']) => {
    switch (outcome) {
      case 'WIN':
        return { label: 'WIN', cls: 'text-[#b7f226]' };
      case 'MTG_WIN':
        return { label: 'MTG WIN', cls: 'text-[#7fd3eb]' };
      case 'LOSS':
        return { label: 'LOSS', cls: 'text-[#ff5c77]' };
      case 'DOJI':
        return { label: 'DOJI', cls: 'text-[#9bb2bc]' };
      case 'MTG_PENDING':
        return { label: 'MTG...', cls: 'text-[#facc15]' };
      default:
        return { label: 'PENDING', cls: 'text-[#7e9ba7]' };
    }
  };

  return (
    <section id="history" className="signal-card-surface rounded-3xl p-3 sm:p-4">
      {/* Compact History Toggle Bar */}
      <button
        type="button"
        onClick={() => setHistoryOpen((prev) => !prev)}
        aria-expanded={historyOpen}
        className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-[#8ac6d6]/12 bg-[#07131a]/80 px-4 py-3 text-left transition-colors hover:border-[#b7f226]/40 hover:bg-[#0c1d27] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#b7f226]"
      >
        <div className="flex items-center gap-2.5">
          <History className="h-4 w-4 text-[#b7f226]" />
          <span className="font-display text-sm font-bold text-[#f4f9fb]">
            {isBn ? 'History (উইন / লস ও রেজাল্ট)' : 'History'}
          </span>
          <span className="font-mono text-xs tabular-nums text-[#7e9ba7]">({history.length})</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9bb6c2]">
          <span>{historyOpen ? (isBn ? 'বন্ধ করুন' : 'Hide') : isBn ? 'দেখুন' : 'View'}</span>
          {historyOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </div>
      </button>

      {/* Expandable Full History Panel (HUD + Stats + Filters + Table together) */}
      {historyOpen && (
        <div className="anim-fade-in mt-3 px-2 pb-2 sm:px-3 sm:pb-3">
          <div className="border-b border-[#8ac6d6]/10 pb-4 pt-2">
            <h2 className="font-display text-xl font-bold tracking-tight text-[#f4f9fb]">
              {isBn ? 'উইন / লস ও MTG HUD' : 'Win / Loss & MTG HUD'}
            </h2>
            <p className="mt-1 text-xs text-[#7e9ba7]">
              {isBn
                ? 'যেকোনো সিগন্যালে টাচ করলে সব বিস্তারিত দেখতে পারবেন।'
                : 'Tap any signal row to open its full analysis and price-action breakdown.'}
            </p>
          </div>

          {/* 4-column unboxed KPI strip */}
          <div className="grid grid-cols-2 gap-4 py-5 sm:grid-cols-4 border-b border-[#8ac6d6]/10 mb-4">
            <div>
              <p className="text-xs font-medium text-[#7e9ba7]">{isBn ? 'মোট অ্যাকুরেসি' : 'Accuracy'}</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#b7f226]">
                {accuracy === null ? '—' : `${accuracy}%`}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#7e9ba7]">{isBn ? 'উইন (ডাইরেক্ট + MTG)' : 'Wins (Direct + MTG)'}</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#f4f9fb]">
                {totalWins}
                {mtgWins > 0 && (
                  <span className="ml-2 text-xs font-normal text-[#7fd3eb]">
                    {wins}D + {mtgWins}M
                  </span>
                )}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#7e9ba7]">{isBn ? 'লস' : 'Losses'}</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#ff5c77]">{losses}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#7e9ba7]">{isBn ? 'মোট স্ক্যান' : 'Signals'}</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#d8ecf3]">
                {history.length}
                {pending > 0 && (
                  <span className="ml-2 text-xs font-normal text-[#7e9ba7]">
                    {pending} {isBn ? 'বাকি' : 'open'}
                  </span>
                )}
                {dojis > 0 && (
                  <span className="ml-2 text-xs font-normal text-[#7e9ba7]">
                    {dojis} doji
                  </span>
                )}
              </p>
            </div>
          </div>
          {history.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-[#a9c2cc]">
                {isBn ? 'এখনো কোনো সিগন্যাল হিস্ট্রি নেই' : 'No signal history yet'}
              </p>
              <p className="mt-1 text-xs text-[#6f8e9b]">
                {isBn
                  ? 'মার্কেট বেছে স্ক্যান করলে উইন ও লস রেজাল্টগুলো এখানে জমা হবে।'
                  : 'Scan a live market to record your Win and Loss results here.'}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 rounded-xl border border-[#8ac6d6]/12 bg-[#060f14] p-1">
                  {(
                    [
                      { id: 'all', label: isBn ? `সব (${history.length})` : `All (${history.length})` },
                      { id: 'win', label: isBn ? `উইন (${wins + mtgWins})` : `WIN (${wins + mtgWins})` },
                      { id: 'loss', label: isBn ? `লস (${losses})` : `LOSS (${losses})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`min-h-[32px] rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        filter === tab.id
                          ? tab.id === 'win'
                            ? 'bg-[#b7f226] text-[#071104]'
                            : tab.id === 'loss'
                              ? 'bg-[#ff3b5c] text-white'
                              : 'bg-[#152d38] text-[#f4f9fb]'
                          : 'text-[#7f9ca7] hover:text-[#d5e8ef]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    closeSignalDetail();
                    onClearHistory();
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#8ba5b0] hover:bg-[#192b33] hover:text-[#ff6b81] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {isBn ? 'হিস্ট্রি মুছুন' : 'Clear History'}
                </button>
              </div>

              {visibleHistory.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#7e9ba7]">
                  {isBn ? 'এই ফিল্টারে কোনো রেজাল্ট নেই।' : 'No results match this filter.'}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#8ac6d6]/10 text-[#6e8d9a]">
                        <th className="py-2.5 pr-4 font-medium">{isBn ? 'এন্ট্রি টাইম' : 'Entry Time'}</th>
                        <th className="py-2.5 pr-4 font-medium">{isBn ? 'মার্কেট' : 'Market'}</th>
                        <th className="py-2.5 pr-4 font-medium">{isBn ? 'দিক' : 'Direction'}</th>
                        <th className="py-2.5 pr-4 font-medium">{isBn ? 'সেটআপ' : 'Price Action Setup'}</th>
                        <th className="py-2.5 pr-4 text-right font-medium">{isBn ? 'ওপেন → ক্লোজ' : 'Open → Close'}</th>
                        <th className="py-2.5 text-right font-medium">{isBn ? 'ফলাফল' : 'Outcome'}</th>
                        <th className="w-6 py-2.5" aria-hidden="true" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#8ac6d6]/6">
                      {visibleHistory.map((item) => {
                        const st = statusText(item.outcome);
                        return (
                          <tr
                            key={item.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => openSignalDetail(item)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                openSignalDetail(item);
                              }
                            }}
                            aria-label={`${item.symbol} ${item.direction} ${st.label} — ${isBn ? 'বিস্তারিত দেখুন' : 'View details'}`}
                            className="group h-[48px] cursor-pointer transition-colors hover:bg-[#10232d]/80 active:bg-[#152e3b] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#b7f226]"
                          >
                            <td className="py-2.5 pr-4 font-mono tabular-nums font-semibold text-[#cbe5ef] whitespace-nowrap">
                              {item.targetCandleTime
                                ? formatCandleClock(getDisplayTargetTime(item), item.tf)
                                : formatTime(item.createdAt)}
                            </td>
                            <td className="py-2.5 pr-4 whitespace-nowrap">
                              <span className="font-semibold text-[#f4f9fb]">{item.symbol}</span>
                              <span className="ml-2 font-mono text-[11px] text-[#7e9ba7]">
                                {formatTimeframe(item.tf)}
                              </span>
                              <span
                                className={`ml-1.5 font-mono text-[10px] font-semibold ${
                                  item.provider === 'tradingview' ? 'text-[#56ccf2]' : 'text-[#8eaab5]'
                                }`}
                              >
                                {item.provider === 'tradingview' ? 'FXCM' : 'Quotex'}
                              </span>
                            </td>
                            <td className="py-2.5 pr-4 whitespace-nowrap">
                              <span
                                className={`font-display font-bold ${
                                  item.direction === 'CALL'
                                    ? 'text-[#b7f226]'
                                    : item.direction === 'PUT'
                                      ? 'text-[#ff5c77]'
                                      : 'text-[#fbbf24]'
                                }`}
                              >
                                {item.direction === 'CALL'
                                  ? '↑ CALL'
                                  : item.direction === 'PUT'
                                    ? '↓ PUT'
                                    : 'WAIT'}
                              </span>
                              <span className="ml-2 font-mono tabular-nums text-[11px] text-[#7e9ba7]">
                                {item.confidence}%
                              </span>
                            </td>
                            <td className="max-w-[210px] truncate py-2.5 pr-4 text-[#b8ced7]">
                              {item.setupName}
                            </td>
                            <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-[#d8ecf3] whitespace-nowrap">
                              {typeof item.resolvedClosePrice === 'number'
                                ? `${(item.resolvedOpenPrice ?? item.entryPrice).toFixed(item.precision)} → ${item.resolvedClosePrice.toFixed(item.precision)}`
                                : item.entryPrice.toFixed(item.precision)}
                            </td>
                            <td className={`py-2.5 text-right font-mono font-semibold whitespace-nowrap ${st.cls}`}>
                              {item.outcome === 'PENDING' || !item.outcome
                                ? isBn
                                  ? 'ট্র্যাকিং...'
                                  : 'TRACKING...'
                                : st.label}
                            </td>
                            <td className="py-2.5 pl-2 text-right text-[#5f7f8c] transition-transform group-hover:translate-x-0.5 group-hover:text-[#b7f226]">
                              <ChevronRight className="inline-block h-4 w-4" />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Full Signal Detail Modal with Back Button */}
      {selectedSignal && (
        <HistoryDetailModal
          signal={selectedSignal}
          language={language}
          onBack={closeSignalDetail}
        />
      )}
    </section>
  );
}
