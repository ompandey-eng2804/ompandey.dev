import { useReducedMotion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useId } from 'react';
import type { ArchitectureEdge, ArchitectureNode } from '@/data/types';

interface ArchitectureDiagramProps {
  title: string;
  nodes: readonly ArchitectureNode[];
  edges: readonly ArchitectureEdge[];
}

const NODE_WIDTH = 150;
const NODE_HEIGHT = 60;
const HALF_W = NODE_WIDTH / 2;
const HALF_H = NODE_HEIGHT / 2;

function clipRayToBox(
  cx: number,
  cy: number,
  tx: number,
  ty: number,
  pad = 3,
): { x: number; y: number } {
  const dx = tx - cx;
  const dy = ty - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };

  const halfW = HALF_W + pad;
  const halfH = HALF_H + pad;
  const scaleX = dx !== 0 ? halfW / Math.abs(dx) : Number.POSITIVE_INFINITY;
  const scaleY = dy !== 0 ? halfH / Math.abs(dy) : Number.POSITIVE_INFINITY;
  const t = Math.min(scaleX, scaleY);

  return {
    x: cx + dx * t,
    y: cy + dy * t,
  };
}

export function ArchitectureDiagram({
  title,
  nodes,
  edges,
}: ArchitectureDiagramProps) {
  const markerId = useId();
  const accentMarkerId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const nodeMap = new Map<string, ArchitectureNode>();
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  // Strictly one primary surgical Acid Lime (#C8FF00) processing node
  const primaryAccentNodeId = nodes.find((n) => n.accent)?.id ?? null;

  return (
    <div className="relative overflow-hidden rounded-[4px] border border-hairline bg-void">
      <div className="flex items-center justify-between border-b border-hairline bg-surface/60 px-4 py-2.5">
        <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-text-secondary">
          SYSTEM SCHEMATIC
        </span>
        <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-muted tabular-nums">
          {nodes.length} NODES · {edges.length} PATHS
        </span>
      </div>

      <div className="relative p-3 sm:p-5">

        {/* Mobile (< 640px): Readable stacked vertical pipeline */}
        <div className="space-y-2 sm:hidden" role="img" aria-label={`${title} system architecture steps`}>
          {nodes.map((node, idx) => {
            const isPrimaryAccent = node.id === primaryAccentNodeId;
            const nextNode = nodes[idx + 1];
            const hasDirectOrSameTrackNext = nextNode
              ? edges.some(
                  (e) =>
                    (e.from === node.id && e.to === nextNode.id) ||
                    (e.from === nextNode.id && e.to === node.id),
                ) ||
                edges.some((e) => e.from === node.id) &&
                  edges.some((e) => e.to === nextNode.id) &&
                  node.y === nextNode.y
              : false;
            const isTrackBoundary = nextNode
              ? !edges.some((e) => e.from === node.id || e.to === nextNode.id) ||
                (edges.every((e) => !(e.from === node.id && e.to === nextNode.id)) &&
                  !edges.some(
                    (e) =>
                      (e.from === node.id || e.to === node.id) &&
                      (e.from === nextNode.id || e.to === nextNode.id),
                  ) &&
                  Math.abs(node.y - nextNode.y) > 90)
              : false;

            return (
              <div key={`mob-${node.id}`}>
                <div
                  className={`rounded-[3px] border px-3.5 py-2.5 ${
                    isPrimaryAccent
                      ? 'border-accent bg-elevated'
                      : 'border-hairline bg-surface'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.04em] text-text-primary">
                      {node.label}
                    </span>
                    <span className="font-mono text-[10px] text-text-muted tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  {node.sublabel ? (
                    <div
                      className={`mt-0.5 font-mono text-[10px] tracking-[0.04em] ${
                        isPrimaryAccent ? 'text-accent' : 'text-text-secondary'
                      }`}
                    >
                      {node.sublabel}
                    </div>
                  ) : null}
                </div>
                {nextNode ? (
                  isTrackBoundary || !hasDirectOrSameTrackNext && Math.abs(node.y - nextNode.y) > 100 ? (
                    <div
                      className="my-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.08em] text-text-muted"
                      aria-hidden="true"
                    >
                      <span className="h-px flex-1 bg-hairline" />
                      <span>PARALLEL TRACK</span>
                      <span className="h-px flex-1 bg-hairline" />
                    </div>
                  ) : (
                    <div className="flex justify-center py-1" aria-hidden="true">
                      <ArrowDown className="h-3.5 w-3.5 text-text-muted" strokeWidth={1.5} />
                    </div>
                  )
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Desktop/Tablet (>= 640px): Full Horizontal Animated SVG Schematic */}
        <svg
          viewBox="-24 -6 720 288"
          role="img"
          aria-label={`${title} system architecture diagram`}
          className="hidden h-auto w-full sm:block"
        >
          <defs>
            <pattern
              id={`${markerId}-grid`}
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="rgba(255,255,255,0.035)"
                strokeWidth="1"
              />
            </pattern>

            <marker
              id={markerId}
              viewBox="0 0 8 8"
              refX="6.5"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="rgba(244,244,245,0.5)" />
            </marker>

            <marker
              id={accentMarkerId}
              viewBox="0 0 8 8"
              refX="6.5"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#C8FF00" />
            </marker>
          </defs>

          {/* Subtle blueprint background grid */}
          <rect
            x="-24"
            y="-6"
            width="720"
            height="288"
            fill={`url(#${markerId}-grid)`}
          />

          {/* Directed Edges + Live Data-Flow Signal Pulses */}
          {edges.map((edge, edgeIdx) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);
            if (!fromNode || !toNode) return null;

            const start = clipRayToBox(fromNode.x, fromNode.y, toNode.x, toNode.y, 1);
            const end = clipRayToBox(toNode.x, toNode.y, fromNode.x, fromNode.y, 5);
            const touchesPrimary =
              fromNode.id === primaryAccentNodeId || toNode.id === primaryAccentNodeId;

            const midX = (start.x + end.x) / 2;
            const midY = (start.y + end.y) / 2;

            return (
              <g key={`${edge.from}-${edge.to}`}>
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke={
                    touchesPrimary && !edge.dashed
                      ? 'rgba(200, 255, 0, 0.35)'
                      : 'rgba(255, 255, 255, 0.22)'
                  }
                  strokeWidth="1.2"
                  strokeDasharray={edge.dashed ? '4 4' : undefined}
                  markerEnd={`url(#${touchesPrimary && !edge.dashed ? accentMarkerId : markerId})`}
                />

                {!prefersReducedMotion ? (
                  <line
                    x1={start.x}
                    y1={start.y}
                    x2={end.x}
                    y2={end.y}
                    stroke="#C8FF00"
                    strokeOpacity="0.88"
                    strokeWidth="2"
                    strokeLinecap="round"
                    style={{ animationDelay: `${(edgeIdx % 4) * 0.45}s` }}
                    className="arch-flow-line"
                  />
                ) : null}

                {edge.label ? (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x={-(edge.label.length * 3.1 + 6)}
                      y="-9"
                      width={edge.label.length * 6.2 + 12}
                      height="18"
                      rx="2"
                      fill="#050507"
                      stroke="rgba(255,255,255,0.20)"
                      strokeWidth="0.9"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fill="#E4E4E7"
                      fontFamily="var(--font-mono)"
                      fontSize="8.2"
                      letterSpacing="0.06em"
                    >
                      {edge.label}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const isPrimaryAccent = node.id === primaryAccentNodeId;
            const isSecondaryHighlight = Boolean(node.accent) && !isPrimaryAccent;
            const boxX = node.x - HALF_W;
            const boxY = node.y - HALF_H;

            return (
              <g key={node.id}>
                <rect
                  x={boxX}
                  y={boxY}
                  width={NODE_WIDTH}
                  height={NODE_HEIGHT}
                  rx="3"
                  fill={isPrimaryAccent ? '#15151D' : '#0D0D12'}
                  stroke={
                    isPrimaryAccent
                      ? '#C8FF00'
                      : isSecondaryHighlight
                        ? 'rgba(244, 244, 245, 0.36)'
                        : 'rgba(255, 255, 255, 0.16)'
                  }
                  strokeWidth={isPrimaryAccent ? '1.35' : '1'}
                />

                {/* Top inner hairline highlight */}
                <line
                  x1={boxX + 4}
                  y1={boxY + 1}
                  x2={boxX + NODE_WIDTH - 4}
                  y2={boxY + 1}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />

                {/* Primary node status pip */}
                {isPrimaryAccent ? (
                  <circle cx={boxX + 9} cy={boxY + 9} r="2.2" fill="#C8FF00" />
                ) : null}

                <text
                  x={node.x}
                  y={node.sublabel ? node.y - 4.5 : node.y + 3.5}
                  textAnchor="middle"
                  fill="#F4F4F5"
                  fontFamily="var(--font-mono)"
                  fontSize="10.4"
                  fontWeight="600"
                  letterSpacing="0.03em"
                >
                  {node.label}
                </text>

                {node.sublabel ? (
                  <text
                    x={node.x}
                    y={node.y + 14}
                    textAnchor="middle"
                    fill={isPrimaryAccent ? '#C8FF00' : '#9494A3'}
                    fillOpacity={isPrimaryAccent ? '0.92' : '0.95'}
                    fontFamily="var(--font-mono)"
                    fontSize="8.4"
                    letterSpacing="0.04em"
                  >
                    {node.sublabel}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
