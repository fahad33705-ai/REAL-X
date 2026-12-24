import type { SignalDirection } from '../types';

export type MascotMode = 'sleeping' | 'ready' | 'scanning' | 'call' | 'put' | 'wait';

interface RobotMascotProps {
  mode: MascotMode;
  signalDirection?: SignalDirection;
  badgeLabel?: string;
  compact?: boolean;
}

export function RobotMascot({ mode, signalDirection, badgeLabel, compact = false }: RobotMascotProps) {
  const isSleeping = mode === 'sleeping';
  const isScanning = mode === 'scanning';
  const isCall = mode === 'call';
  const isPut = mode === 'put';
  const isWait = mode === 'wait';

  const eyeColor = isPut ? '#ff4f6d' : isWait ? '#fbbf24' : '#c6f836';
  const antennaColor = isSleeping ? '#3a6270' : isPut ? '#ff4f6d' : isWait ? '#fbbf24' : '#b7f226';
  const haloColor = isPut
    ? 'rgba(255, 59, 92, 0.22)'
    : isWait
      ? 'rgba(251, 191, 36, 0.16)'
      : isCall
        ? 'rgba(183, 242, 38, 0.20)'
        : isSleeping
          ? 'rgba(28, 128, 158, 0.16)'
          : 'rgba(42, 180, 216, 0.24)';

  const bodyStroke = isPut ? '#c94c66' : isWait ? '#b48a34' : '#1e7f9d';
  const coreFill = isPut ? '#ff4f6d' : isWait ? '#f59e0b' : isSleeping ? '#124658' : '#24b4dc';
  const rightArmTransform = isCall
    ? 'rotate(-36deg)'
    : isPut
      ? 'rotate(36deg)'
      : isWait
        ? 'rotate(-16deg)'
        : isScanning
          ? 'rotate(-8deg)'
          : 'rotate(0deg)';

  const badgeDirection = badgeLabel ?? signalDirection ?? (isPut ? 'PUT' : isWait ? 'WAIT' : 'CALL');
  const badgeIcon = badgeLabel === 'WIN' ? '★' : badgeLabel === 'LOSS' ? '✕' : isCall ? '↑' : isPut ? '↓' : '⏸';

  return (
    <div className={`relative flex items-center justify-center select-none ${compact ? 'h-48 w-full' : 'h-64 sm:h-72 w-full'}`}>
      {/* Soft atmospheric halo behind mascot */}
      <div
        className="pointer-events-none absolute rounded-full blur-3xl transition-colors duration-500"
        style={{
          width: compact ? '190px' : '250px',
          height: compact ? '190px' : '250px',
          background: `radial-gradient(circle, ${haloColor} 0%, transparent 72%)`,
        }}
      />

      {/* Sleeping Zs */}
      {isSleeping && (
        <div className="pointer-events-none absolute left-1/2 top-4 sm:top-6 ml-5 flex flex-col items-start font-display font-bold text-[#3f91aa]">
          <span className="anim-sleep-z-1 text-xs">Z</span>
          <span className="anim-sleep-z-2 -mt-2 ml-3 text-sm">Z</span>
          <span className="anim-sleep-z-3 -mt-2 ml-6 text-base text-[#56b0c9]">Z</span>
        </div>
      )}

      {/* Scanning dots beside head */}
      {isScanning && (
        <div className="pointer-events-none absolute left-1/2 top-16 sm:top-20 ml-14 sm:ml-16 flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#38bdf8] anim-scan-dot-1" />
          <span className="h-2 w-2 rounded-full bg-[#38bdf8] anim-scan-dot-2" />
          <span className="h-2 w-2 rounded-full bg-[#b7f226] anim-scan-dot-3" />
        </div>
      )}

      {/* Signal Callout Badge beside raised arm */}
      {(isCall || isPut || isWait) && (
        <div
          className={`anim-fade-in absolute left-1/2 z-10 ml-9 sm:ml-12 flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-display text-sm font-bold tracking-wide shadow-lg backdrop-blur-md ${
            isCall
              ? 'top-[40%] border-[#b7f226]/35 bg-[#122215]/90 text-[#c9f851]'
              : isPut
                ? 'top-[48%] border-[#ff3b5c]/40 bg-[#2a1017]/90 text-[#ff617d]'
                : 'top-[42%] border-[#fbbf24]/35 bg-[#241c0d]/90 text-[#fcd34d]'
          }`}
        >
          <span aria-hidden="true">{badgeIcon}</span>
          <span>{badgeDirection}</span>
        </div>
      )}

      {/* Robot SVG */}
      <svg
        viewBox="0 0 240 240"
        className={`relative z-0 h-full max-h-[250px] w-auto ${isSleeping ? '' : 'anim-float'}`}
        role="img"
        aria-label={`Kairo AI robot status: ${mode}`}
      >
        <defs>
          <linearGradient id="nxeHeadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0e3a4a" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#071f29" stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id="nxeTorsoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0b313f" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#061922" stopOpacity="0.96" />
          </linearGradient>
          <clipPath id="nxeChestClip">
            <rect x="96" y="132" width="48" height="28" rx="7" />
          </clipPath>
          <filter id="nxeSoftGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ground reflection shadow */}
        <ellipse
          cx="120"
          cy="222"
          rx="42"
          ry="7"
          fill={isPut ? 'rgba(255,59,92,0.16)' : 'rgba(24,148,184,0.18)'}
        />

        {/* Antenna */}
        <line x1="120" y1="36" x2="120" y2="54" stroke={bodyStroke} strokeWidth="4" strokeLinecap="round" />
        <circle
          cx="120"
          cy="30"
          r="6.5"
          fill={antennaColor}
          filter={isSleeping ? undefined : 'url(#nxeSoftGlow)'}
          className={isSleeping ? '' : 'anim-antenna'}
        />

        {/* Left Ear */}
        <rect x="57" y="76" width="11" height="24" rx="5.5" fill="#092935" stroke={bodyStroke} strokeWidth="2.5" />
        {/* Right Ear */}
        <rect x="172" y="76" width="11" height="24" rx="5.5" fill="#092935" stroke={bodyStroke} strokeWidth="2.5" />

        {/* Head Outer */}
        <rect
          x="70"
          y="54"
          width="100"
          height="62"
          rx="20"
          fill="url(#nxeHeadGrad)"
          stroke={bodyStroke}
          strokeWidth="3"
        />

        {/* Head Visor Inner */}
        <rect
          x="83"
          y="67"
          width="74"
          height="36"
          rx="12"
          fill="#05131a"
          stroke="rgba(56,189,248,0.22)"
          strokeWidth="1.5"
        />

        {/* Eyes */}
        <g className={isScanning ? 'anim-eye-scan' : ''}>
          {isSleeping ? (
            <>
              <rect x="97" y="84" width="16" height="4" rx="2" fill="#4f8368" />
              <rect x="127" y="84" width="16" height="4" rx="2" fill="#4f8368" />
            </>
          ) : (
            <g className="anim-eye-blink">
              <circle cx="105" cy="85" r={isCall ? 6 : 5.5} fill={eyeColor} filter="url(#nxeSoftGlow)" />
              <circle cx="135" cy="85" r={isCall ? 6 : 5.5} fill={eyeColor} filter="url(#nxeSoftGlow)" />
            </g>
          )}
        </g>

        {/* Neck */}
        <rect x="108" y="116" width="24" height="10" rx="4" fill="#092732" stroke={bodyStroke} strokeWidth="2" />

        {/* Left Arm */}
        <rect
          x="58"
          y="128"
          width="17"
          height="46"
          rx="8.5"
          fill="url(#nxeTorsoGrad)"
          stroke={bodyStroke}
          strokeWidth="2.5"
        />

        {/* Right Arm (animated for CALL/PUT pointing) */}
        <g
          style={{
            transformOrigin: '165px 136px',
            transform: rightArmTransform,
            transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <rect
            x="165"
            y="128"
            width="17"
            height="46"
            rx="8.5"
            fill="url(#nxeTorsoGrad)"
            stroke={bodyStroke}
            strokeWidth="2.5"
          />
          <circle
            cx="173.5"
            cy="170"
            r="4"
            fill={isCall ? '#b7f226' : isPut ? '#ff3b5c' : '#2489a6'}
            opacity={isCall || isPut ? 0.95 : 0.45}
          />
        </g>

        {/* Torso */}
        <rect
          x="80"
          y="123"
          width="80"
          height="62"
          rx="18"
          fill="url(#nxeTorsoGrad)"
          stroke={bodyStroke}
          strokeWidth="3"
        />

        {/* Chest Core Screen */}
        <rect x="96" y="132" width="48" height="28" rx="7" fill="#041219" stroke="rgba(56,189,248,0.22)" strokeWidth="1.5" />

        {/* Chest Core Content */}
        <g clipPath="url(#nxeChestClip)">
          <rect
            x="104"
            y="138"
            width="32"
            height="16"
            rx="4"
            fill={coreFill}
            opacity={isSleeping ? 0.3 : 0.85}
            filter={isSleeping ? undefined : 'url(#nxeSoftGlow)'}
          />
          {isScanning && (
            <rect x="96" y="132" width="48" height="6" fill="#d9f99d" opacity="0.6" className="anim-visor-sweep" />
          )}
        </g>

        {/* Waist detail dots */}
        <circle cx="106" cy="172" r="2.5" fill={isSleeping ? '#1b4757' : '#2b8eaa'} />
        <circle cx="120" cy="172" r="2.5" fill={isSleeping ? '#1b4757' : isPut ? '#ff4f6d' : '#b7f226'} />
        <circle cx="134" cy="172" r="2.5" fill={isSleeping ? '#1b4757' : '#2b8eaa'} />

        {/* Legs */}
        <rect x="93" y="186" width="20" height="30" rx="8" fill="url(#nxeTorsoGrad)" stroke={bodyStroke} strokeWidth="2.5" />
        <rect x="127" y="186" width="20" height="30" rx="8" fill="url(#nxeTorsoGrad)" stroke={bodyStroke} strokeWidth="2.5" />
      </svg>
    </div>
  );
}
