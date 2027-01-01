import fs from 'node:fs';
import path from 'node:path';

import { render } from '@testing-library/react';
import React from 'react';

import { Button } from '@/shared/ui/button/button';
import { Input } from '@/shared/ui/input/input';
import { Popover } from '@/shared/ui/popover/popover';
import { Textarea } from '@/shared/ui/textarea/textarea';

const stylesheet = fs.readFileSync(path.resolve('styled-system/styles.css'), 'utf8');

/**
 * Finds the rule of a generated class. Class names keep their special characters escaped in CSS.
 */
const hasRule = (className: string) =>
  stylesheet.includes(`.${className.replace(/[^\w-]/g, character => `\\${character}`)}`);

describe('Disabled primitives', () => {
  it.each([
    ['Button', <Button disabled key="button" />, 'disabled:op_0.48'],
    ['Input', <Input disabled key="input" />, 'disabled:op_0.56'],
    ['Textarea', <Textarea disabled key="textarea" />, 'disabled:op_0.56'],
  ])(
    'Under disabled state, %s must use only classes that the stylesheet defines',
    (_, element, opacityClass) => {
      const { container } = render(element);
      const disabledClasses = (container.firstElementChild?.className ?? '')
        .split(' ')
        .filter(className => /disabled/.test(className));

      expect(disabledClasses).toContain(opacityClass);
      expect(disabledClasses.filter(className => !hasRule(className))).toEqual([]);
    },
  );
});

/**
 * Returns the classes of an element that apply in one state, and those without a rule.
 */
const getStateClasses = (element: Element | null, state: string) => {
  const classes = (element?.className ?? '').split(' ').filter(name => name.startsWith(state));

  return { classes, missing: classes.filter(className => !hasRule(className)) };
};

describe('Focused and hovered primitives', () => {
  it.each([
    ['Button', <Button key="button" />],
    ['Input', <Input key="input" />],
    ['Textarea', <Textarea key="textarea" />],
  ])('Under keyboard focus, %s must use only classes that the stylesheet defines', (_, element) => {
    const { container } = render(element);
    const { classes, missing } = getStateClasses(container.firstElementChild, 'focusVisible:');

    expect(classes).toContain('focusVisible:ring-c_focusRing');
    expect(missing).toEqual([]);
  });

  it('Under keyboard focus, the Popover trigger must use only classes that the stylesheet defines', () => {
    const { container } = render(
      <Popover label="Label" panelLabel="Panel">
        {() => null}
      </Popover>,
    );
    const { classes, missing } = getStateClasses(
      container.querySelector('button'),
      'focusVisible:',
    );

    expect(classes).toEqual(
      expect.arrayContaining(['focusVisible:ring-c_focusRing', 'focusVisible:c_primary']),
    );
    expect(missing).toEqual([]);
  });

  it('Under hover, the primary Button must use only classes that the stylesheet defines', () => {
    const { container } = render(<Button tone="primary" variant="solid" />);
    const { classes, missing } = getStateClasses(container.firstElementChild, 'hover:');

    expect(classes).toContain('hover:bg_primaryHover');
    expect(missing).toEqual([]);
  });

  it.each([
    ['focus-ring', '--colors-focus-ring'],
    ['primary-hover', '--colors-primary-hover'],
  ])('Under a host that sets only primary, %s must follow it', (name, token) => {
    const values = Array.from(stylesheet.matchAll(new RegExp(`${token}: (.+);`, 'g')), m => m[1]);

    expect(values).toHaveLength(2);
    values.forEach(value =>
      expect(value).toMatch(
        new RegExp(`^var\\(--chaeditor-color-${name}, ?var\\(--chaeditor-color-primary, ?#`),
      ),
    );
  });
});
