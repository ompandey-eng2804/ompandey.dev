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
  return (
    <div
      aria-hidden="true"
      className="mt-5 rounded-[2px] border border-hairline bg-void px-3.5 py-3"
    >
      <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
        <span>LOCAL DSP PIPELINE</span>
        <span className="tabular-nums">TAURI IPC · 0 CLOUD</span>
      </div>
      <svg viewBox="0 0 420 72" className="block h-auto w-full">
        {/* Input waveform */}
        <rect
          x="4"
          y="18"
          width="86"
          height="36"
          rx="2"
          fill="#0D0D12"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1"
        />
        <path
          d="M16 36 L22 28 L28 44 L34 24 L40 48 L46 27 L52 43 L58 31 L64 41 L70 36"
          fill="none"
          stroke="rgba(244,244,245,0.55)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Flow to Rust Worker */}
        <line
          x1="90"
          y1="36"
          x2="138"
          y2="36"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />

        {/* Rust Worker (Single surgical Acid Lime node) */}
        <rect
          x="138"
          y="14"
          width="112"
          height="44"
          rx="2"
          fill="#15151D"
          stroke="#C8FF00"
          strokeWidth="1.2"
        />
        <circle cx="148" cy="24" r="2" fill="#C8FF00" />
        <text
          x="194"
          y="33"
          textAnchor="middle"
          fill="#F4F4F5"
          fontFamily="var(--font-mono)"
          fontSize="8.5"
          letterSpacing="0.06em"
        >
          RUST WORKER
        </text>
        <text
          x="194"
          y="46"
          textAnchor="middle"
          fill="#C8FF00"
          fontFamily="var(--font-mono)"
          fontSize="7"
          letterSpacing="0.05em"
        >
          CHUNKED FFT
        </text>

        {/* Split branches to 3 stems */}
        <path
          d="M250 36 L278 36 M278 14 L278 58 M278 14 L304 14 M278 36 L304 36 M278 58 L304 58"
          fill="none"
          stroke="rgba(255,255,255,0.24)"
          strokeWidth="1"
        />

        {/* Stem 1 */}
        <rect
          x="304"
          y="5"
          width="112"
          height="18"
          rx="2"
          fill="#0D0D12"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        <text
          x="360"
          y="17"
          textAnchor="middle"
          fill="#9494A3"
          fontFamily="var(--font-mono)"
          fontSize="7.5"
          letterSpacing="0.06em"
        >
          VOCALS.WAV
        </text>

        {/* Stem 2 */}
        <rect
          x="304"
          y="27"
          width="112"
          height="18"
          rx="2"
          fill="#0D0D12"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        <text
          x="360"
          y="39"
          textAnchor="middle"
          fill="#9494A3"
          fontFamily="var(--font-mono)"
          fontSize="7.5"
          letterSpacing="0.06em"
        >
          DRUMS.WAV
        </text>

        {/* Stem 3 */}
        <rect
          x="304"
          y="49"
          width="112"
          height="18"
          rx="2"
          fill="#0D0D12"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        <text
          x="360"
          y="61"
          textAnchor="middle"
          fill="#9494A3"
          fontFamily="var(--font-mono)"
          fontSize="7.5"
          letterSpacing="0.06em"
        >
          BASS / INST.WAV
        </text>
      </svg>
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

      <div className="flex items-center justify-between border-t border-hairline pt-2.5 font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
        <span>DPR CAP: 2.0</span>
        <span>OFFSCREEN PAUSE: IO</span>
      </div>
    </div>
  );
}
