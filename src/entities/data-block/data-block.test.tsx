import { act, render, screen, within } from '@testing-library/react';
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToReadableStream, renderToString } from 'react-dom/server';

import {
  DATA_BLOCK_LANGUAGES,
  DATA_BLOCK_SYNTAX_GUIDE,
  getDataBlockExample,
  parseDataBlock,
} from '@/entities/data-block';
import { MarkdownDataBlock } from '@/entities/data-block/ui/data-block';
import { MarkdownRenderer } from '@/shared/ui/markdown/markdown-renderer';
import { MarkdownEditor } from '@/widgets/editor';

import '@testing-library/jest-dom/vitest';

/**
 * Renders markdown through the async server renderer and mounts the resulting HTML.
 */
const renderServer = async (markdown: string) => {
  const element = await MarkdownRenderer({ markdown });
  const html = await new Response(await renderToReadableStream(element)).text();

  document.body.innerHTML = html;

  return document.body;
};

const fence = (language: string, ...lines: string[]) =>
  ['```' + language, ...lines, '```'].join('\n');

const listBlocks = (container: ParentNode) =>
  Array.from(
    new Set(
      Array.from(container.querySelectorAll('[data-markdown-data-block]'), element =>
        element.getAttribute('data-markdown-data-block'),
      ),
    ),
  ).sort();

describe('data blocks', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('Under the server renderer, every block type must render as a figure', async () => {
    const body = await renderServer(DATA_BLOCK_SYNTAX_GUIDE);

    expect(listBlocks(body)).toEqual([...DATA_BLOCK_LANGUAGES].sort());
    expect(body.querySelector('[data-markdown-data-block-error]')).toBeNull();
  });

  it.each(['preview', 'split'] as const)(
    'Under the %s editor mode, every block type must render as a figure',
    async viewMode => {
      const { container } = render(
        <MarkdownEditor
          contentType="article"
          onChange={() => undefined}
          value={DATA_BLOCK_SYNTAX_GUIDE}
          viewMode={viewMode}
        />,
      );

      await vi.waitFor(() =>
        expect(listBlocks(container)).toEqual([...DATA_BLOCK_LANGUAGES].sort()),
      );
    },
  );

  it('Under a sequence, the list must read in order with the route of each message', async () => {
    await renderServer(
      fence(
        'sequence',
        'title: 책 빌리기',
        '나 -> 도서관: 책 신청',
        '도서관: 책장 확인',
        '도서관 --> 나: 도착',
      ),
    );

    expect(
      within(screen.getByRole('list'))
        .getAllByRole('listitem')
        .map(item => item.textContent),
    ).toEqual(['1나 → 도서관책 신청', '2도서관책장 확인', '3도서관 ⇢ 나도착']);
  });

  it('Under a branch, each answer must read with its result or the question it leads to', async () => {
    await renderServer(
      fence(
        'branch',
        '? Is it dry?',
        '- Yes: Water it | Slowly',
        '- No: next',
        '? Is it dark?',
        '- Yes: Move it',
        '- No: Wait',
      ),
    );

    const [questions, ...answerLists] = screen.getAllByRole('list');

    expect(questions.children).toHaveLength(2);
    expect(
      answerLists.map(list =>
        within(list)
          .getAllByRole('listitem')
          .map(item => item.textContent),
      ),
    ).toEqual([
      ['YesWater itSlowly', 'No2→ 2. Is it dark?'],
      ['YesMove it', 'NoWait'],
    ]);
  });

  it('Under a color header, only that figure must override the theme color', async () => {
    const body = await renderServer(
      [fence('flow', 'color: green', 'A -> B'), fence('flow', 'A -> B')].join('\n\n'),
    );
    const [colored, themed] = body.querySelectorAll('[data-markdown-data-block]');

    expect(colored.getAttribute('style')).toContain('--data-block-primary:#16A34A');
    expect(themed).not.toHaveAttribute('style');
  });

  it('Under a bad line, the source must stay visible with the reason and no partial diagram', async () => {
    const body = await renderServer(fence('steps', '1. Collect', '3. Pick <b>one</b>'));

    expect(listBlocks(body)).toEqual([]);
    expect(screen.getByText('steps: line 2: expected number 2, found 3')).toBeInTheDocument();
    expect(screen.getByLabelText('Code block: steps')).toHaveTextContent(
      '1. Collect 3. Pick <b>one</b>',
    );
  });

  it('Under an svg block, the drawing must have its name and print the note', async () => {
    const body = await renderServer(getDataBlockExample('svg'));

    expect(screen.getByRole('img')).toHaveAccessibleName(
      'The desk gets more light next to the window',
    );
    expect(body.querySelector('figure svg + p')).toHaveTextContent(
      'The dashed line is how far the sun reaches at noon',
    );
  });

  it('Under the same drawing twice, ids must not repeat and every reference must resolve', async () => {
    const drawing = fence(
      'svg',
      'title: A',
      '<svg viewBox="0 0 360 200">',
      '<defs><linearGradient id="paint"><stop stop-color="red" /></linearGradient></defs>',
      '<rect width="10" height="10" fill="url(#paint)" />',
      '<g class="accent"><path class="arrow" d="M0 0h10" /></g>',
      '</svg>',
    );
    const body = await renderServer([drawing, drawing].join('\n\n'));
    const ids = Array.from(body.querySelectorAll('svg [id]'), element => element.id);
    const svgs = Array.from(body.querySelectorAll('figure svg'));

    expect(new Set(ids).size).toBe(ids.length);
    svgs.forEach(svg => {
      const references = Array.from(
        svg.outerHTML.matchAll(/(?:fill|marker-end)="url\(#([^)]+)\)"/g),
        ([, id]) => id,
      );

      expect(references).toHaveLength(2);
      references.forEach(id => expect(svg.querySelector(`[id="${id}"]`)).not.toBeNull());
    });
    expect(svgs[0].querySelector('path[marker-end]')?.getAttribute('marker-end')).toContain(
      'arrow-accent',
    );
  });

  it('Under names and references on the svg tag, they must apply like those on a group', async () => {
    const body = await renderServer(
      fence(
        'svg',
        'title: A',
        '<svg viewBox="0 0 360 200" width="10" class="accent arrow small" stroke="url(#paint)">',
        '<desc>Details</desc>',
        '<defs><linearGradient id="paint"><stop stop-color="red" /></linearGradient></defs>',
        '<path d="M0 0h10" />',
        '</svg>',
      ),
    );
    const svg = body.querySelector('figure svg');
    const group = svg?.querySelector(':scope > g');

    expect(group).toHaveAttribute('data-tone', 'accent');
    expect(group).toHaveAttribute('data-marks', 'arrow accent small');
    expect(group).not.toHaveAttribute('width');
    expect(group?.getAttribute('stroke')).toBe(`url(#${svg?.querySelector('linearGradient')?.id})`);
    expect(group?.querySelector('path')?.getAttribute('marker-end')).toContain('arrow-accent');
    // Screen readers take the description only from a direct child.
    expect(svg?.querySelector(':scope > desc')).toHaveTextContent('Details');
  });

  it('Under hydration, the browser must accept the server output of an svg block', async () => {
    const body = getDataBlockExample('svg').split('\n').slice(1, -1).join('\n');
    const result = parseDataBlock('svg', body);

    if (!result.ok) throw new Error(JSON.stringify(result.errors));

    const element = <MarkdownDataBlock block={result.block} />;
    const container = document.createElement('div');
    const onRecoverableError = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    container.innerHTML = renderToString(element);
    const serverHtml = container.innerHTML;
    const root = await act(async () => hydrateRoot(container, element, { onRecoverableError }));

    expect(container.innerHTML).toBe(serverHtml);
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();

    await act(async () => root.unmount());
    consoleError.mockRestore();
  });

  it('Under a broken svg block, the source must stay visible with the reason', async () => {
    await renderServer(fence('svg', 'title: A', '<svg viewBox="0 0 1 1">', '<g>', '</svg>'));

    expect(screen.getByText('svg: line 4: expected </g>, found </svg>')).toBeInTheDocument();
    expect(screen.getByLabelText('Code block: svg')).toHaveTextContent('title: A');
  });

  it('Under svg code without a header, the output must be a code block without an error', async () => {
    const body = await renderServer(fence('svg', '<svg viewBox="0 0 1 1">', '<path />', '</svg>'));

    expect(screen.getByLabelText('Code block: svg')).toHaveTextContent('<path />');
    expect(listBlocks(body)).toEqual([]);
    expect(body.querySelector('[data-markdown-data-block-error]')).toBeNull();
  });

  it('Under a missing value, trend must leave a gap and name it instead of drawing 0', async () => {
    const body = await renderServer(
      fence('trend', 'unit: %', 'Mon: 1', 'Tue: 2', 'Wed: -', 'Thu: 4', 'Fri: 5'),
    );

    expect(screen.getByRole('img')).toHaveAccessibleName(
      'Mon: 1%, Tue: 2%, Wed: -, Thu: 4%, Fri: 5%',
    );
    expect(body.querySelectorAll('polyline')).toHaveLength(2);
  });

  it('Under values on both sides of 0, trend must mark 0 on the axis', async () => {
    await renderServer(fence('trend', 'May: 420', 'Jun: -60', 'Jul: -210', 'Aug: 380'));
    expect(screen.getByText('0')).toBeInTheDocument();

    await renderServer(fence('trend', 'May: 420', 'Jun: 60', 'Jul: 210', 'Aug: 380'));
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('Under a stacked bar, each part must carry its name and the total must follow', async () => {
    await renderServer(
      fence('bars', 'layout: stacked', 'series: Walk, Run', 'Mon: 0.1 | 0.2', 'Tue: 1.5 | 2'),
    );

    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toEqual([
      'MonWalk: 0.1Run: 0.20.3',
      'TueWalk: 1.5Run: 23.5',
    ]);
  });

  it('Under amounts, share must add the percentage of each part', async () => {
    await renderServer(fence('share', 'unit: pages', 'Novels: 1,500', 'Essays: 499', 'Poems: 1'));

    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toEqual([
      'Novels1,500 pages 75%',
      'Essays499 pages 25%',
      'Poems1 pages 0.1%',
    ]);
  });

  it('Under several lines, trend must name each line in the description and drop an outdated end value', async () => {
    const body = await renderServer(
      fence('trend', 'series: New, Old', 'May: 1 | 7', 'Jun: 2 | 8', 'Jul: 3 | -'),
    );

    expect(screen.getByRole('img')).toHaveAccessibleName(
      'New, May: 1, Jun: 2, Jul: 3. Old, May: 7, Jun: 8, Jul: -',
    );
    expect(body.querySelectorAll('polyline')).toHaveLength(2);
    expect(screen.getByText('New').parentElement).toHaveTextContent('New3');
    expect(screen.getByText('Old').parentElement).toHaveTextContent(/^Old$/);
  });

  it('Under other code fences, the output must not change', async () => {
    const body = await renderServer(fence('ts', 'const steps = 1;'));

    expect(screen.getByLabelText('Code block: ts')).toHaveTextContent('const steps = 1;');
    expect(body.querySelector('[data-markdown-data-block-error]')).toBeNull();
  });
});
