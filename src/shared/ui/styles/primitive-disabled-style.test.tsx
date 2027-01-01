import fs from 'node:fs';
import path from 'node:path';

import { render } from '@testing-library/react';
import React from 'react';

import { Button } from '@/shared/ui/button/button';
import { Input } from '@/shared/ui/input/input';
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
