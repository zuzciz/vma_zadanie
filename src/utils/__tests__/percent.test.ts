import { calcPercentages } from '../percent';

describe('U5 calcPercentages', () => {
  it('počíta percentá', () => {
    expect(calcPercentages([6000, 3000, 1000])).toEqual([60, 30, 10]);
    expect(calcPercentages([1000, 1000, 1000])).toEqual([33, 33, 33]);
    expect(calcPercentages([])).toEqual([]);
  });
});
