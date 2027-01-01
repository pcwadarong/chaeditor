import { bundledLanguages, bundledLanguagesAlias } from 'shiki';

import {
  DATA_BLOCK_LANGUAGES,
  DATA_BLOCK_SYNTAX_GUIDE,
  type DataBlockLanguage,
  getDataBlockExample,
  isDataBlockLanguage,
  parseDataBlock,
  validateDataBlocks,
} from '@/entities/data-block';
import { sumCells } from '@/entities/data-block/ui/chart-format';

const lines = (...values: string[]) => values.join('\n');

/**
 * Returns the parsed block, or fails with the parse errors.
 */
const parseOk = (language: DataBlockLanguage, ...body: string[]) => {
  const result = parseDataBlock(language, lines(...body));

  if (!result.ok) throw new Error(JSON.stringify(result.errors));

  return result.block;
};

/**
 * Returns `line: message` strings, or an empty list when the block parsed.
 */
const parseErrors = (language: DataBlockLanguage, ...body: string[]) => {
  const result = parseDataBlock(language, lines(...body));

  return result.ok ? [] : result.errors.map(({ line, message }) => `${line}: ${message}`);
};

describe('data block languages', () => {
  it('Under the installed Shiki version, no data block tag must be a highlighted language', () => {
    const highlighted = [...Object.keys(bundledLanguages), ...Object.keys(bundledLanguagesAlias)];

    expect(DATA_BLOCK_LANGUAGES.filter(language => highlighted.includes(language))).toEqual([]);
  });

  it('Under inherited object keys, isDataBlockLanguage must return false', () => {
    expect(isDataBlockLanguage('sequence')).toBe(true);
    expect(isDataBlockLanguage('constructor')).toBe(false);
    expect(isDataBlockLanguage('ts')).toBe(false);
  });
});

describe('data block examples', () => {
  it.each(DATA_BLOCK_LANGUAGES)('Under %s, getDataBlockExample must return a block', language => {
    const example = getDataBlockExample(language);

    expect(example).toMatch(new RegExp(`^\`\`\`${language}\\n[\\s\\S]+\\n\`\`\`$`));
    expect(validateDataBlocks(example)).toEqual([]);
  });
});

describe('shared grammar', () => {
  it('Under comments, blank lines, and CRLF, the parser must skip them and keep line numbers', () => {
    expect(parseOk('steps', '%% draft', '', '1. A\r', '2. B')).toMatchObject({
      items: [{ title: 'A' }, { title: 'B' }],
    });
    expect(parseErrors('steps', '%% draft', '', '1. A', 'oops')[0]).toMatch(/^4: expected "2\. /);
  });

  it('Under a header after the first content line, the parser must treat it as content', () => {
    expect(parseOk('sequence', 'A -> title: x', 'title: y')).toMatchObject({
      steps: [{ to: 'title' }, { actor: 'title', lines: [{ text: 'y' }] }],
      title: undefined,
    });
    expect(parseErrors('steps', '1. A', '2. B', 'title: late')).toEqual([
      '3: "title:" must come before the first content line',
    ]);
  });

  it.each([
    [['title: A', 'title: B', '1. A', '2. B'], '2: "title:" is written twice'],
    [['title:', '1. A', '2. B'], '1: "title:" needs a value'],
    [['! 1. A', '! 2. B'], '2: only one line can start with "!", line 1 already does'],
    [['%% nothing'], '1: the block has no content'],
    [['1. A', `2. ${'가'.repeat(121)}`], '2: text is 121 characters long, the limit is 120'],
  ])('Under %j, the parser must report %s', (body, message) => {
    expect(parseErrors('steps', ...body)).toEqual([message]);
  });

  it('Under a color header, every block type must accept a preset name and reject others', () => {
    expect(parseOk('steps', 'color: Green', '1. A', '2. B')).toMatchObject({ color: 'green' });
    expect(parseOk('flow', 'color: red', 'A -> B')).toMatchObject({ color: 'red' });
    expect(parseErrors('sequence', 'color: pink', 'A -> B: x')).toEqual([
      '1: unknown color "pink", use red, orange, yellow, green, blue, purple, gray',
    ]);
  });

  it('Under more than 40 content lines, the parser must point at the first extra line', () => {
    const body = Array.from({ length: 41 }, (_, index) => `A -> B: ${index}`);

    expect(parseErrors('sequence', ...body)).toEqual(['41: 41 content lines, the limit is 40']);
    expect(parseErrors('sequence', ...body.slice(1))).toEqual([]);
  });
});

describe('sequence', () => {
  it('Under labels with ":" and "->", the parser must keep them in the label', () => {
    expect(
      parseOk(
        'sequence',
        '나 -> 도서관: 상태: 대기 -> 완료',
        '도서관: 09:00 -> 10:00 확인',
        '도서관 --> 나: 끝',
      ),
    ).toEqual({
      actors: ['나', '도서관'],
      steps: [
        {
          from: '나',
          isFocus: false,
          isResponse: false,
          label: '상태: 대기 -> 완료',
          to: '도서관',
          type: 'message',
        },
        {
          actor: '도서관',
          lines: [{ isFocus: false, text: '09:00 -> 10:00 확인' }],
          type: 'note',
        },
        {
          from: '도서관',
          isFocus: false,
          isResponse: true,
          label: '끝',
          to: '나',
          type: 'message',
        },
      ],
      title: undefined,
      type: 'sequence',
    });
  });

  it('Under consecutive notes on one actor, the parser must merge them and keep the focus line', () => {
    expect(parseOk('sequence', 'A -> B: x', 'B: one', '! B: two', 'A: three')).toMatchObject({
      steps: [
        { type: 'message' },
        {
          actor: 'B',
          lines: [
            { isFocus: false, text: 'one' },
            { isFocus: true, text: 'two' },
          ],
        },
        { actor: 'A' },
      ],
    });
  });

  it('Under an actors header, the parser must use its order for the columns', () => {
    expect(parseOk('sequence', 'actors: C, A, B', 'A -> B: x', 'C: y')).toMatchObject({
      actors: ['C', 'A', 'B'],
    });
  });

  it.each([
    [['actors: A, B', 'A -> C: x', 'B: y'], '2: "C" is not listed in "actors:"'],
    [['actors: A, B, C', 'A -> B: x'], '1: actor "C" is listed but never used'],
    [['actors: A, B, A', 'A -> B: x'], '1: actor "A" is listed twice'],
    [['A -> B: x', 'A -> A: retry'], '2: "A" sends to itself, write a note instead: "A: retry"'],
    [
      ['titel: Books', 'A -> B: x'],
      '1: "titel" never sends or receives a message, add it to "actors:" if this is intended',
    ],
    [['A -> B: x', 'A ->> B: y'], '2: expected "A -> B: label", "A --> B: label", or "A: note"'],
    [['A -> B: x', 'A -> B'], '2: expected "A -> B: label", "A --> B: label", or "A: note"'],
    [
      ['A -> B: 1', 'B -> C: 2', 'C -> D: 3', 'D -> E: 4', 'E -> F: 5'],
      '1: 6 actors, a sequence needs 2 to 5',
    ],
  ])('Under %j, the parser must report %s', (body, message) => {
    expect(parseErrors('sequence', ...body)).toEqual([message]);
  });
});

describe('steps, flow, and compare', () => {
  it('Under a loop header before or after the items, the parser must accept both', () => {
    const items = ['1. A | first | still first', '! 2. B'];
    const expected = {
      items: [
        { description: 'first | still first', isFocus: false, title: 'A' },
        { description: undefined, isFocus: true, title: 'B' },
      ],
      loop: 'again',
    };

    expect(parseOk('steps', ...items, 'loop: again')).toMatchObject(expected);
    expect(parseOk('steps', 'loop: again', ...items)).toMatchObject(expected);
  });

  it('Under a flow line, the parser must split it into stages', () => {
    expect(parseOk('flow', 'title: 자라는 순서', '씨앗 -> 새싹 -> 열매')).toEqual({
      stages: ['씨앗', '새싹', '열매'],
      title: '자라는 순서',
      type: 'flow',
    });
  });

  it('Under columns of different lengths, the parser must keep each column', () => {
    expect(
      parseOk('compare', '## 핸드드립', '1. 갈기', '2. 붓기', '## 콜드브루', '1. 갈기'),
    ).toMatchObject({
      columns: [
        { items: [{ title: '갈기' }, { title: '붓기' }], name: '핸드드립' },
        { items: [{ title: '갈기' }], name: '콜드브루' },
      ],
    });
  });

  it.each<[DataBlockLanguage, string[], string]>([
    ['steps', ['1. A', '3. B'], '2: expected number 2, found 3'],
    ['steps', ['1. A'], '1: 1 steps, a steps block needs 2 to 6'],
    ['steps', ['1. A', '2. | text'], '2: the title before "|" is empty'],
    ['flow', ['A -> B', 'C -> D'], '2: write all stages on one line'],
    ['flow', ['A -> -> B'], '1: expected "Stage -> Stage -> Stage"'],
    ['flow', ['A'], '1: 1 stages, a flow needs 2 to 7'],
    ['flow', ['! A -> B'], '1: a flow cannot highlight a stage, remove "!"'],
    ['compare', ['## A', '1. x'], '1: 1 columns, a compare block needs 2 or 3'],
    ['compare', ['## A', '1. x', '## B'], '3: column "B" has 0 items, it needs 1 to 6'],
    [
      'compare',
      ['1. x', '## A', '1. x', '## B', '1. y'],
      '1: expected "## Column name" before the first item',
    ],
  ])('Under a %s block %j, the parser must report %s', (language, body, message) => {
    expect(parseErrors(language, ...body)).toEqual([message]);
  });
});

describe('branch', () => {
  it('Under results and next, the parser must keep where each answer leads', () => {
    expect(
      parseOk(
        'branch',
        '? 흙이 말랐나요?',
        '- 예: 물 주기 | 천천히 | 흠뻑',
        '- 아니오: Next',
        '? 몇 시인가요?',
        '! - 09:00: 창가로 옮기기',
        '- 그 뒤:next | 그대로 두기',
      ),
    ).toEqual({
      color: undefined,
      questions: [
        {
          answers: [
            {
              isFocus: false,
              label: '예',
              result: { description: '천천히 | 흠뻑', title: '물 주기' },
            },
            { isFocus: false, label: '아니오', result: undefined },
          ],
          text: '흙이 말랐나요?',
        },
        {
          answers: [
            {
              isFocus: true,
              label: '09:00',
              result: { description: undefined, title: '창가로 옮기기' },
            },
            {
              isFocus: false,
              label: '그 뒤',
              result: { description: '그대로 두기', title: 'next' },
            },
          ],
          text: '몇 시인가요?',
        },
      ],
      title: undefined,
      type: 'branch',
    });
  });

  it.each<[string[], string]>([
    [
      ['- Yes: A', '? Q', '- Yes: A', '- No: B'],
      '1: expected "? Question" before the first answer',
    ],
    [
      ['? Q', '- Yes: A', '- No: B', '- Maybe'],
      '4: expected "- answer: Result | description", "- answer: next", or "? Question"',
    ],
    [['? Q', '- Yes: A'], '1: 1 answers, a question needs 2 to 4'],
    [['? Q', '- Yes: | a', '- No: B'], '2: the title before "|" is empty'],
    [['! ? Q', '- Yes: A', '- No: B'], '1: only an answer can start with "!"'],
    [
      ['? Q', '- Yes: A', '- No: next'],
      '1: the last question has no next question, write a result',
    ],
    [
      ['? Q', '- Yes: A', '- No: B', '? R', '- Yes: A', '- No: B'],
      '1: no answer leads to the next question, write "next" for one of them',
    ],
    [
      [
        ...Array.from({ length: 6 }, () => ['? Q', '- Yes: A', '- No: next']).flat(),
        '? Q',
        '- Yes: A',
        '- No: B',
      ],
      '19: 7 questions, the limit is 6',
    ],
  ])('Under %j, the parser must report %s', (body, message) => {
    expect(parseErrors('branch', ...body)).toEqual([message]);
  });
});

describe('bars and trend', () => {
  it('Under separators, decimals, times, and missing values, the parser must read each row', () => {
    expect(parseOk('trend', 'unit: 건', '09:00: 1,204.5', '10:00: -', '! 11:00: -3')).toMatchObject(
      {
        rows: [
          { cells: [{ displayValue: '1,204.5', value: 1204.5 }], label: '09:00' },
          { cells: [{ value: null }], label: '10:00' },
          { cells: [{ value: -3 }], isFocus: true, label: '11:00' },
        ],
        unit: '건',
      },
    );
  });

  it.each<[DataBlockLanguage, string[], string]>([
    [
      'bars',
      ['A: 1', 'B: 5%'],
      '2: expected "label: number", with "-" for a missing value and the unit in "unit:"',
    ],
    ['bars', ['A: 1', 'B: -2'], '2: bars start at 0, use "trend" for negative numbers'],
    ['bars', ['A: 1', 'B: 2', '! C: -'], '3: a missing value cannot be the highlighted row'],
    ['trend', ['A: 1', 'B: -'], '1: at least 2 rows need a number'],
    ['trend', ['A: 1'], '1: 1 rows, a trend block needs 2 to 20'],
  ])('Under a %s block %j, the parser must report %s', (language, body, message) => {
    expect(parseErrors(language, ...body)).toEqual([message]);
  });
});

describe('charts with several numbers', () => {
  it('Under a series header, the parser must read one number per name and the highlighted name', () => {
    expect(parseOk('bars', 'series: 작년, ! 올해', '봄: 1,042 | -', '여름: 51 | 64')).toMatchObject(
      {
        layout: 'column',
        rows: [
          { cells: [{ value: 1042 }, { value: null }], label: '봄' },
          { cells: [{ value: 51 }, { value: 64 }], label: '여름' },
        ],
        series: [
          { isFocus: false, name: '작년' },
          { isFocus: true, name: '올해' },
        ],
      },
    );
  });

  it('Under no layout header, bars must lie down and share must be a donut', () => {
    expect(parseOk('bars', 'A: 1', 'B: 2')).toMatchObject({ layout: 'row', series: [] });
    expect(parseOk('share', 'A: 1', 'B: 2')).toMatchObject({ layout: 'donut' });
  });

  it.each<[DataBlockLanguage, string[], string]>([
    ['bars', ['A: 1 | 2', 'B: 3'], '1: 2 numbers in one line need their names in "series:"'],
    ['bars', ['series: X, Y', 'A: 1 | 2', 'B: 3'], '3: 1 numbers for 2 series'],
    ['bars', ['series: X, X', 'A: 1 | 2', 'B: 3 | 4'], '1: "series:" has the same name twice'],
    ['bars', ['series: X, Y', 'A: - | 2', 'B: - | 4'], '2: series "X" has no number'],
    [
      'bars',
      ['series: X, Y', '! A: 1 | 2', 'B: 3 | 4'],
      '2: with "series:", put "!" before a series name instead of a line',
    ],
    [
      'bars',
      ['series: W, X, Y, Z', 'A: 1 | 2 | 3 | 4', 'B: 1 | 2 | 3 | 4'],
      '1: 4 bars side by side, the limit is 3. Use "layout: stacked" if they add up to a whole, or write a table',
    ],
    [
      'bars',
      ['layout: stacked', 'A: 1', 'B: 2'],
      '1: "layout: stacked" needs the names of the parts in "series:"',
    ],
    [
      'bars',
      ['layout: stacked', 'series: X, Y', 'A: 1 | -', 'B: 3 | 4'],
      '3: a stacked bar needs every number, or its total is wrong',
    ],
    ['bars', ['layout: pie', 'A: 1', 'B: 2'], '1: unknown layout "pie", use row, column, stacked'],
    [
      'bars',
      ['layout: column', ...Array.from({ length: 13 }, (_, index) => `L${index}: 1`)],
      '2: 13 columns, the limit is 12. Use "layout: row" or "trend"',
    ],
    [
      'trend',
      ['series: W, X, Y, Z', 'A: 1 | 2 | 3 | 4', 'B: 1 | 2 | 3 | 4'],
      '1: with 4 series, put "!" before the one to look at. The others turn gray',
    ],
    [
      'trend',
      ['series: ! U, V, W, X, Y, Z', 'A: 1|2|3|4|5|6', 'B: 1|2|3|4|5|6'],
      '1: 6 series, this chart takes 2 to 5. Split the chart or write a table',
    ],
    ['share', ['A: 1 | 2', 'B: 3'], '1: 2 numbers in one line, a share block takes one'],
    ['share', ['A: 1', 'B: 2', 'C: -'], '3: every part needs a number of 0 or more'],
    ['share', ['A: 0', 'B: 0'], '1: the parts add up to 0'],
    [
      'share',
      ['unit: %', 'A: 46', 'B: 28'],
      '2: the parts add up to 74%, not 100%. Add the missing part, or use "bars"',
    ],
    [
      'share',
      ['A: 1', 'B: 1', 'C: 1', 'D: 1', 'E: 1', 'F: 1'],
      '1: 6 rows, a share block needs 2 to 5',
    ],
    ['stats', ['Books: 12'], '1: 1 items, a stats block needs 2 to 4'],
    ['stats', ['Books: 12', 'Comics'], '2: expected "label: value | description"'],
  ])('Under a %s block %j, the parser must report %s', (language, body, message) => {
    expect(parseErrors(language, ...body)).toEqual([message]);
  });

  it('Under a number with more than 15 digits, every chart must reject the line', () => {
    const message = '2: a number can have up to 15 digits';

    expect(parseErrors('bars', 'A: 1', `B: 1.${'0'.repeat(101)}`)).toEqual([message]);
    expect(parseErrors('trend', 'A: 1', `B: 1${'0'.repeat(400)}`)).toEqual([message]);
    expect(parseErrors('share', 'A: 1', 'B: 9007199254740993')).toEqual([message]);
    expect(parseErrors('bars', 'A: 1', 'B: 999,999,999,999.999')).toEqual([]);
  });

  it('Under percentages rounded one by one, share must accept a total just off 100', () => {
    expect(parseErrors('share', 'unit: %', 'A: 33.3', 'B: 33.3', 'C: 33.3')).toEqual([]);
  });

  it('Under a note after the rows, charts must read it as the note', () => {
    expect(parseOk('share', 'A: 1', 'B: 2', 'note: One answer each')).toMatchObject({
      note: 'One answer each',
      rows: [{ label: 'A' }, { label: 'B' }],
    });
  });

  it.each<[DataBlockLanguage, string[]]>([
    ['bars', ['A: 1', 'B: 2', 'note: 3']],
    ['bars', ['A: 1', 'B: 2', 'note: -']],
    ['trend', ['A: 1', 'B: 2', 'note: 1,204.5']],
    ['bars', ['series: X, Y', 'A: 1 | 2', 'note: 5 | 6']],
    ['stats', ['A: 1', 'B: 2', 'note: 860 | was 1,240']],
  ])(
    'Under a %s row labeled "note" in %j, the parser must not drop it silently',
    (language, body) => {
      expect(parseErrors(language, ...body)).toContain(
        `${body.length}: "note:" is the text under the block and cannot be data, use another label`,
      );
    },
  );

  it('Under times in a stats line, the parser must keep their colons', () => {
    expect(
      parseOk('stats', 'Opens: 9:30 | was 10:00', '09:00 buses: 12', '걸음:860보'),
    ).toMatchObject({
      items: [
        { description: 'was 10:00', label: 'Opens', value: '9:30' },
        { label: '09:00 buses', value: '12' },
        { label: '걸음', value: '860보' },
      ],
    });
  });
});

describe('sumCells', () => {
  it.each([
    [['100000000000000', '0.01'], '100000000000000.01'],
    [['0.1', '0.2'], '0.3'],
    [['1,234,567.89', '0.01'], '1,234,567.90'],
    [['900', '200'], '1,100'],
    [['1200', '900.5'], '2100.5'],
    [['0', '0'], '0'],
  ])('Under %j, the total must be exactly %s', (values, total) => {
    const cells = values.map(displayValue => ({
      displayValue,
      value: Number(displayValue.replaceAll(',', '')),
    }));

    expect(sumCells(cells)).toEqual({
      displayValue: total,
      value: Number(total.replaceAll(',', '')),
    });
  });
});

describe('svg', () => {
  const shape = '<path d="M0 0h10" />';
  const drawing = (...content: string[]) => [
    'title: A drawing',
    '<svg viewBox="0 0 360 200">',
    ...content,
    '</svg>',
  ];
  /** Returns the elements inside the `<svg>` tag. */
  const parseContent = (...content: string[]) => {
    const block = parseOk('svg', ...drawing(...content));

    if (block.type !== 'svg') throw new Error(block.type);

    return block.root.children;
  };

  it('Under a title and a note, the parser must return the label, the note, and the width', () => {
    expect(
      parseOk(
        'svg',
        ...drawing('<text class="bold mid accent" x="1">A &amp; B &lt;</text>'),
        'note: 1 > 0',
      ),
    ).toEqual({
      color: undefined,
      label: 'A drawing',
      note: '1 > 0',
      root: {
        attributes: { viewBox: '0 0 360 200' },
        children: [
          {
            attributes: { x: '1' },
            children: ['A & B <'],
            marks: ['accent', 'bold', 'mid'],
            tag: 'text',
          },
        ],
        marks: [],
        tag: 'svg',
      },
      title: 'A drawing',
      type: 'svg',
      width: 360,
    });
  });

  it.each([
    ['only a note', ['note: Below', `<svg viewBox="0 0 1 1">${shape}</svg>`], 'Below'],
    ['an inner title', drawing(`<title> Inner\n name </title>${shape}`), 'Inner name'],
  ])('Under %s, the parser must use it as the label', (_, body, expected) => {
    expect(parseOk('svg', ...body)).toMatchObject({ label: expected });
  });

  it.each([
    ['one tag', [`<svg viewBox="0 0 1 1">${shape}</svg>`]],
    ['a tag with its own title', [`<svg viewBox="0 0 1 1"><title>A</title>${shape}</svg>`]],
    ['broken code', ['<svg>', '<path']],
    ['a component', ['const Icon = () => (', '  <svg {...props} />', ');']],
  ])('Under %s without a header, the fence must stay code and name the header', (_, body) => {
    expect(parseDataBlock('svg', lines(...body))).toMatchObject({ isPlainCode: true, ok: false });
    expect(parseErrors('svg', ...body)).toEqual([
      '1: without "title:" or "note:" this stays code. Add one to draw it, or write ```xml for code',
    ]);
  });

  it.each([
    ['no tag', ['title: A', 'Hello'], '2: expected one <svg> tag and nothing else'],
    ['no content', ['title: A'], '1: the block has no content'],
    [
      'an empty title',
      ['title:', '<svg viewBox="0 0 1 1"><path /></svg>'],
      '1: "title:" needs a value',
    ],
    ['another root', ['title: A', '<g></g>'], '2: expected <svg>, found <g>'],
    [
      'two tags on one line',
      ['title: A', `<svg viewBox="0 0 1 1">${shape}</svg><svg />`],
      '2: only one <svg> tag fits in a block',
    ],
    ['two tags', [...drawing(shape), '<svg />'], '5: expected one <svg> tag and nothing else'],
    [
      'a late title',
      [...drawing(shape).slice(1), 'note: B', 'title: A'],
      '5: "title:" must come before the first content line',
    ],
    ['an unclosed tag', drawing('<g>', shape), '5: expected </g>, found </svg>'],
    [
      'an unclosed svg',
      ['title: A', '', '<svg viewBox="0 0 1 1">', shape],
      '3: <svg> is never closed',
    ],
    [
      'an unquoted value',
      drawing(shape, '<rect x=1 />'),
      '4: <rect> is not complete, write every attribute as name="value" and end it with ">"',
    ],
    [
      'a loose "<"',
      drawing('<text>1 < 2</text>'),
      '3: unexpected "<", write "&lt;" for the character',
    ],
    [
      'no viewBox',
      ['title: A', '<svg width="10">', shape, '</svg>'],
      '2: <svg> needs a size, such as viewBox="0 0 360 200"',
    ],
    [
      'nothing visible',
      drawing('<defs><path /></defs>', '<image />'),
      '2: nothing to draw, add a shape or a text',
    ],
    ['deep nesting', drawing('<g>'.repeat(5000)), '3: tags are nested more than 30 deep'],
  ])('Under %s, the parser must report the line', (_, body, message) => {
    expect(parseErrors('svg', ...body)).toEqual([message]);
  });

  it.each([
    '<script>if (a < b) alert(1)</script>',
    '<style>@import url(https://example.com); text { fill: red }</style>',
    '<foreignObject><div>A</div></foreignObject>',
    '<image href="https://example.com/a.png" />',
    '<use href="#a" />',
    '<a href="https://example.com"><text>A</text></a>',
    '<animate attributeName="x" />',
    '<set attributeName="onclick" to="alert(1)" />',
    '<!-- A -->',
  ])('Under %s, the parser must remove it with its content', removed => {
    expect(parseContent(removed, shape)).toEqual(parseContent(shape));
  });

  it.each([
    'onclick="alert(1)"',
    'ONLOAD="alert(1)"',
    'style="fill: red"',
    'href="#a"',
    'xlink:href="https://example.com"',
    'class="red button"',
    'stroke-width="9"',
    'fill="url(https://example.com/a.svg#b)"',
    'fill="&#117;rl(//example.com#b)"',
    'clip-path="url( \'//example.com#b\' )"',
    'marker-end="url(other.svg#b)"',
    'opacity="url(#a) url(//example.com)"',
    'id="a) url(b"',
    'x="https://example.com"',
    'id="https://example.com"',
    'transform="url(a.svg)"',
    'clip-path="\\75rl(//example.com#b)"',
    'clip-path="u\\72 l(//example.com#b)"',
    'clip-path="&#92;75rl(//example.com#b)"',
    'marker-start="\\75rl(//example.com#b)"',
    'marker-mid="src(\'//example.com#b\')"',
    'marker-end="var(--host-marker)"',
    'clip-path="circle(50%)"',
    'fill="\\75rl(//example.com#b)"',
    'transform="\\75rl(//example.com#b)"',
  ])('Under the attribute %s, the parser must remove only the attribute', attribute => {
    expect(parseContent(`<path ${attribute} d="M0 0h10" />`)).toEqual(parseContent(shape));
  });

  it.each([
    'd="M1.5-2e-3,4a1 1 0 0 1 5 5z"',
    'points="0,0 10,5\n 20,-5"',
    'transform="translate(10 -5) rotate(45, 1, 2)"',
    'preserveAspectRatio="xMidYMid meet"',
    'text-anchor="middle"',
    'r="50%"',
    'id="그림-1:a"',
    'marker-end="none"',
    'clip-path="none"',
  ])('Under the attribute %s, the parser must keep the value', attribute => {
    const [, name, value] = attribute.match(/^([\w-]+)="([\s\S]*)"$/) ?? [];

    expect(parseContent(`<path ${attribute} />`)).toEqual([
      expect.objectContaining({ attributes: { [name]: value } }),
    ]);
  });

  it('Under color values, the parser must keep them on shapes and remove them from text', () => {
    expect(
      parseContent(
        '<rect fill="#abc" stroke="rgb(1 2 3 / 50%)" />',
        '<circle fill="url(\'#paint\')" />',
        '<text fill="red" stroke="red" opacity="0.1">A<tspan fill="red">B</tspan></text>',
      ),
    ).toEqual([
      expect.objectContaining({ attributes: { fill: '#abc', stroke: 'rgb(1 2 3 / 50%)' } }),
      expect.objectContaining({ attributes: { fill: 'url(#paint)' } }),
      expect.objectContaining({
        attributes: {},
        children: ['A', expect.objectContaining({ attributes: {} })],
      }),
    ]);
  });

  it('Under entities, the parser must decode the known ones and keep the rest as written', () => {
    expect(parseContent('<text>&#65;&#x42;&quot;&nbsp;&constructor;&#x110000;</text>')).toEqual([
      expect.objectContaining({ children: ['AB"&nbsp;&constructor;&#x110000;'] }),
    ]);
  });

  it.each([
    ['a note that ends with ">"', ['</svg>', 'note: Direction ->'], 'Direction ->'],
    ['a note that looks like a tag', ['</svg>', 'note: Uses <path>'], 'Uses <path>'],
    ['a comment after the tag', ['</svg> <!-- end -->', 'note: Below'], 'Below'],
  ])('Under %s, the parser must end the drawing at its closing tag', (_, ending, note) => {
    expect(parseOk('svg', 'title: A', '<svg viewBox="0 0 1 1">', shape, ...ending)).toMatchObject({
      note,
    });
  });

  it('Under an unclosed svg with only a note after it, the parser must report it', () => {
    expect(parseDataBlock('svg', lines('<svg viewBox="0 0 1 1">', shape, 'note: A ->'))).toEqual({
      errors: [{ line: 1, message: '<svg> is never closed' }],
      ok: false,
    });
  });

  it('Under a file header before the tag, the parser must skip it', () => {
    expect(
      parseErrors(
        'svg',
        'title: A',
        '<?xml version="1.0"?>',
        '<!DOCTYPE svg>',
        ...drawing(shape).slice(1),
      ),
    ).toEqual([]);
  });

  it('Under a fence that stays code, validateDataBlocks must report it, and xml must pass', () => {
    const code = `<svg viewBox="0 0 1 1">${shape}</svg>`;

    expect(validateDataBlocks(lines('Text', '```svg', code, '```'))).toEqual([
      expect.objectContaining({ language: 'svg', line: 3 }),
    ]);
    expect(validateDataBlocks(lines('```xml', code, '```'))).toEqual([]);
  });
});

describe('validateDataBlocks', () => {
  it('Under broken blocks, validateDataBlocks must report lines of the whole document', () => {
    const markdown = lines(
      '# Title',
      '```steps',
      '1. A',
      '3. B',
      '```',
      ':::toggle More',
      '```flow',
      'A -> B',
      '```',
      '~~~flow',
      'A -> -> B',
      '~~~',
      ':::',
    );

    expect(validateDataBlocks(markdown).map(({ language, line }) => `${language}:${line}`)).toEqual(
      ['steps:4', 'flow:11'],
    );
  });

  it.each([
    ['a quote', ['> ```steps', '> 1. A', '> 3. B', '> ```'], [3]],
    ['a list item', ['- ```steps', '  1. A', '  3. B', '  ```'], [3]],
    [
      'a body line that only looks like a closing fence',
      ['```steps', '1. A', '2. B', '```js', '```'],
      [4],
    ],
    ['a blank first line', ['```steps', '', '1. A', '3. B', '```'], [4]],
    ['no closing fence', ['```steps', '1. A', '3. B'], [3]],
  ])('Under %s, validateDataBlocks must report the document line', (_, markdown, expected) => {
    expect(validateDataBlocks(lines(...markdown)).map(({ line }) => line)).toEqual(expected);
  });

  it.each([
    ['indented code', ['Text', '', '    ```steps', '    oops', '    ```']],
    ['a backtick in the info string', ['```steps `x`', 'oops']],
  ])('Under %s, validateDataBlocks must ignore text that is not a fence', (_, markdown) => {
    expect(validateDataBlocks(lines(...markdown))).toEqual([]);
  });

  it('Under a block quoted inside a longer fence, validateDataBlocks must ignore it', () => {
    expect(validateDataBlocks(lines('````md', '```steps', 'oops', '```', '````'))).toEqual([]);
  });

  it('Under the syntax guide, every example must parse and every block type must have one', () => {
    const languages = Array.from(
      DATA_BLOCK_SYNTAX_GUIDE.matchAll(/^```([a-z]+)$/gm),
      match => match[1],
    );

    expect(validateDataBlocks(DATA_BLOCK_SYNTAX_GUIDE)).toEqual([]);
    expect(new Set(languages)).toEqual(new Set(DATA_BLOCK_LANGUAGES));
  });
});
