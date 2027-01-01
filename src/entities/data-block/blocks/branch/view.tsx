import React from 'react';

import type { BranchBlock } from '@/entities/data-block/blocks/branch/definition';
import {
  branchAnswerClass,
  branchAnswersClass,
  branchChipClass,
  branchListClass,
  branchNextClass,
  branchQuestionClass,
  branchQuestionTextClass,
  branchScreenReaderClass,
} from '@/entities/data-block/blocks/branch/view.panda';
import { NumberBadge } from '@/entities/data-block/ui/number-badge';
import { NumberedItemText } from '@/entities/data-block/ui/numbered-item-text';

/**
 * Points at the next question by its number, because a block has no words of its own to translate.
 */
const NextQuestion = ({ number, text }: { number: number; text: string }) => (
  <p className={branchNextClass}>
    <svg
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 16 16"
    >
      <path d="M8 2v12M4 10l4 4 4-4" />
    </svg>
    <span aria-hidden>{number}</span>
    <span className={branchScreenReaderClass}>{`→ ${number}. ${text}`}</span>
  </p>
);

/**
 * Renders questions from top to bottom, each with its answers and where they lead.
 */
export const BranchBlockView = ({ block: { questions } }: { block: BranchBlock }) => (
  <ol className={branchListClass} role="list">
    {questions.map(({ answers, text }, index) => (
      <li className={branchQuestionClass} key={index}>
        <NumberBadge isFocus={false} number={index + 1} />
        <div>
          <p className={branchQuestionTextClass}>{text}</p>
          <ul className={branchAnswersClass} role="list">
            {answers.map(({ isFocus, label, result }, answerIndex) => (
              <li className={branchAnswerClass} key={answerIndex}>
                <span className={branchChipClass} data-focus={isFocus || undefined}>
                  {label}
                </span>
                {result ? (
                  <NumberedItemText item={result} />
                ) : (
                  <NextQuestion number={index + 2} text={questions[index + 1].text} />
                )}
              </li>
            ))}
          </ul>
        </div>
      </li>
    ))}
  </ol>
);
