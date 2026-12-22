import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { TextBackgroundColorPopover, TextColorPopover } from '@/features/edit-markdown/formatting';

type PopoverMockProps = {
  children: React.ReactNode | ((args: { closePopover: () => void }) => React.ReactNode);
  triggerAriaLabel?: string;
  triggerContent?: React.ReactNode;
};

vi.mock('@/shared/ui/popover/popover', () => ({
  Popover: ({ children, triggerAriaLabel, triggerContent }: PopoverMockProps) => (
    <div>
      <button aria-label={triggerAriaLabel} type="button">
        {triggerContent ?? triggerAriaLabel}
      </button>
      {typeof children === 'function' ? children({ closePopover: vi.fn() }) : children}
    </div>
  ),
}));

describe('TextColorPopover', () => {
  it('Under custom labels, TextColorPopover must render the overridden trigger and option labels', () => {
    const onApply = vi.fn();

    render(
      <TextColorPopover
        labels={{
          getOptionAriaLabel: label => `${label} custom`,
          panelLabel: 'Custom text color',
          triggerAriaLabel: 'Open custom text color',
          triggerTooltip: 'Custom text color tooltip',
        }}
        onApply={onApply}
      />,
    );

    expect(screen.getByRole('button', { name: 'Open custom text color' })).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: /custom$/ })[0] as HTMLButtonElement);

    expect(onApply).toHaveBeenCalled();
  });
});

describe('TextBackgroundColorPopover', () => {
  it('Under a key sentence handler, the popover must offer the option and call only that handler', () => {
    const onApply = vi.fn();
    const onApplyKeySentence = vi.fn();

    render(
      <TextBackgroundColorPopover onApply={onApply} onApplyKeySentence={onApplyKeySentence} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Key sentence' }));

    expect(onApplyKeySentence).toHaveBeenCalledOnce();
    expect(onApply).not.toHaveBeenCalled();
  });

  it('Under a host without a key sentence handler, the popover must hide the option', () => {
    render(<TextBackgroundColorPopover onApply={vi.fn()} />);

    expect(screen.queryByRole('button', { name: 'Key sentence' })).toBeNull();
  });
});
