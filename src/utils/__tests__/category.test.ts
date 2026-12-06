import { validateCategoryName } from '../category';

describe('U6 validateCategoryName', () => {
  it('prázdny názov', () => {
    expect(validateCategoryName('   ', ['Vybavenie'])).toEqual({ ok: false, error: 'Zadaj názov kategórie' });
  });
  it('duplicita bez ohľadu na veľkosť písmen', () => {
    expect(validateCategoryName('Vybavenie', ['vybavenie'])).toEqual({ ok: false, error: 'Kategória už existuje' });
  });
  it('platný názov sa oreže', () => {
    expect(validateCategoryName('  Masáže  ', ['vybavenie'])).toEqual({ ok: true, name: 'Masáže' });
  });
});
