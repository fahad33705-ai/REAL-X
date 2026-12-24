export type BotStage = 'sleeping' | 'ready' | 'scanning' | 'signal';

export type SignalDirection = 'CALL' | 'PUT' | 'WAIT';

export type ScanMode = 'sniper' | 'aggressive';

export type OutcomeStatus = 'PENDING' | 'MTG_PENDING' | 'WIN' | 'MTG_WIN' | 'LOSS' | 'DOJI';

export type LanguageMode = 'en' | 'bn';

export type DataProvider = 'nxe' | 'tradingview';

export interface MarketItem {
  symbol: string;
  name: string;
  payout?: number;
  provider?: DataProvider;
  exchange?: string;
  tvSymbol?: string;
  category?: 'major' | 'cross' | 'exotic' | 'metal' | (string & {});
  isOpen?: boolean;
  marketStatus?: 'open' | 'closed';
}

export interface SignalResult {
  id: string;
  provider?: DataProvider;
  exchange?: string;
  tvSymbol?: string;
  asset: string;
  symbol: string;
  tf: number;
  precision: number;
  direction: SignalDirection;
  confidence: number;
  entryGrade?: 'A+' | 'A' | 'B' | 'SKIP';
  nonMtg?: boolean;
  scanMode?: ScanMode;
  chopScore?: number;
  liveEdgeScore?: number;
  lateWindow?: boolean;
  deliveredBeforeClose?: boolean;
  tooLateForCandle?: boolean;
  waitForNextCandleSec?: number;
  scanDurationMs?: number;
  setupName: string;
  candleRead: string;
  runningCandleRead?: string;
  horizonAlignment?: string;
  trapWarnings?: string[];
  reasoning: string;
  marketCondition?: string;
  activePattern?: string;
  strongLevelNote?: string;
  buyerSellerRead?: string;
  reversalZone?: number;
  supportTouches?: number;
  resistanceTouches?: number;
  macroStructure?: string;
  confluences?: string[];
  supportLevel: number;
  resistanceLevel: number;
  entryPrice: number;
  scanCandleTime: number;
  targetCandleTime: number;
  displayTargetCandleTime?: number;
  realServerTime?: number;
  providerClockDriftSec?: number;
  remainingSec: number;
  serverTime: number;
  candlesAnalyzed: number;
  totalCandlesLoaded: number;
  createdAt: number;
  mtgNote: string;
  outcome?: OutcomeStatus;
  resolvedOpenPrice?: number;
  resolvedClosePrice?: number;
  liveTargetPrice?: number;
  mtgEnabled?: boolean;
  mtgTargetCandleTime?: number;
  mtgOpenPrice?: number;
  mtgClosePrice?: number;
  mtgLivePrice?: number;
}

export interface TimeframeOption {
  value: number;
  label: string;
}

export const TIMEFRAME_OPTIONS: TimeframeOption[] = [
  { value: 5, label: '5s' },
  { value: 15, label: '15s' },
  { value: 30, label: '30s' },
  { value: 60, label: '1m' },
  { value: 120, label: '2m' },
  { value: 300, label: '5m' },
  { value: 900, label: '15m' },
  { value: 3600, label: '1h' },
];

export const TRADINGVIEW_TIMEFRAMES = new Set([60, 120, 300, 900, 3600]);

export function formatTimeframe(tf: number): string {
  const match = TIMEFRAME_OPTIONS.find((item) => item.value === tf);
  if (match) return match.label;
  if (tf < 60) return `${tf}s`;
  if (tf < 3600) return `${Math.round(tf / 60)}m`;
  return `${Math.round(tf / 3600)}h`;
}

export function formatCandleClock(epochSec: number, _tf?: number): string {
  const date = new Date(epochSec * 1000);
  if (Number.isNaN(date.getTime())) return '--:--:--';
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
}

export function getDisplayTargetTime(signal: {
  targetCandleTime: number;
  displayTargetCandleTime?: number;
}): number {
  return typeof signal.displayTargetCandleTime === 'number' &&
    Number.isFinite(signal.displayTargetCandleTime)
    ? signal.displayTargetCandleTime
    : signal.targetCandleTime;
}

export function getDisplayMtgTime(signal: {
  targetCandleTime: number;
  displayTargetCandleTime?: number;
  mtgTargetCandleTime?: number;
  tf: number;
}): number {
  const baseTarget = getDisplayTargetTime(signal);
  if (
    typeof signal.mtgTargetCandleTime === 'number' &&
    Number.isFinite(signal.mtgTargetCandleTime) &&
    typeof signal.displayTargetCandleTime === 'number' &&
    Number.isFinite(signal.displayTargetCandleTime)
  ) {
    const stepOffset = signal.mtgTargetCandleTime - signal.targetCandleTime;
    return signal.displayTargetCandleTime + stepOffset;
  }
  return typeof signal.mtgTargetCandleTime === 'number' && Number.isFinite(signal.mtgTargetCandleTime)
    ? signal.mtgTargetCandleTime
    : baseTarget + signal.tf;
}

export function formatEntryWindow(targetCandleTime: number, tf: number): string {
  return `${formatCandleClock(targetCandleTime, tf)} → ${formatCandleClock(targetCandleTime + tf, tf)}`;
}

export function isOtcMarket(market: MarketItem): boolean {
  return market.symbol.toLowerCase().includes('otc') || market.name.toLowerCase().includes('otc');
}

export function extractCurrencyCodes(market: MarketItem): [string, string] {
  const cleanName = market.name.replace(/\(otc\)/gi, '').trim();
  const slashParts = cleanName.split('/').map((p) => p.replace(/[^A-Za-z]/g, '').toUpperCase());
  if (slashParts.length === 2 && slashParts[0].length >= 3 && slashParts[1].length >= 3) {
    return [slashParts[0].slice(0, 3), slashParts[1].slice(0, 3)];
  }
  const cleanSym = market.symbol.replace(/_?otc$/i, '').replace(/[^A-Za-z]/g, '').toUpperCase();
  if (cleanSym.length >= 6) {
    return [cleanSym.slice(0, 3), cleanSym.slice(3, 6)];
  }
  return [cleanSym.slice(0, 3) || 'FX', 'USD'];
}
