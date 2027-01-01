'use client';

import type mermaid from 'mermaid';
import React from 'react';
import { css, cx } from 'styled-system/css';

import { dataBlockFrameClass } from '@/entities/data-block/ui/data-block.panda';
import { mermaidConfig, STYLED_DIAGRAMS } from '@/shared/ui/markdown/markdown-mermaid-theme';

export type MarkdownMermaidProps = {
  chart: string;
};

type Diagram = {
  svg: string;
  width: number;
};

/** Labels are still readable at this scale. Below it, a diagram changes direction or scrolls. */
const MIN_SCALE = 0.8;
/** Mermaid writes a diamond as four points that start at the bottom corner. */
const diamondPointsPattern = /^(\S+),0 \S+,-\1 \1,-\S+ 0,-\1$/;
const flowchartHeaderPattern = /^(\s*(?:flowchart|graph)\s+)(LR|RL|TB|TD|BT)\b/m;

let isMermaidInitialized = false;

/**
 * Initializes the Mermaid runtime once.
 *
 * @param mermaid Mermaid module instance.
 */
const ensureMermaidInitialized = (mermaidModule: typeof mermaid) => {
  if (isMermaidInitialized) return;

  mermaidModule.initialize(mermaidConfig);
  isMermaidInitialized = true;
};

/**
 * Swaps rows and columns of a flowchart, or returns null for other diagrams.
 */
const turnFlowchart = (chart: string) =>
  flowchartHeaderPattern.test(chart)
    ? chart.replace(
        flowchartHeaderPattern,
        (_, keyword: string, direction: string) =>
          `${keyword}${/LR|RL/.test(direction) ? 'TB' : 'LR'}`,
      )
    : null;

/**
 * Reads the unscaled width of a rendered diagram.
 */
const getDiagramWidth = (svg: string) => Number(svg.match(/viewBox="\S+ \S+ (\S+) \S+"/)?.[1] ?? 0);

/**
 * Wraps long messages, which would otherwise push the participants apart. Mermaid does not wrap a
 * text with its own `<br>` and lets it overflow, so those diagrams keep their width.
 */
const wrapSequenceMessages = (chart: string) =>
  /^\s*sequenceDiagram\b/m.test(chart) && !/<br\s*\/?>/i.test(chart)
    ? `${chart}\n%%{wrap}%%`
    : chart;

/**
 * Checks for a diagram that the theme does not cover.
 */
const isUnstyledDiagram = (svg: string) =>
  !STYLED_DIAGRAMS.includes(svg.match(/aria-roledescription="([^"]+)"/)?.[1] ?? '');

/**
 * Marks decisions, and everything after the first `<br>` of a node label as its description.
 *
 * Runs after Mermaid sized the shapes, and a description is smaller than the text Mermaid measured,
 * so labels always fit.
 */
const markNodeParts = (container: HTMLElement) => {
  container.querySelectorAll<SVGPolygonElement>('.node polygon').forEach(shape => {
    if (diamondPointsPattern.test(shape.getAttribute('points') ?? '')) shape.dataset.decision = '';
  });

  container.querySelectorAll('.node .nodeLabel p').forEach(label => {
    const lineBreak = label.querySelector(':scope > br');

    if (!lineBreak) return;

    const description = document.createElement('span');

    description.dataset.description = '';
    while (lineBreak.nextSibling) description.append(lineBreak.nextSibling);
    label.append(description);
  });
};

/**
 * Renders a fenced `mermaid` block as a diagram with a code fallback.
 * A flowchart too wide for its container is drawn in the other direction when that is narrower.
 *
 * @param props Mermaid source string.
 * @returns The rendered Mermaid diagram or an error fallback.
 */
export const MarkdownMermaid = ({ chart }: MarkdownMermaidProps) => {
  const [availableWidth, setAvailableWidth] = React.useState(0);
  const [diagrams, setDiagrams] = React.useState<{ source: Diagram; turned?: Diagram } | null>(
    null,
  );
  const [hasError, setHasError] = React.useState(false);
  const [isSourceVisible, setIsSourceVisible] = React.useState(false);
  const diagramRef = React.useRef<HTMLDivElement>(null);
  const renderCountRef = React.useRef(0);
  const measureRef = React.useRef<HTMLDivElement>(null);
  const chartId = React.useId().replace(/:/g, '-');
  const sourcePanelId = `${chartId}-source`;

  const isTooWide = ({ width }: Diagram) =>
    availableWidth > 0 && availableWidth < width * MIN_SCALE;
  const diagram =
    diagrams?.turned && isTooWide(diagrams.source) && diagrams.turned.width < diagrams.source.width
      ? diagrams.turned
      : diagrams?.source;

  React.useEffect(() => {
    let isMounted = true;

    const renderChart = async () => {
      try {
        const mermaidModule = await import('mermaid');
        const mermaid = mermaidModule.default;

        ensureMermaidInitialized(mermaid);

        /**
         * Measures inside the figure, so labels use the font they are shown in.
         */
        const renderDiagram = async (id: string, source: string): Promise<Diagram> => {
          const { svg } = await mermaid.render(id, source, measureRef.current ?? undefined);

          return { svg, width: getDiagramWidth(svg) };
        };

        renderCountRef.current += 1;

        // Mermaid removes an element that already has the id, which would blank the shown diagram.
        const id = `markdown-mermaid-${chartId}-${renderCountRef.current}`;
        const turnedChart = turnFlowchart(chart);
        const source = await renderDiagram(id, wrapSequenceMessages(chart));
        const turned = turnedChart ? await renderDiagram(`${id}-turned`, turnedChart) : undefined;

        if (!isMounted) return;

        setDiagrams({ source, turned });
        setHasError(false);
      } catch {
        if (!isMounted) return;

        setDiagrams(null);
        setHasError(true);
      }
    };

    void renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart, chartId]);

  React.useEffect(() => {
    const element = measureRef.current;

    if (!element || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(([entry]) => setAvailableWidth(entry.contentRect.width));

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    if (diagramRef.current) markNodeParts(diagramRef.current);
  }, [diagram?.svg]);

  return (
    <figure
      aria-label="Mermaid diagram"
      className={cx(dataBlockFrameClass, mermaidFrameClass)}
      data-markdown-mermaid="true"
    >
      <div aria-hidden className={mermaidMeasureClass} ref={measureRef} />
      {hasError ? (
        <p className={mermaidErrorClass} role="alert">
          Mermaid render error
        </p>
      ) : null}
      {!hasError && !diagram ? (
        <div aria-live="polite" className={mermaidLoadingClass} role="status">
          Rendering the diagram...
        </div>
      ) : null}
      {diagram ? (
        <>
          <div
            className={mermaidSvgWrapClass}
            data-unstyled={isUnstyledDiagram(diagram.svg) || undefined}
            dangerouslySetInnerHTML={{ __html: diagram.svg }}
            ref={diagramRef}
            style={
              { '--mermaid-min-width': `${diagram.width * MIN_SCALE}px` } as React.CSSProperties
            }
            tabIndex={isTooWide(diagram) ? 0 : undefined}
          />
          <button
            aria-controls={sourcePanelId}
            aria-expanded={isSourceVisible}
            className={mermaidSourceToggleClass}
            onClick={() => setIsSourceVisible(current => !current)}
            type="button"
          >
            {isSourceVisible ? 'Hide source' : 'View source'}
          </button>
        </>
      ) : null}
      {hasError || (diagram && isSourceVisible) ? (
        <pre className={mermaidFallbackClass} id={sourcePanelId}>
          {chart}
        </pre>
      ) : null}
    </figure>
  );
};

const mermaidFrameClass = css({
  position: 'relative',
});

/** Takes up no space but keeps its width, because Mermaid cannot measure hidden elements. */
const mermaidMeasureClass = css({
  position: 'absolute',
  top: '0',
  left: '0',
  width: 'full',
  height: '[0]',
  overflow: 'hidden',
  visibility: 'hidden',
});

const mermaidSourceToggleClass = css({
  mt: '3',
  color: 'muted',
  fontSize: 'xs',
  fontWeight: 'medium',
  transition: 'colors',
  _hover: {
    color: 'text',
  },
  _focusVisible: {
    outline: '[2px solid var(--colors-focus-ring)]',
    outlineOffset: '[2px]',
  },
});

const mermaidLoadingClass = css({
  fontSize: 'sm',
  color: 'muted',
});

const mermaidErrorClass = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'error',
});

const mermaidFallbackClass = css({
  mx: '0',
  mt: '3',
  mb: '0',
  p: '4',
  borderRadius: 'lg',
  bg: 'surfaceMuted',
  fontSize: 'sm',
  lineHeight: 'relaxed',
  whiteSpace: 'pre-wrap',
});

const mermaidSvgWrapClass = css({
  overflowX: 'auto',
  // Mermaid draws these with dark text, which needs a light panel in dark mode.
  '&[data-unstyled]': {
    _dark: {
      '--colors-surface': '#fff',
      '--colors-text': '#18181b',
      '--data-block-chip': '#f4f4f5',
      p: '4',
      borderRadius: 'lg',
      background: '[#fff]',
    },
  },
  _focusVisible: {
    outline: '[2px solid var(--colors-focus-ring)]',
    outlineOffset: '[2px]',
  },
  '& svg': {
    display: 'block',
    width: 'full',
    height: 'auto',
    minWidth: '[var(--mermaid-min-width)]',
  },
});
