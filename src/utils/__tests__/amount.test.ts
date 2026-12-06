import { formatAmount, parseAmount } from '../amount';

describe('U1 parseAmount', () => {
  it.each([
    ['12,50', 1250],
    ['12.5', 1250],
    ['7', 700],
  ])('prijme %s', (input, cents) => {
    expect(parseAmount(input)).toEqual({ ok: true, cents });
  });

  it.each([
    ['', 'Zadaj sumu'],
    ['0', 'Suma musí byť väčšia ako 0'],
    ['-3', 'Suma musí byť väčšia ako 0'],
    ['10,555', 'Suma môže mať najviac dve desatinné miesta'],
    ['abc', 'Zadaj sumu'],
  ])('odmietne "%s"', (input, error) => {
    expect(parseAmount(input)).toEqual({ ok: false, error });
  });
});

describe('U2 formatAmount', () => {
  it.each([
    [1250, '12,50 €'],
    [5, '0,05 €'],
    [0, '0,00 €'],
  ])('%d -> %s', (cents, text) => {
    expect(formatAmount(cents)).toBe(text);
  });
});
