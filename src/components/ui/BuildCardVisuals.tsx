export function SentinelPipelineVisual() {
  return (
    <div
      aria-hidden="true"
      className="mt-5 rounded-[2px] border border-hairline bg-void px-3.5 py-3"
    >
      <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
        <span>THREAT TRIAGE PIPELINE</span>
        <span>URL · NLP · MEDIA</span>
      </div>
      <svg viewBox="0 0 420 72" className="block h-auto w-full">
        {/* Input vectors */}
        <rect
          x="4"
          y="6"
          width="96"
          height="17"
          rx="2"
          fill="#0D0D12"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        <text
          x="52"
          y="17.5"
          textAnchor="middle"
          fill="#9494A3"
          fontFamily="var(--font-mono)"
          fontSize="7.5"
          letterSpacing="0.06em"
        >
          URL ENTROPY
        </text>

        <rect
          x="4"
          y="27.5"
          width="96"
          height="17"
          rx="2"
          fill="#0D0D12"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        <text
          x="52"
          y="39"
          textAnchor="middle"
          fill="#9494A3"
          fontFamily="var(--font-mono)"
          fontSize="7.5"
          letterSpacing="0.06em"
        >
          SCAM NLP
        </text>

        <rect
          x="4"
          y="49"
          width="96"
          height="17"
          rx="2"
          fill="#0D0D12"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        <text
          x="52"
          y="60.5"
          textAnchor="middle"
          fill="#9494A3"
          fontFamily="var(--font-mono)"
          fontSize="7.5"
          letterSpacing="0.06em"
        >
          DEEPFAKE SCAN
        </text>

        {/* Merge lines */}
        <path
          d="M100 14.5 L130 14.5 M100 36 L154 36 M100 57.5 L130 57.5 M130 14.5 L130 57.5"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />

        {/* Python ML Core (Single surgical Acid Lime node) */}
        <rect
          x="154"
          y="14"
          width="124"
          height="44"
          rx="2"
          fill="#15151D"
          stroke="#C8FF00"
          strokeWidth="1.2"
        />
        <circle cx="164" cy="24" r="2" fill="#C8FF00" />
        <text
          x="216"
          y="33"
          textAnchor="middle"
          fill="#F4F4F5"
          fontFamily="var(--font-mono)"
          fontSize="8.5"
          letterSpacing="0.06em"
        >
          PYTHON ML
        </text>
        <text
          x="216"
          y="46"
          textAnchor="middle"
          fill="#C8FF00"
          fontFamily="var(--font-mono)"
          fontSize="7"
          letterSpacing="0.05em"
        >
          FLASK SCORING
        </text>

        {/* Output line */}
        <line
          x1="278"
          y1="36"
          x2="310"
          y2="36"
          stroke="rgba(200,255,0,0.45)"
          strokeWidth="1"
        />

        {/* Verdict */}
        <rect
          x="310"
          y="18"
          width="106"
          height="36"
          rx="2"
          fill="#0D0D12"
          stroke="rgba(255,255,255,0.24)"
          strokeWidth="1"
        />
        <text
          x="363"
          y="34"
          textAnchor="middle"
          fill="#F4F4F5"
          fontFamily="var(--font-mono)"
          fontSize="8"
          letterSpacing="0.06em"
        >
          RISK VERDICT
        </text>
        <text
          x="363"
          y="46"
          textAnchor="middle"
          fill="#9494A3"
          fontFamily="var(--font-mono)"
          fontSize="7"
          letterSpacing="0.05em"
        >
          EXPLAINABLE JSON
        </text>
      </svg>
    </div>
  );
}

export function AudioPipelineVisual() {
  const stemMeters = [
    { label: 'VOCALS', width: '78%', peak: '-4.2 dB', accent: true },
    { label: 'DRUMS', width: '64%', peak: '-6.8 dB', accent: false },
    { label: 'BASS / INST', width: '72%', peak: '-5.1 dB', accent: false },
  ] as const;

  return (
    <div
      aria-hidden="true"
      className="flex aspect-[16/10] w-full flex-col overflow-hidden rounded-[8px] border border-white/[0.10] bg-[#08080D]"
    >
      {/* Top Window Bar */}
      <div className="flex h-7 shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.02] px-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/[0.18]" />
            <span className="h-2 w-2 rounded-full bg-white/[0.14]" />
            <span className="h-2 w-2 rounded-full bg-white/[0.10]" />
          </div>
          <span className="truncate font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted">
            UAS-DESKTOP // LOCAL DSP PIPELINE
          </span>
        </div>
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-text-secondary tabular-nums">
          TAURI IPC · 0 CLOUD
        </span>
      </div>

      {/* Main Pipeline Canvas */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <svg viewBox="0 0 420 96" className="my-auto block h-auto w-full">
          {/* Input waveform */}
          <rect
            x="4"
            y="22"
            width="92"
            height="52"
            rx="3"
            fill="#0D0D12"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
          <text
            x="50"
            y="34"
            textAnchor="middle"
            fill="#9494A3"
            fontFamily="var(--font-mono)"
            fontSize="6.5"
            letterSpacing="0.06em"
          >
            INPUT WAVEFORM
          </text>
          <path
            d="M16 53 L22 44 L28 60 L34 40 L40 64 L46 43 L52 59 L58 47 L64 57 L70 49 L76 56 L84 53"
            fill="none"
            stroke="rgba(244,244,245,0.62)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />

          {/* Flow to Rust Worker */}
          <line
            x1="96"
            y1="48"
            x2="138"
            y2="48"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
          />

          {/* Rust Worker (Single surgical Acid Lime node) */}
          <rect
            x="138"
            y="20"
            width="116"
            height="56"
            rx="3"
            fill="#14141C"
            stroke="#C8FF00"
            strokeWidth="1.2"
          />
          <circle cx="149" cy="31" r="2.2" fill="#C8FF00" />
          <text
            x="196"
            y="45"
            textAnchor="middle"
            fill="#F4F4F5"
            fontFamily="var(--font-mono)"
            fontSize="8.8"
            letterSpacing="0.06em"
          >
            RUST WORKER
          </text>
          <text
            x="196"
            y="59"
            textAnchor="middle"
            fill="#C8FF00"
            fontFamily="var(--font-mono)"
            fontSize="7.2"
            letterSpacing="0.05em"
          >
            CHUNKED FFT
          </text>

          {/* Split branches to 3 stems */}
          <path
            d="M254 48 L279 48 M279 18 L279 78 M279 18 L302 18 M279 48 L302 48 M279 78 L302 78"
            fill="none"
            stroke="rgba(255,255,255,0.24)"
            strokeWidth="1"
          />

          {/* Stem 1 */}
          <rect
            x="302"
            y="7"
            width="114"
            height="22"
            rx="3"
            fill="#0D0D12"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
          />
          <text
            x="359"
            y="21"
            textAnchor="middle"
            fill="#E4E4E7"
            fontFamily="var(--font-mono)"
            fontSize="7.8"
            letterSpacing="0.06em"
          >
            VOCALS.WAV
          </text>

          {/* Stem 2 */}
          <rect
            x="302"
            y="37"
            width="114"
            height="22"
            rx="3"
            fill="#0D0D12"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
          />
          <text
            x="359"
            y="51"
            textAnchor="middle"
            fill="#A1A1AA"
            fontFamily="var(--font-mono)"
            fontSize="7.8"
            letterSpacing="0.06em"
          >
            DRUMS.WAV
          </text>

          {/* Stem 3 */}
          <rect
            x="302"
            y="67"
            width="114"
            height="22"
            rx="3"
            fill="#0D0D12"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
          />
          <text
            x="359"
            y="81"
            textAnchor="middle"
            fill="#A1A1AA"
            fontFamily="var(--font-mono)"
            fontSize="7.8"
            letterSpacing="0.06em"
          >
            BASS / INST.WAV
          </text>
        </svg>

        {/* Compact 3-track stem meter strip */}
        <div className="mt-3 space-y-2 border-t border-white/[0.07] pt-3">
          {stemMeters.map((meter) => (
            <div
              key={meter.label}
              className="grid grid-cols-[78px_1fr_48px] items-center gap-2.5 font-mono text-[10px] tracking-[0.05em]"
            >
              <span className="truncate text-text-secondary">{meter.label}</span>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className={`h-full rounded-full ${
                    meter.accent ? 'bg-accent' : 'bg-white/[0.34]'
                  }`}
                  style={{ width: meter.width }}
                />
              </div>
              <span className="text-right text-text-muted tabular-nums">{meter.peak}</span>
            </div>
          ))}

          <div className="flex items-center justify-between pt-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
            <span>44.1 kHz · 32-BIT FLOAT</span>
            <span>OFFLINE ENGINE</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShaderGridVisual() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col justify-between rounded-[2px] border border-hairline bg-void p-4"
    >
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
        <span>GLSL FRAGMENT GRID</span>
        <span className="text-text-secondary tabular-nums">INT-SNAPPED</span>
      </div>

      <svg viewBox="0 0 360 116" className="my-3 block h-auto w-full">
        {/* Left: Integer-snapped cell matrix */}
        <g transform="translate(8, 12)">
          {Array.from({ length: 5 }).map((_, row) =>
            Array.from({ length: 8 }).map((__, col) => {
              const isFocus = row === 2 && col === 4;
              const isGlyph = (row + col) % 2 === 0;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={col * 16}
                  y={row * 18}
                  width="13"
                  height="15"
                  rx="1"
                  fill={isFocus ? 'rgba(200,255,0,0.16)' : '#0D0D12'}
                  stroke={
                    isFocus
                      ? '#C8FF00'
                      : isGlyph
                        ? 'rgba(255,255,255,0.18)'
                        : 'rgba(255,255,255,0.08)'
                  }
                  strokeWidth="0.9"
                />
              );
            }),
          )}
        </g>

        {/* Arrow */}
        <line
          x1="146"
          y1="58"
          x2="178"
          y2="58"
          stroke="rgba(200,255,0,0.5)"
          strokeWidth="1.2"
        />

        {/* Right: Shader Stages */}
        <g transform="translate(184, 14)">
          <rect
            x="0"
            y="0"
            width="168"
            height="24"
            rx="2"
            fill="#0D0D12"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
          <text
            x="10"
            y="15"
            fill="#9494A3"
            fontFamily="var(--font-mono)"
            fontSize="8"
            letterSpacing="0.06em"
          >
            01 · FLOOR(FRAG / CELL)
          </text>

          <rect
            x="0"
            y="32"
            width="168"
            height="24"
            rx="2"
            fill="#15151D"
            stroke="#C8FF00"
            strokeWidth="1"
          />
          <text
            x="10"
            y="47"
            fill="#F4F4F5"
            fontFamily="var(--font-mono)"
            fontSize="8"
            letterSpacing="0.06em"
          >
            02 · MIPMAPPED ATLAS
          </text>

          <rect
            x="0"
            y="64"
            width="168"
            height="24"
            rx="2"
            fill="#0D0D12"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
          <text
            x="10"
            y="79"
            fill="#9494A3"
            fontFamily="var(--font-mono)"
            fontSize="8"
            letterSpacing="0.06em"
          >
            03 · MEDIAPIPE + 2D FALLBACK
          </text>
        </g>
      </svg>

      <div className="flex items-center justify-between border-t border-hairline pt-2.5 font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted">
        <span>WebGL2 · GLSL</span>
        <span>2D Canvas Fallback</span>
      </div>
    </div>
  );
}
