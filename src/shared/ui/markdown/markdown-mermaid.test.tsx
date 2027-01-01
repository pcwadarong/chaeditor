import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';

import { MarkdownMermaid } from '@/shared/ui/markdown/markdown-mermaid';

const initialize = vi.fn();
const renderMermaid = vi.fn();

vi.mock('mermaid', () => ({
  default: {
    initialize,
    render: renderMermaid,
  },
}));

describe('MarkdownMermaid', () => {
  beforeEach(() => {
    initialize.mockReset();
    renderMermaid.mockReset();
  });

  it('Under valid Mermaid source, MarkdownMermaid must render an SVG diagram', async () => {
    renderMermaid.mockResolvedValue({
      svg: '<svg aria-label="Mermaid diagram"><g /></svg>',
    });

    const { container } = render(<MarkdownMermaid chart={'flowchart TD\nA-->B'} />);

    await waitFor(() => {
      expect(container.querySelector('svg[aria-label="Mermaid diagram"]')).toBeTruthy();
    });

    expect(initialize).toHaveBeenCalled();
    expect(renderMermaid).toHaveBeenCalledWith(
      expect.stringMatching(/^markdown-mermaid-/),
      'flowchart TD\nA-->B',
      expect.any(HTMLElement),
    );
  });

  it('Under valid Mermaid source, MarkdownMermaid must let users view the diagram and source through the source toggle', async () => {
    renderMermaid.mockResolvedValue({
      svg: '<svg aria-label="Mermaid diagram"><g /></svg>',
    });

    const { container } = render(<MarkdownMermaid chart={'flowchart TD\nA-->B'} />);

    await waitFor(() => {
      expect(container.querySelector('svg[aria-label="Mermaid diagram"]')).toBeTruthy();
    });

    expect(screen.queryByText('flowchart TD\nA-->B')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'View source' }));

    expect(container.querySelector('pre')?.textContent).toBe('flowchart TD\nA-->B');
    expect(container.querySelector('svg[aria-label="Mermaid diagram"]')).toBeTruthy();
  });

  it('Under a rendering error, MarkdownMermaid must show an error message and source code fallback', async () => {
    renderMermaid.mockRejectedValue(new Error('parse failed'));

    const { container } = render(<MarkdownMermaid chart={'flowchart TD\nA-->B'} />);

    expect((await screen.findByRole('alert')).textContent).toContain('Mermaid render error');
    expect(container.querySelector('pre')?.textContent).toBe('flowchart TD\nA-->B');
  });

  describe('layout', () => {
    let reportWidth: (width: number) => void;

    beforeEach(() => {
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback: (entries: { contentRect: { width: number } }[]) => void) {
            reportWidth = width => act(() => callback([{ contentRect: { width } }]));
          }
          disconnect() {}
          observe() {}
        },
      );
      renderMermaid.mockImplementation(async (_id: string, source: string) => ({
        svg: source.includes('LR')
          ? '<svg data-layout="LR" viewBox="0 0 1000 100"></svg>'
          : '<svg data-layout="TB" viewBox="0 0 200 600"></svg>',
      }));
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    const getLayout = (container: HTMLElement) =>
      container.querySelector<SVGElement>('svg[data-layout]')?.dataset.layout;

    it('Under a container too narrow for a horizontal flowchart, MarkdownMermaid must draw it vertically until it fits again', async () => {
      const { container } = render(<MarkdownMermaid chart={'flowchart LR\nA-->B'} />);

      await waitFor(() => expect(getLayout(container)).toBe('LR'));

      reportWidth(700);
      expect(getLayout(container)).toBe('TB');

      reportWidth(900);
      expect(getLayout(container)).toBe('LR');
    });

    it('Under a container too narrow for both directions, MarkdownMermaid must keep the narrower one and let it scroll', async () => {
      const { container } = render(<MarkdownMermaid chart={'graph TD\nA-->B'} />);

      await waitFor(() => expect(getLayout(container)).toBe('TB'));

      reportWidth(100);
      expect(getLayout(container)).toBe('TB');
      expect(container.querySelector('svg')?.parentElement?.tabIndex).toBe(0);
    });
  });

  it('Under a node label with a line break, MarkdownMermaid must mark the rest as its description', async () => {
    renderMermaid.mockResolvedValue({
      svg: '<svg><g class="node"><foreignObject><span class="nodeLabel"><p>Title<br>First<br>Second</p></span></foreignObject></g></svg>',
    });

    const { container } = render(<MarkdownMermaid chart={'flowchart TD\nA'} />);

    await waitFor(() => {
      expect(container.querySelector('[data-description]')?.textContent).toBe('FirstSecond');
    });
    expect(container.querySelector('.nodeLabel')?.textContent).toBe('TitleFirstSecond');
  });

  it('Under a diamond node, MarkdownMermaid must mark it as a decision and leave other polygons alone', async () => {
    renderMermaid.mockResolvedValue({
      svg: '<svg><g class="node"><polygon points="50,0 100,-50 50,-100 0,-50"/></g><g class="node"><polygon points="-19,0 52,0 71,-38 0,-38"/></g></svg>',
    });

    const { container } = render(<MarkdownMermaid chart={'flowchart TD\nA{B}'} />);

    await waitFor(() => {
      expect(container.querySelectorAll('polygon[data-decision]')).toHaveLength(1);
    });
  });

  it('Under a sequence diagram, MarkdownMermaid must wrap messages only when no text has its own line break', async () => {
    renderMermaid.mockResolvedValue({ svg: '<svg></svg>' });

    const { rerender } = render(<MarkdownMermaid chart={'sequenceDiagram\nA->>B: Hi'} />);

    await waitFor(() => {
      expect(renderMermaid.mock.lastCall?.[1]).toBe('sequenceDiagram\nA->>B: Hi\n%%{wrap}%%');
    });

    rerender(<MarkdownMermaid chart={'sequenceDiagram\nA->>B: Hi<br/>there'} />);

    await waitFor(() => {
      expect(renderMermaid.mock.lastCall?.[1]).toBe('sequenceDiagram\nA->>B: Hi<br/>there');
    });
  });
});
