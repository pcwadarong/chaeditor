import type { MermaidConfig } from 'mermaid';

/**
 * Makes Mermaid diagrams look like data blocks: soft fills without outlines, a bold first line, and
 * thin gray lines. Colors are CSS variables from the surrounding frame, so they follow the host
 * theme and dark mode without rendering again.
 *
 * Passed to Mermaid instead of Panda, because Mermaid measures labels with these styles to size
 * each shape.
 *
 * Only diagrams in `STYLED_DIAGRAMS` are covered. The rest keep Mermaid's light theme.
 */
const tint = 'color-mix(in srgb, var(--data-block-primary) 18%, var(--colors-surface))';

const themeCSS = `
  .node .label-container, .node .basic, .actor {
    fill: var(--data-block-chip);
    stroke: none;
  }
  .node rect.label-container, rect.actor, rect.note { rx: 8px; ry: 8px; }
  .node polygon.label-container {
    stroke: var(--data-block-chip);
    stroke-width: 4px;
    stroke-linejoin: round;
  }
  .node polygon[data-decision] { fill: ${tint}; stroke: ${tint}; }
  .node path[stroke="none"] { fill: var(--data-block-chip); }
  .node path[fill="none"] { stroke: var(--colors-border-strong); }
  .node .outer-path path[fill="none"] { stroke: none; }
  .node .row-rect-odd path[stroke="none"] { fill: var(--colors-surface); }
  .node circle.state-start { fill: var(--colors-muted); stroke: none; }
  .node foreignObject:has([data-description]) > div {
    display: flex !important;
    flex-direction: column;
    justify-content: center;
    height: 100%;
  }
  .node .label, .nodeLabel {
    color: var(--colors-text);
    fill: var(--colors-text);
    font-weight: 600;
    line-height: 1.5;
  }
  .node [data-description] {
    color: var(--colors-text-subtle);
    font-size: 0.8125rem;
    font-weight: 400;
  }
  .node:has(> [style*="fill"], .label-container [style*="fill"]) :is(.label, .nodeLabel, [data-description]) { color: #18181b; }
  .flowchart-link, .edgePath .path {
    stroke: var(--colors-border-strong);
    stroke-width: 1.5px;
  }
  .transition, .relation, .relationshipLine { stroke: var(--colors-border-strong); }
  marker[id*="barbEnd"] path { fill: var(--colors-muted); stroke: var(--colors-muted); }
  marker circle[fill="white"] { fill: var(--colors-surface); }
  .marker, .arrowMarkerPath, .arrowheadPath, #arrowhead path {
    fill: var(--colors-muted);
    stroke: var(--colors-muted);
  }
  .edgeLabel, .edgeLabel p, .labelBkg {
    background-color: var(--colors-surface);
    color: var(--colors-text-subtle);
    font-size: 0.8125rem;
  }
  .cluster rect {
    fill: transparent;
    stroke: var(--colors-border);
    rx: 12px;
    ry: 12px;
  }
  .cluster:has(> [style*="fill"]) .nodeLabel { color: #18181b; }
  .cluster-label .nodeLabel { color: var(--colors-text-subtle); font-size: 0.8125rem; }
  text.actor > tspan { fill: var(--colors-text); font-weight: 600; }
  .actor-line { stroke: var(--colors-border); }
  .messageLine0, .messageLine1 { stroke: var(--colors-muted); stroke-width: 1.5px; }
  .messageText { fill: var(--colors-text); }
  .note { fill: ${tint}; stroke: none; }
  .noteText, .noteText > tspan { fill: var(--colors-text); }
  .labelBox { fill: var(--data-block-chip); stroke: var(--colors-border); }
  .labelText, .labelText > tspan, .loopText, .loopText > tspan { fill: var(--colors-text-subtle); }
  .loopLine { stroke: var(--colors-border-strong); }
  .activation0, .activation1, .activation2 {
    fill: ${tint};
    stroke: var(--colors-border-strong);
  }
  .sequenceNumber { fill: var(--colors-surface); }
`;

export const mermaidConfig: MermaidConfig = {
  flowchart: {
    curve: 'rounded',
    nodeSpacing: 32,
    padding: 14,
    rankSpacing: 44,
    subGraphTitleMargin: { bottom: 8, top: 4 },
  },
  fontFamily: 'inherit',
  fontSize: 15,
  securityLevel: 'strict',
  sequence: { mirrorActors: false },
  startOnLoad: false,
  suppressErrorRendering: true,
  theme: 'neutral',
  themeCSS,
};

/** `aria-roledescription` of every diagram that `themeCSS` covers in dark mode. */
export const STYLED_DIAGRAMS = ['flowchart-v2', 'sequence', 'stateDiagram', 'class', 'er'];
