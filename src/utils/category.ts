export const ERR_CATEGORY_EMPTY = 'Zadaj názov kategórie';
export const ERR_CATEGORY_DUPLICATE = 'Kategória už existuje';

export type ValidateCategoryNameResult = { ok: true; name: string } | { ok: false; error: string };

/**
 * Oreže medzery, skontroluje prázdny a duplicitný názov (bez ohľadu na veľkosť písmen,
 * `toLocaleLowerCase('sk')`). `existing` sú názvy existujúcich kategórií.
 */
export function validateCategoryName(name: string, existing: string[]): ValidateCategoryNameResult {
  const trimmed = name.trim();
  if (trimmed === '') return { ok: false, error: ERR_CATEGORY_EMPTY };
  const key = trimmed.toLocaleLowerCase('sk');
  if (existing.some((e) => e.trim().toLocaleLowerCase('sk') === key)) {
    return { ok: false, error: ERR_CATEGORY_DUPLICATE };
  }
  return { ok: true, name: trimmed };
}
