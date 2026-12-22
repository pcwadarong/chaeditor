import React, { type CSSProperties } from 'react';

import type {
  SequenceBlock,
  SequenceMessage,
  SequenceNote,
} from '@/entities/editor-core/model/data-blocks/types';
import { NumberBadge } from '@/shared/ui/markdown/data-blocks/number-badge';
import {
  sequenceActorClass,
  sequenceActorsClass,
  sequenceArrowClass,
  sequenceLabelClass,
  sequenceLifelineClass,
  sequenceLifelinesClass,
  sequenceListClass,
  sequenceMessageClass,
  sequenceNoteClass,
  sequenceNoteLineClass,
  sequenceRootClass,
  sequenceRouteClass,
  sequenceStageClass,
  sequenceStepClass,
  sequenceStepNumberClass,
} from '@/shared/ui/markdown/data-blocks/sequence-block.panda';

/**
 * Places an arrow between two lifelines on the shared column grid.
 */
const getMessagePlacement = (fromIndex: number, toIndex: number) => {
  const start = Math.min(fromIndex, toIndex);
  const end = Math.max(fromIndex, toIndex);

  return {
    '--data-block-from': start + 1,
    '--data-block-inset': `${50 / (end - start + 1)}%`,
    '--data-block-to': end + 2,
  } as CSSProperties;
};

const SequenceMessageView = ({
  actors,
  message: { from, isFocus, isResponse, label, to },
}: {
  actors: string[];
  message: SequenceMessage;
}) => {
  const fromIndex = actors.indexOf(from);
  const toIndex = actors.indexOf(to);

  return (
    <div className={sequenceMessageClass} style={getMessagePlacement(fromIndex, toIndex)}>
      <p className={sequenceRouteClass}>{`${from} ${isResponse ? '⇢' : '→'} ${to}`}</p>
      <p className={sequenceLabelClass} data-focus={isFocus || undefined}>
        {label}
      </p>
      <span
        aria-hidden
        className={sequenceArrowClass}
        data-direction={fromIndex < toIndex ? 'right' : 'left'}
        data-focus={isFocus || undefined}
        data-response={isResponse || undefined}
      />
    </div>
  );
};

const SequenceNoteView = ({
  actors,
  note: { actor, lines },
}: {
  actors: string[];
  note: SequenceNote;
}) => (
  <div
    className={sequenceNoteClass}
    data-focus={lines.some(line => line.isFocus) || undefined}
    style={{ '--data-block-from': actors.indexOf(actor) + 1 } as CSSProperties}
  >
    <p className={sequenceRouteClass}>{actor}</p>
    {lines.map(({ isFocus, text }, index) => (
      <p className={sequenceNoteLineClass} data-focus={isFocus || undefined} key={index}>
        {text}
      </p>
    ))}
  </div>
);

/**
 * Renders who sends what to whom. Wide figures draw lifelines and arrows, narrow ones a list.
 */
export const SequenceBlockView = ({ block: { actors, steps } }: { block: SequenceBlock }) => (
  <div
    className={sequenceRootClass}
    style={{ '--data-block-columns': actors.length } as CSSProperties}
  >
    <div aria-hidden className={sequenceActorsClass}>
      {actors.map(actor => (
        <span className={sequenceActorClass} key={actor}>
          {actor}
        </span>
      ))}
    </div>
    <div className={sequenceStageClass}>
      <div aria-hidden className={sequenceLifelinesClass}>
        {actors.map(actor => (
          <span className={sequenceLifelineClass} key={actor} />
        ))}
      </div>
      <ol className={sequenceListClass} role="list">
        {steps.map((step, index) => (
          <li className={sequenceStepClass} key={index}>
            <span className={sequenceStepNumberClass}>
              <NumberBadge
                isFocus={
                  step.type === 'message' ? step.isFocus : step.lines.some(line => line.isFocus)
                }
                number={index + 1}
              />
            </span>
            {step.type === 'message' ? (
              <SequenceMessageView actors={actors} message={step} />
            ) : (
              <SequenceNoteView actors={actors} note={step} />
            )}
          </li>
        ))}
      </ol>
    </div>
  </div>
);
