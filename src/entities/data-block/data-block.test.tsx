import { render, screen, within } from '@testing-library/react';
import React from 'react';
import { renderToReadableStream } from 'react-dom/server';

import { DATA_BLOCK_LANGUAGES, DATA_BLOCK_SYNTAX_GUIDE } from '@/entities/data-block';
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
  Array.from(container.querySelectorAll('[data-markdown-data-block]'), element =>
    element.getAttribute('data-markdown-data-block'),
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
        'title: 주문',
        '구매자 -> 서버: 주문하기',
        '서버: 재고 확인',
        '서버 --> 구매자: 완료',
      ),
    );

    expect(
      within(screen.getByRole('list'))
        .getAllByRole('listitem')
        .map(item => item.textContent),
    ).toEqual(['1구매자 → 서버주문하기', '2서버재고 확인', '3서버 ⇢ 구매자완료']);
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

  it('Under other code fences, the output must not change', async () => {
    const body = await renderServer(fence('ts', 'const steps = 1;'));

    expect(screen.getByLabelText('Code block: ts')).toHaveTextContent('const steps = 1;');
    expect(body.querySelector('[data-markdown-data-block-error]')).toBeNull();
  });
});
