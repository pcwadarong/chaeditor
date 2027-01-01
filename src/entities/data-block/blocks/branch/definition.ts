import {
  checkLabelLength,
  parseItemText,
  readDataBlockSource,
  toParseResult,
} from '@/entities/data-block/model/read-source';
import type {
  DataBlockDefinition,
  DataBlockMeta,
  NumberedItem,
  ParseResult,
} from '@/entities/data-block/model/types';

export type BranchAnswer = {
  isFocus: boolean;
  label: string;
  /** Where the answer ends. Without it, the answer leads to the next question. */
  result?: Pick<NumberedItem, 'description' | 'title'>;
};

export type BranchBlock = DataBlockMeta & {
  questions: { answers: BranchAnswer[]; text: string }[];
  type: 'branch';
};

const MAX_QUESTIONS = 6;
const MIN_ANSWERS = 2;
const MAX_ANSWERS = 4;
const MAX_ANSWER_LENGTH = 40;
// A colon with a space ends the answer, so "09:00: Open" keeps its time.
const answerPattern = /^-\s+(.+?):(?:\s+|(?!.*:\s))(\S.*)$/;

/**
 * Parses a `branch` block: questions asked in order, where each answer gives a result or moves on
 * to the next question.
 */
const parseBranch = (body: string): ParseResult<BranchBlock> => {
  const { describeUnexpectedLine, errors, lines, meta } = readDataBlockSource({ body });
  const questions: (BranchBlock['questions'][number] & { line: number })[] = [];

  lines.forEach(({ isFocus, number, text }) => {
    const question = text.match(/^\?\s+(.+)$/)?.[1];

    if (question) {
      if (isFocus) errors.push({ line: number, message: 'only an answer can start with "!"' });
      checkLabelLength(question, number, errors);
      questions.push({ answers: [], line: number, text: question });
      return;
    }

    const [, label, content] = text.match(answerPattern) ?? [];
    const current = questions.at(-1);

    if (!current) {
      errors.push({
        line: number,
        message: describeUnexpectedLine(text, '"? Question" before the first answer'),
      });
      return;
    }

    if (!label || !content) {
      errors.push({
        line: number,
        message: describeUnexpectedLine(
          text,
          '"- answer: Result | description", "- answer: next", or "? Question"',
        ),
      });
      return;
    }

    checkLabelLength(label, number, errors, MAX_ANSWER_LENGTH);
    current.answers.push({
      isFocus,
      label,
      result:
        content.toLowerCase() === 'next'
          ? undefined
          : parseItemText({ content, errors, line: number }),
    });
  });

  if (questions.length > MAX_QUESTIONS) {
    errors.push({
      line: questions[MAX_QUESTIONS].line,
      message: `${questions.length} questions, the limit is ${MAX_QUESTIONS}`,
    });
  }

  questions.forEach(({ answers, line }, index) => {
    const isLast = index === questions.length - 1;
    const hasNext = answers.some(({ result }) => !result);

    if (answers.length < MIN_ANSWERS || answers.length > MAX_ANSWERS) {
      errors.push({
        line,
        message: `${answers.length} answers, a question needs ${MIN_ANSWERS} to ${MAX_ANSWERS}`,
      });
    } else if (isLast && hasNext) {
      errors.push({ line, message: 'the last question has no next question, write a result' });
    } else if (!isLast && !hasNext) {
      errors.push({
        line,
        message: 'no answer leads to the next question, write "next" for one of them',
      });
    }
  });

  return toParseResult(
    {
      ...meta,
      questions: questions.map(({ answers, text }) => ({ answers, text })),
      type: 'branch',
    },
    errors,
  );
};

export const branchDefinition: DataBlockDefinition<BranchBlock> = {
  language: 'branch',
  question: 'Which result do I get, depending on the situation?',
  guide: `\`\`\`branch
title: What a drooping plant needs
? Is the soil dry?
- Yes: Water it | Until water comes out below
- No: next
? Does it get sunlight?
! - No: Move it to the window | About four hours a day
- Yes: Repot it | The roots may have run out of room
\`\`\`

- \`? text\` asks a question, 1 to 6 of them. The lines under it are its answers, 2 to 4 per question.
- Each answer is \`- answer: Result | description\`. The description is optional, and the answer can be up to 40 characters.
- \`- answer: next\` moves on to the next question. Every question except the last needs at least one, and the last question cannot have it.
- It reads from top to bottom only. When paths join again or go back, write a Mermaid flowchart.`,
  parse: parseBranch,
};
