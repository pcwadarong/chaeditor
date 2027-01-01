import { overrideClasses } from '@/shared/lib/styles/override-classes';

describe('overrideClasses', () => {
  it.each([
    ['the same property', 'px_3 c_text', 'px_0', 'c_text px_0'],
    ['the same condition', 'hover:c_text c_text', 'hover:c_primary', 'c_text hover:c_primary'],
    ['another condition', 'c_text', 'hover:c_primary', 'c_text hover:c_primary'],
    ['an arbitrary value', 'min-h_[2.375rem] d_flex', 'min-h_9', 'd_flex min-h_9'],
    ['an arbitrary selector', '[&_li]:pl_2 pl_4', '[&_li]:pl_0', 'pl_4 [&_li]:pl_0'],
    ['a longer property name', 'bd-c_border bd-w_1px', 'bd-c_primary', 'bd-w_1px bd-c_primary'],
    ['classes of another library', 'px_3', 'px-0 host-button', 'px_3 px-0 host-button'],
  ])('Under %s, overrideClasses must let the caller win', (_, base, override, expected) => {
    expect(overrideClasses(base, override)).toBe(expected);
  });

  it.each([undefined, '', '  '])(
    'Under no caller classes (%j), overrideClasses must keep the base',
    override => {
      expect(overrideClasses('px_3 c_text', override)).toBe('px_3 c_text');
    },
  );
});
