import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Menu, Volume2, VolumeX } from 'lucide-react';
import {
  TRADINGVIEW_TIMEFRAMES,
  formatTimeframe,
  type BotStage,
  type DataProvider,
  type LanguageMode,
  type MarketItem,
  type OutcomeStatus,
  type ScanMode,
  type SignalResult,
} from './types';
import { DataSourceSwitch } from './components/DataSourceSwitch';
import { MarketSelector } from './components/MarketSelector';
import { SignalStage } from './components/SignalStage';
import { AccuracyHud } from './components/AccuracyHud';
import { ResultSpotlight } from './components/ResultSpotlight';
import { loadSoundEnabled, playBotSound, saveSoundEnabled, unlockAudio } from './utils/soundEngine';

const STORAGE_HISTORY_KEY = 'nxe_signal_bot_history_v1';
const STORAGE_TF_KEY = 'nxe_signal_bot_tf_v1';
const STORAGE_LANG_KEY = 'nxe_signal_bot_lang_v1';
const STORAGE_MODE_KEY = 'nxe_signal_bot_mode_v1';
const STORAGE_PROVIDER_KEY = 'nxe_signal_bot_provider_v1';

function loadStoredProvider(): DataProvider {
  try {
    return localStorage.getItem(STORAGE_PROVIDER_KEY) === 'tradingview' ? 'tradingview' : 'nxe';
  } catch {
    return 'nxe';
  }
}

function hasStoredProvider(): boolean {
  try {
    const val = localStorage.getItem(STORAGE_PROVIDER_KEY);
    return val === 'tradingview' || val === 'nxe';
  } catch {
    return false;
  }
}

function loadStoredHistory(): SignalResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is SignalResult => {
        if (!item || typeof item !== 'object') return false;
        const s = item as Partial<SignalResult>;
        return (
          typeof s.id === 'string' &&
          typeof s.symbol === 'string' &&
          typeof s.tf === 'number' &&
          Number.isFinite(s.tf) &&
          typeof s.entryPrice === 'number' &&
          Number.isFinite(s.entryPrice) &&
          typeof s.supportLevel === 'number' &&
          Number.isFinite(s.supportLevel) &&
          typeof s.resistanceLevel === 'number' &&
          Number.isFinite(s.resistanceLevel) &&
          typeof s.targetCandleTime === 'number' &&
          Number.isFinite(s.targetCandleTime) &&
          (s.direction === 'CALL' || s.direction === 'PUT' || s.direction === 'WAIT')
        );
      })
      .map((item) => ({
        ...item,
        provider: item.provider === 'tradingview' ? ('tradingview' as const) : ('nxe' as const),
        confidence:
          typeof item.confidence === 'number' && Number.isFinite(item.confidence)
            ? item.confidence
            : 0,
        createdAt:
          typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
            ? item.createdAt
            : Date.now(),
        setupName: typeof item.setupName === 'string' ? item.setupName : 'Price Action Setup',
        reasoning: typeof item.reasoning === 'string' ? item.reasoning : '',
        candleRead: typeof item.candleRead === 'string' ? item.candleRead : '',
        precision:
          typeof item.precision === 'number' && Number.isFinite(item.precision)
            ? Math.max(0, Math.min(10, Math.trunc(item.precision)))
            : 5,
      }))
      .slice(0, 60);
  } catch {
    return [];
  }
}

function loadStoredTf(): number {
  try {
    const raw = Number(localStorage.getItem(STORAGE_TF_KEY));
    return [5, 15, 30, 60, 120, 300, 900, 3600].includes(raw) ? raw : 60;
  } catch {
    return 60;
  }
}

function loadStoredLang(): LanguageMode {
  try {
    return localStorage.getItem(STORAGE_LANG_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

function loadStoredMode(): ScanMode {
  try {
    return localStorage.getItem(STORAGE_MODE_KEY) === 'aggressive' ? 'aggressive' : 'sniper';
  } catch {
    return 'sniper';
  }
}

export default function App() {
  const [stage, setStage] = useState<BotStage>('sleeping');
  const [provider, setProvider] = useState<DataProvider>(loadStoredProvider);
  const [nxeConfigured, setNxeConfigured] = useState<boolean | null>(null);
  const [tradingviewCount, setTradingviewCount] = useState<number>(45);
  const [markets, setMarkets] = useState<MarketItem[]>([]);
  const [marketsLoading, setMarketsLoading] = useState(false);
  const [marketsError, setMarketsError] = useState<string | null>(null);
  const [marketsErrorCode, setMarketsErrorCode] = useState<string | null>(null);

  const [selectedMarket, setSelectedMarket] = useState<MarketItem | null>(null);
  const [selectedTf, setSelectedTf] = useState<number>(loadStoredTf);
  const [scanMode, setScanMode] = useState<ScanMode>(loadStoredMode);
  const [language, setLanguage] = useState<LanguageMode>(loadStoredLang);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(loadSoundEnabled);

  const [mobilePickerOpen, setMobilePickerOpen] = useState(true);
  const [signal, setSignal] = useState<SignalResult | null>(null);
  const [liveTimeSec, setLiveTimeSec] = useState<number>(() => Math.floor(Date.now() / 1000));
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanAttempt, setScanAttempt] = useState(0);
  const [scanRetryInSec, setScanRetryInSec] = useState(0);
  const [lastWaitReason, setLastWaitReason] = useState<string | null>(null);
  const [autoTrackingActive, setAutoTrackingActive] = useState(false);
  const [history, setHistory] = useState<SignalResult[]>(loadStoredHistory);
  const [lastResolvedNotice, setLastResolvedNotice] = useState<SignalResult | null>(null);

  const isEvaluatingBatchRef = useRef(false);
  const historyRef = useRef<SignalResult[]>(history);
  const scanSessionRef = useRef(0);
  const scanAbortRef = useRef<AbortController | null>(null);
  const retryTimerRef = useRef<number | null>(null);
  const selectedMarketRef = useRef<MarketItem | null>(selectedMarket);
  const selectedTfRef = useRef<number>(selectedTf);
  const scanModeRef = useRef<ScanMode>(scanMode);
  const languageRef = useRef<LanguageMode>(language);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  const providerRef = useRef<DataProvider>(provider);
  const marketsRequestIdRef = useRef(0);
  const serverClockOffsetMsRef = useRef(0);
  const retryTargetMsRef = useRef<number | null>(null);

  useEffect(() => {
    providerRef.current = provider;
  }, [provider]);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    selectedMarketRef.current = selectedMarket;
  }, [selectedMarket]);

  useEffect(() => {
    selectedTfRef.current = selectedTf;
  }, [selectedTf]);

  useEffect(() => {
    scanModeRef.current = scanMode;
  }, [scanMode]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    saveSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  const cancelAutoScanLoop = useCallback(() => {
    scanSessionRef.current += 1;
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    retryTargetMsRef.current = null;
    if (scanAbortRef.current) {
      scanAbortRef.current.abort();
      scanAbortRef.current = null;
    }
    setScanRetryInSec(0);
  }, []);

  useEffect(() => {
    return () => {
      cancelAutoScanLoop();
    };
  }, [cancelAutoScanLoop]);

  const isBn = language === 'bn';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history.slice(0, 60)));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TF_KEY, String(selectedTf));
    } catch {
      // Ignore storage errors
    }
  }, [selectedTf]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MODE_KEY, scanMode);
    } catch {
      // Ignore storage errors
    }
  }, [scanMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROVIDER_KEY, provider);
    } catch {
      // Ignore storage errors
    }
  }, [provider]);

  useEffect(() => {
    let active = true;
    const statusStartedAt = Date.now();
    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => {
        if (!active || !data?.ok) return;
        if (typeof data.serverTimeMs === 'number' && Number.isFinite(data.serverTimeMs)) {
          const receivedAt = Date.now();
          const halfLatencyMs = Math.min(2500, Math.max(0, (receivedAt - statusStartedAt) / 2));
          serverClockOffsetMsRef.current = data.serverTimeMs + halfLatencyMs - receivedAt;
          setLiveTimeSec(Math.floor((receivedAt + serverClockOffsetMsRef.current) / 1000));
        }
        const nxeReady = Boolean(data.nxeConfigured);
        setNxeConfigured(nxeReady);
        if (typeof data.tradingviewMarketCount === 'number' && data.tradingviewMarketCount > 0) {
          setTradingviewCount(data.tradingviewMarketCount);
        }
        // First visit convenience: if NXE key is not set yet, start with live TradingView FXCM 45 markets
        if (!hasStoredProvider() && !nxeReady) {
          setProvider('tradingview');
          setSelectedTf((prev) => (TRADINGVIEW_TIMEFRAMES.has(prev) ? prev : 60));
        }
      })
      .catch(() => {
        // Ignore transient status fetch failure
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchMarkets = useCallback(async (targetProvider?: DataProvider, options?: { silent?: boolean; refresh?: boolean }) => {
    const activeProvider = targetProvider ?? providerRef.current;
    const silent = Boolean(options?.silent);
    const refresh = Boolean(options?.refresh);
    const reqId = marketsRequestIdRef.current + 1;
    marketsRequestIdRef.current = reqId;
    if (!silent) {
      setMarketsLoading(true);
      setMarketsError(null);
      setMarketsErrorCode(null);
    }
    try {
      const qs = new URLSearchParams({ provider: activeProvider });
      if (refresh) qs.set('refresh', '1');
      const response = await fetch(`/api/markets?${qs.toString()}`);
      const data = await response.json().catch(() => ({ ok: false, error: 'Invalid response from server.' }));
      if (marketsRequestIdRef.current !== reqId) return;
      if (!response.ok || !data.ok) {
        if (!silent) {
          setMarkets([]);
          setMarketsError(
            data.error ||
              (activeProvider === 'tradingview'
                ? 'Could not load live TradingView FXCM markets.'
                : 'Could not load live markets from NXE QX API.'),
          );
          setMarketsErrorCode(data.code || null);
        }
        return;
      }
      const list: MarketItem[] = Array.isArray(data.markets) ? data.markets : [];
      setMarkets(list);
      setSelectedMarket((prev) => {
        if (!prev || prev.provider !== activeProvider) return null;
        const match = list.find((m) => m.symbol === prev.symbol);
        if (!match || match.isOpen === false) return null;
        return match;
      });
    } catch {
      if (marketsRequestIdRef.current !== reqId) return;
      if (!silent) {
        setMarkets([]);
        setMarketsError('Network error while connecting to the server. Please try again.');
        setMarketsErrorCode('NETWORK_ERROR');
      }
    } finally {
      if (!silent && marketsRequestIdRef.current === reqId) {
        setMarketsLoading(false);
      }
    }
  }, []);

  // Quietly refresh live market open/OFF status every 60s while workspace is active
  useEffect(() => {
    if (stage === 'sleeping') return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchMarkets(providerRef.current, { silent: true, refresh: true });
      }
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [stage, fetchMarkets]);

  const runBatchOutcomeCheck = useCallback(async () => {
    if (isEvaluatingBatchRef.current) return;
    const pendingItems = historyRef.current.filter(
      (item) =>
        (item.direction === 'CALL' || item.direction === 'PUT') &&
        (!item.outcome || item.outcome === 'PENDING' || item.outcome === 'MTG_PENDING'),
    );
    if (pendingItems.length === 0) {
      setAutoTrackingActive(false);
      return;
    }

    isEvaluatingBatchRef.current = true;
    setAutoTrackingActive(true);
    try {
      const response = await fetch('/api/signal/evaluate-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: pendingItems.map((item) => ({
            id: item.id,
            provider: item.provider === 'tradingview' ? 'tradingview' : 'nxe',
            symbol: item.symbol,
            tf: item.tf,
            targetCandleTime: item.targetCandleTime,
            direction: item.direction,
            mtgEnabled: true,
          })),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok || !Array.isArray(data.results)) {
        return;
      }

      const resultMap = new Map<
        string,
        {
          id: string;
          status: OutcomeStatus;
          openPrice?: number;
          closePrice?: number;
          livePrice?: number;
          mtgTargetCandleTime?: number;
          mtgOpenPrice?: number;
          mtgClosePrice?: number;
          mtgLivePrice?: number;
          precision?: number;
        }
      >();
      for (const resItem of data.results) {
        if (resItem && typeof resItem.id === 'string') {
          resultMap.set(resItem.id, resItem);
        }
      }

      let newlyResolved: SignalResult | null = null;
      let triggeredMtg = false;

      const nextHistory = historyRef.current.map((item) => {
        const update = resultMap.get(item.id);
        if (!update) return item;
        const wasOpen = !item.outcome || item.outcome === 'PENDING' || item.outcome === 'MTG_PENDING';
        const enteredMtg = item.outcome !== 'MTG_PENDING' && update.status === 'MTG_PENDING';
        const isNowResolved =
          update.status === 'WIN' ||
          update.status === 'MTG_WIN' ||
          update.status === 'LOSS' ||
          update.status === 'DOJI';
        const nextItem: SignalResult = {
          ...item,
          outcome: update.status,
          resolvedOpenPrice: typeof update.openPrice === 'number' ? update.openPrice : item.resolvedOpenPrice,
          resolvedClosePrice: typeof update.closePrice === 'number' ? update.closePrice : item.resolvedClosePrice,
          liveTargetPrice: typeof update.livePrice === 'number' ? update.livePrice : item.liveTargetPrice,
          mtgTargetCandleTime:
            typeof update.mtgTargetCandleTime === 'number' ? update.mtgTargetCandleTime : item.mtgTargetCandleTime,
          mtgOpenPrice: typeof update.mtgOpenPrice === 'number' ? update.mtgOpenPrice : item.mtgOpenPrice,
          mtgClosePrice: typeof update.mtgClosePrice === 'number' ? update.mtgClosePrice : item.mtgClosePrice,
          mtgLivePrice: typeof update.mtgLivePrice === 'number' ? update.mtgLivePrice : item.mtgLivePrice,
          precision: typeof update.precision === 'number' ? update.precision : item.precision,
        };
        if (enteredMtg) {
          triggeredMtg = true;
        }
        if (wasOpen && isNowResolved && !newlyResolved) {
          newlyResolved = nextItem;
        }
        return nextItem;
      });
      historyRef.current = nextHistory;
      setHistory(nextHistory);

      setSignal((prev) => {
        if (!prev) return prev;
        const update = resultMap.get(prev.id);
        if (!update) return prev;
        return {
          ...prev,
          outcome: update.status,
          resolvedOpenPrice: typeof update.openPrice === 'number' ? update.openPrice : prev.resolvedOpenPrice,
          resolvedClosePrice: typeof update.closePrice === 'number' ? update.closePrice : prev.resolvedClosePrice,
          liveTargetPrice: typeof update.livePrice === 'number' ? update.livePrice : prev.liveTargetPrice,
          mtgTargetCandleTime:
            typeof update.mtgTargetCandleTime === 'number' ? update.mtgTargetCandleTime : prev.mtgTargetCandleTime,
          mtgOpenPrice: typeof update.mtgOpenPrice === 'number' ? update.mtgOpenPrice : prev.mtgOpenPrice,
          mtgClosePrice: typeof update.mtgClosePrice === 'number' ? update.mtgClosePrice : prev.mtgClosePrice,
          mtgLivePrice: typeof update.mtgLivePrice === 'number' ? update.mtgLivePrice : prev.mtgLivePrice,
          precision: typeof update.precision === 'number' ? update.precision : prev.precision,
        };
      });

      if (triggeredMtg && !newlyResolved) {
        playBotSound('mtg', soundEnabledRef.current);
      }

      if (newlyResolved) {
        const resolvedOutcome = (newlyResolved as SignalResult).outcome;
        cancelAutoScanLoop();
        setLastWaitReason(null);
        setScanAttempt(0);
        setStage((prev) => (prev === 'scanning' ? 'ready' : prev));
        setLastResolvedNotice(newlyResolved);
        if (resolvedOutcome === 'WIN' || resolvedOutcome === 'MTG_WIN') {
          playBotSound('win', soundEnabledRef.current);
        } else if (resolvedOutcome === 'LOSS') {
          playBotSound('loss', soundEnabledRef.current);
        } else if (resolvedOutcome === 'DOJI') {
          playBotSound('doji', soundEnabledRef.current);
        }
      }
    } catch {
      // Keep polling cleanly on transient errors
    } finally {
      isEvaluatingBatchRef.current = false;
    }
  }, [cancelAutoScanLoop]);

  // Continuous live wall clock synced directly to real UTC server time (re-synced when tab returns to foreground)
  useEffect(() => {
    const syncLiveClock = () => {
      const syncedSec = Math.floor((Date.now() + serverClockOffsetMsRef.current) / 1000);
      setLiveTimeSec((prev) => (prev === syncedSec ? prev : syncedSec));
    };
    const resyncFromServer = () => {
      if (document.visibilityState !== 'visible') return;
      const started = Date.now();
      fetch('/api/status')
        .then((res) => res.json())
        .then((data) => {
          if (!data?.ok || typeof data.serverTimeMs !== 'number' || !Number.isFinite(data.serverTimeMs)) return;
          const received = Date.now();
          const halfLatency = Math.min(2500, Math.max(0, (received - started) / 2));
          serverClockOffsetMsRef.current = data.serverTimeMs + halfLatency - received;
          syncLiveClock();
        })
        .catch(() => {
          // Keep existing clock offset on transient failure
        });
    };
    syncLiveClock();
    const timer = window.setInterval(syncLiveClock, 250);
    document.addEventListener('visibilitychange', resyncFromServer);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', resyncFromServer);
    };
  }, []);

  // Drift-free countdown tick while waiting for next candle inside auto-scan loop
  const hasRetryCountdown = stage === 'scanning' && scanRetryInSec > 0;
  useEffect(() => {
    if (!hasRetryCountdown) return;
    const syncRetryTick = () => {
      const targetMs = retryTargetMsRef.current;
      if (typeof targetMs !== 'number') return;
      const remSec = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
      setScanRetryInSec(remSec);
    };
    syncRetryTick();
    const timer = window.setInterval(syncRetryTick, 250);
    return () => window.clearInterval(timer);
  }, [hasRetryCountdown]);

  // Continuous automatic Win/Loss tracker whenever ANY CALL/PUT signal in history is still PENDING
  const pendingCount = history.filter(
    (item) =>
      (item.direction === 'CALL' || item.direction === 'PUT') &&
      (!item.outcome || item.outcome === 'PENDING' || item.outcome === 'MTG_PENDING'),
  ).length;

  useEffect(() => {
    if (pendingCount === 0) {
      setAutoTrackingActive(false);
      return;
    }
    setAutoTrackingActive(true);
    void runBatchOutcomeCheck();
    const interval = window.setInterval(() => {
      void runBatchOutcomeCheck();
    }, 3000);
    return () => window.clearInterval(interval);
  }, [pendingCount, runBatchOutcomeCheck]);

  const executeScanAttempt = useCallback(async (sessionId: number, attemptNum: number) => {
    const NON_RETRYABLE_ERROR_CODES = new Set([
      'NXE_KEY_MISSING',
      'NXE_AUTH_FAILED',
      'NXE_CONFIG_INVALID',
      'TV_UNSUPPORTED_TIMEFRAME',
      'TV_UNKNOWN_SYMBOL',
      'GEMINI_KEY_MISSING',
      'GEMINI_QUOTA_EXCEEDED',
      'INVALID_ASSET',
      'INVALID_TIMEFRAME',
      'MARKET_CLOSED',
    ]);

    if (scanSessionRef.current !== sessionId) return;
    const activeMarket = selectedMarketRef.current;
    if (!activeMarket) {
      setStage('ready');
      setScanRetryInSec(0);
      return;
    }

    const activeTf = selectedTfRef.current;
    const activeLang = languageRef.current;
    const activeMode = scanModeRef.current;

    setStage('scanning');
    setScanAttempt(attemptNum);
    setScanRetryInSec(0);
    setMobilePickerOpen(false);
    playBotSound(attemptNum === 1 ? 'scanStart' : 'scanRetry', soundEnabledRef.current);

    const controller = new AbortController();
    scanAbortRef.current = controller;
    const requestStartedAt = Date.now();

    const scheduleRetry = (waitSec: number, minSec = 2) => {
      if (scanSessionRef.current !== sessionId) return;
      const clampedSec = Math.max(minSec, Math.ceil(waitSec));
      retryTargetMsRef.current = Date.now() + clampedSec * 1000;
      setScanRetryInSec(clampedSec);
      retryTimerRef.current = window.setTimeout(() => {
        retryTimerRef.current = null;
        retryTargetMsRef.current = null;
        void executeScanAttempt(sessionId, attemptNum + 1);
      }, clampedSec * 1000);
    };

    try {
      const activeProvider = activeMarket.provider ?? providerRef.current;
      const response = await fetch('/api/signal/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          provider: activeProvider,
          asset: activeMarket.symbol,
          tf: activeTf,
          language: activeLang,
          mode: activeMode,
        }),
      });
      if (scanSessionRef.current !== sessionId) return;

      const data = await response.json().catch(() => ({ ok: false, error: 'Invalid response from scanner.' }));

      if (!response.ok || !data.ok || !data.signal) {
        const errorCode = typeof data.code === 'string' ? data.code : '';
        if (response.status === 429 || response.status === 403 || NON_RETRYABLE_ERROR_CODES.has(errorCode)) {
          cancelAutoScanLoop();
          setStage('ready');
          setLastWaitReason(null);
          setScanError(data.error || 'Unable to generate a price-action signal right now.');
          return;
        }
        // Keep scanning automatically on transient server/candle issues
        setScanError(null);
        setLastWaitReason(
          data.error ||
            (activeLang === 'bn'
              ? 'সার্ভার থেকে ডেটা পেতে সামান্য দেরি হচ্ছে — আবার স্ক্যান হচ্ছে...'
              : 'Temporary data hiccup — retrying automatically...'),
        );
        scheduleRetry(4);
        return;
      }

      const responseReceivedAt = Date.now();
      const serverDurationMs = Number(data.signal.scanDurationMs || 0);
      const totalClientMs = Math.max(0, responseReceivedAt - requestStartedAt);
      const halfNetLatencyMs = Math.min(2500, Math.max(0, (totalClientMs - serverDurationMs) / 2));

      // Keep Live Clock strictly locked to real live UTC time (never let a drifted provider clock drag it behind)
      const serverTimeSec = Number(data.signal.serverTime);
      const realServerTimeSec = Number(data.signal.realServerTime);
      const targetTimeSec = Number(data.signal.targetCandleTime);
      if (Number.isFinite(realServerTimeSec) && realServerTimeSec > 0) {
        const estimatedRealNowMs = realServerTimeSec * 1000 + halfNetLatencyMs;
        serverClockOffsetMsRef.current = estimatedRealNowMs - responseReceivedAt;
        setLiveTimeSec(Math.floor(estimatedRealNowMs / 1000));
      } else if (Number.isFinite(serverTimeSec) && serverTimeSec > 0) {
        const estimatedNowServerMs = serverTimeSec * 1000 + halfNetLatencyMs;
        if (Math.abs(estimatedNowServerMs - responseReceivedAt) <= 15_000) {
          serverClockOffsetMsRef.current = estimatedNowServerMs - responseReceivedAt;
          setLiveTimeSec(Math.floor(estimatedNowServerMs / 1000));
        }
      }

      // Evaluate pre-close guard against the provider's own candle clock so drifted feeds never false-trigger
      const exactRemainingExactSec =
        Number.isFinite(targetTimeSec) && targetTimeSec > 0 && Number.isFinite(serverTimeSec) && serverTimeSec > 0
          ? Math.max(0, targetTimeSec - (serverTimeSec + halfNetLatencyMs / 1000))
          : Math.max(0, Number(data.signal.remainingSec || 0) - halfNetLatencyMs / 1000);
      const adjustedRemaining = Math.max(0, Math.floor(exactRemainingExactSec));
      const minClientLeadSec = activeTf <= 5 ? 1 : 2;

      // If server flagged too close to close OR AI returned WAIT, lock onto the fresh next candle cleanly
      if (data.signal.direction === 'WAIT' || data.signal.tooLateForCandle) {
        const skipReason =
          String(data.signal.reasoning || data.signal.setupName || '').trim() ||
          (activeLang === 'bn'
            ? 'এই ক্যান্ডেলে পরিষ্কার প্রাইস-অ্যাকশন সেটআপ নেই — পরবর্তী ক্যান্ডেল অটো স্ক্যান হবে।'
            : 'No clean price-action edge on this candle — automatically checking the next candle.');
        setScanError(null);
        setLastWaitReason(skipReason);
        const waitSec =
          typeof data.signal.waitForNextCandleSec === 'number' && data.signal.waitForNextCandleSec > 0
            ? data.signal.waitForNextCandleSec
            : exactRemainingExactSec > 0
              ? exactRemainingExactSec + 1
              : 2;
        scheduleRetry(waitSec, 2);
        return;
      }

      // Final client-side safeguard: never display a signal whose opening candle already started during network transit
      if (exactRemainingExactSec < minClientLeadSec) {
        setScanError(null);
        setLastWaitReason(
          activeLang === 'bn'
            ? 'নেটওয়ার্ক দেরির কারণে এই ক্যান্ডেল ওপেন হয়ে গেছে — পরবর্তী নতুন ক্যান্ডেলের আগেই সিগন্যাল দেওয়া হবে।'
            : 'Network delay pushed past the pre-close window — rolling to the next fresh candle for an exact opening entry.',
        );
        scheduleRetry(Math.max(1, Math.ceil(exactRemainingExactSec) + 1), 2);
        return;
      }

      const freshSignal: SignalResult = {
        ...data.signal,
        remainingSec: adjustedRemaining,
        mtgEnabled: true,
        outcome: 'PENDING',
      };
      setScanError(null);
      setLastWaitReason(null);
      retryTargetMsRef.current = null;
      setScanRetryInSec(0);
      setSignal(freshSignal);
      setStage('signal');
      setHistory((prev) => [freshSignal, ...prev].slice(0, 60));
      playBotSound(freshSignal.direction === 'PUT' ? 'signalPut' : 'signalCall', soundEnabledRef.current);
    } catch (err) {
      if (scanSessionRef.current !== sessionId) return;
      if (err instanceof DOMException && err.name === 'AbortError') return;
      // Transient network drop: keep scanning until a signal is generated
      setScanError(null);
      setLastWaitReason(
        activeLang === 'bn'
          ? 'নেটওয়ার্ক সংযোগ পুনঃচেষ্টা করা হচ্ছে...'
          : 'Connection hiccup — retrying automatically...',
      );
      scheduleRetry(4);
    } finally {
      if (scanAbortRef.current === controller) {
        scanAbortRef.current = null;
      }
    }
  }, [cancelAutoScanLoop]);

  const handleStopScanning = useCallback(() => {
    cancelAutoScanLoop();
    setLastWaitReason(null);
    setScanAttempt(0);
    setStage(signal ? 'signal' : 'ready');
    playBotSound('stop', soundEnabledRef.current);
  }, [cancelAutoScanLoop, signal]);

  // When pressing Back on the Result Card, return directly to the Market Selector to pick a new market and scan
  const handleDismissSpotlight = () => {
    unlockAudio();
    playBotSound('click', soundEnabledRef.current);
    cancelAutoScanLoop();
    setLastResolvedNotice(null);
    setSignal(null);
    setScanError(null);
    setLastWaitReason(null);
    setScanAttempt(0);
    setStage('ready');
    setMobilePickerOpen(true);
    if (markets.length === 0) {
      void fetchMarkets();
    }
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 40);
  };

  const handleChangeProvider = useCallback(
    (nextProvider: DataProvider) => {
      unlockAudio();
      playBotSound('click', soundEnabledRef.current);
      cancelAutoScanLoop();
      providerRef.current = nextProvider;
      setProvider(nextProvider);
      setSelectedMarket(null);
      setSignal(null);
      setScanError(null);
      setLastWaitReason(null);
      setScanAttempt(0);
      setMarkets([]);
      if (nextProvider === 'tradingview' && !TRADINGVIEW_TIMEFRAMES.has(selectedTfRef.current)) {
        selectedTfRef.current = 60;
        setSelectedTf(60);
      }
      if (stage !== 'sleeping') {
        setStage('ready');
        setMobilePickerOpen(true);
        void fetchMarkets(nextProvider);
      }
    },
    [cancelAutoScanLoop, fetchMarkets, stage],
  );

  const handleStartEngine = () => {
    unlockAudio();
    playBotSound('start', soundEnabledRef.current);
    cancelAutoScanLoop();
    setStage('ready');
    setScanError(null);
    setLastWaitReason(null);
    setMobilePickerOpen(true);
    void fetchMarkets(providerRef.current);
  };

  const handleSelectMarket = (market: MarketItem) => {
    if (market.isOpen === false) return;
    unlockAudio();
    playBotSound('click', soundEnabledRef.current);
    cancelAutoScanLoop();
    setSelectedMarket(market);
    setScanError(null);
    setLastWaitReason(null);
    setScanAttempt(0);
    setSignal(null);
    setStage('ready');
    setMobilePickerOpen(false);
  };

  const handleSelectTf = (tf: number) => {
    if (providerRef.current === 'tradingview' && !TRADINGVIEW_TIMEFRAMES.has(tf)) {
      return;
    }
    unlockAudio();
    playBotSound('click', soundEnabledRef.current);
    cancelAutoScanLoop();
    setSelectedTf(tf);
    setScanError(null);
    setLastWaitReason(null);
    setScanAttempt(0);
    if (stage === 'signal' || stage === 'scanning') {
      setStage('ready');
      setSignal(null);
    }
  };

  const handleChangeScanMode = (mode: ScanMode) => {
    unlockAudio();
    playBotSound('click', soundEnabledRef.current);
    setScanMode(mode);
  };

  const handleScanMarket = useCallback(() => {
    const active = selectedMarketRef.current;
    if (!active || active.isOpen === false) return;
    unlockAudio();
    cancelAutoScanLoop();
    setScanError(null);
    setLastWaitReason(null);
    setSignal(null);
    const nextSessionId = scanSessionRef.current;
    void executeScanAttempt(nextSessionId, 1);
  }, [cancelAutoScanLoop, executeScanAttempt]);

  const handleScanFromSpotlight = () => {
    setLastResolvedNotice(null);
    if (selectedMarketRef.current) {
      handleScanMarket();
    } else {
      setStage('ready');
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    setLastResolvedNotice(null);
    setAutoTrackingActive(false);
  };

  const toggleLanguage = () => {
    unlockAudio();
    playBotSound('click', soundEnabledRef.current);
    setLanguage((prev) => (prev === 'en' ? 'bn' : 'en'));
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        unlockAudio();
        playBotSound('click', true);
      }
      return next;
    });
  };

  if (lastResolvedNotice) {
    return (
      <ResultSpotlight
        result={lastResolvedNotice}
        language={language}
        onScanAgain={handleScanFromSpotlight}
        onDismiss={handleDismissSpotlight}
      />
    );
  }

  return (
    <div className="workspace-backdrop min-h-screen flex flex-col">
      {/* Clean 3-zone top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:gap-8 sm:px-6 lg:px-8">
        <a
          href="#workspace"
          className="font-display text-lg font-extrabold tracking-tight text-[#f4f9fb] whitespace-nowrap shrink-0"
        >
          RN signal bot
        </a>

        <nav className="hidden items-center gap-6 text-sm font-medium text-[#8ba7b3] sm:flex">
          <a href="#workspace" className="hover:text-[#f4f9fb] transition-colors whitespace-nowrap shrink-0">
            {isBn ? 'ওয়ার্কস্পেস' : 'Workspace'}
          </a>
          <a href="#history" className="hover:text-[#f4f9fb] transition-colors whitespace-nowrap shrink-0">
            {isBn ? 'অ্যাকুরেসি' : 'Accuracy'}
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? (isBn ? 'সাউন্ড বন্ধ করুন' : 'Mute sound') : isBn ? 'সাউন্ড চালু করুন' : 'Enable sound'}
            title={soundEnabled ? (isBn ? 'সাউন্ড চালু আছে' : 'Sound On') : isBn ? 'সাউন্ড বন্ধ আছে' : 'Sound Off'}
            className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0 ${
              soundEnabled
                ? 'border-[#b7f226]/30 bg-[#102418]/90 text-[#b7f226] hover:border-[#b7f226]/60'
                : 'border-[#8ac6d6]/16 bg-[#0b1820]/85 text-[#7e9ba7] hover:text-[#f4f9fb]'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            className="min-h-[38px] rounded-xl border border-[#8ac6d6]/16 bg-[#0b1820]/85 px-4 py-1.5 text-xs font-semibold text-[#d7ecf3] hover:border-[#b7f226]/40 hover:text-[#f4f9fb] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isBn ? 'English' : 'বাংলা'}
          </button>
        </div>
      </header>

      <main id="workspace" className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pb-12 pt-2 sm:px-6 lg:px-8">
        {/* Intro Heading + single collapsed Data Feed Switch option */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h1
              className="font-display text-3xl font-extrabold tracking-tight text-[#f4f9fb] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {isBn ? 'সিগন্যাল ওয়ার্কস্পেস' : 'Signal workspace'}
            </h1>
          </div>

          <DataSourceSwitch
            provider={provider}
            language={language}
            nxeConfigured={nxeConfigured}
            tradingviewCount={tradingviewCount}
            onChangeProvider={handleChangeProvider}
          />
        </section>

        {/* Sleeping State: Centered Focus Card matching video frame 00:00 */}
        {stage === 'sleeping' ? (
          <div className="mx-auto w-full max-w-[500px] py-2 sm:py-4">
            <SignalStage
              stage={stage}
              selectedMarket={selectedMarket}
              selectedTf={selectedTf}
              scanMode={scanMode}
              signal={signal}
              liveTimeSec={liveTimeSec}
              scanError={scanError}
              scanAttempt={scanAttempt}
              scanRetryInSec={scanRetryInSec}
              lastWaitReason={lastWaitReason}
              language={language}
              autoTrackingActive={autoTrackingActive}
              onChangeScanMode={handleChangeScanMode}
              onStartEngine={handleStartEngine}
              onScanMarket={handleScanMarket}
              onStopScanning={handleStopScanning}
            />
          </div>
        ) : (
          <>
            {/* Mobile collapsible "Change Market" bar matching video frame 00:11 */}
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => setMobilePickerOpen((prev) => !prev)}
                className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-[#8ac6d6]/14 bg-[#0a171f]/90 px-4 py-3 text-left transition-colors hover:border-[#8ac6d6]/28 cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Menu className="h-4 w-4 shrink-0 text-[#8ab4c4]" />
                  <span className="truncate font-display text-sm font-semibold text-[#f4f9fb]">
                    {selectedMarket
                      ? `${isBn ? 'মার্কেট পরিবর্তন' : 'Change Market'} · ${selectedMarket.name} (${formatTimeframe(selectedTf)})`
                      : isBn
                        ? 'মার্কেট নির্বাচন করুন'
                        : 'Select Market'}
                  </span>
                </div>
                {mobilePickerOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-[#8ab4c4]" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#8ab4c4]" />
                )}
              </button>

              {mobilePickerOpen && (
                <div className="anim-fade-in mt-3">
                  <MarketSelector
                    provider={provider}
                    markets={markets}
                    loading={marketsLoading}
                    error={marketsError}
                    errorCode={marketsErrorCode}
                    selectedMarket={selectedMarket}
                    selectedTf={selectedTf}
                    language={language}
                    onSelectMarket={handleSelectMarket}
                    onSelectTf={handleSelectTf}
                    onChangeProvider={handleChangeProvider}
                    onRetry={() => void fetchMarkets(provider, { refresh: true })}
                  />
                </div>
              )}
            </div>

            {/* Responsive 2-column desktop workspace (hidden on mobile while market picker is open) */}
            <div
              className={`items-stretch gap-6 lg:grid-cols-[380px_1fr] xl:grid-cols-[410px_1fr] ${
                mobilePickerOpen ? 'hidden lg:grid' : 'grid'
              }`}
            >
              <div className="hidden lg:block">
                <MarketSelector
                  provider={provider}
                  markets={markets}
                  loading={marketsLoading}
                  error={marketsError}
                  errorCode={marketsErrorCode}
                  selectedMarket={selectedMarket}
                  selectedTf={selectedTf}
                  language={language}
                  onSelectMarket={handleSelectMarket}
                  onSelectTf={handleSelectTf}
                  onChangeProvider={handleChangeProvider}
                  onRetry={() => void fetchMarkets(provider, { refresh: true })}
                />
              </div>

              <SignalStage
                stage={stage}
                selectedMarket={selectedMarket}
                selectedTf={selectedTf}
                scanMode={scanMode}
                signal={signal}
                liveTimeSec={liveTimeSec}
                scanError={scanError}
                scanAttempt={scanAttempt}
                scanRetryInSec={scanRetryInSec}
                lastWaitReason={lastWaitReason}
                language={language}
                autoTrackingActive={autoTrackingActive}
                onChangeScanMode={handleChangeScanMode}
                onStartEngine={handleStartEngine}
                onScanMarket={handleScanMarket}
                onStopScanning={handleStopScanning}
              />
            </div>

            {/* Win / Loss / Accuracy HUD below the main split (hidden on mobile while market picker is open) */}
            <div className={mobilePickerOpen ? 'hidden lg:block' : 'block'}>
              <AccuracyHud
                history={history}
                language={language}
                onClearHistory={handleClearHistory}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
