export const ERR_AMOUNT_REQUIRED = 'Zadaj sumu';
export const ERR_AMOUNT_NOT_POSITIVE = 'Suma musí byť väčšia ako 0';
export const ERR_AMOUNT_DECIMALS = 'Suma môže mať najviac dve desatinné miesta';

export type ParseAmountResult = { ok: true; cents: number } | { ok: false; error: string };

/**
 * Prevedie text zadaný v eurách na centy. Prijme čiarku aj bodku.
 * Pri neplatnej sume vráti { ok: false, error } so slovenskou hláškou.
 */
export function parseAmount(text: string): ParseAmountResult {
  const t = text.trim();
  if (t === '') return { ok: false, error: ERR_AMOUNT_REQUIRED };

  const m = /^(-)?(\d+)(?:[.,](\d*))?$/.exec(t);
  if (!m) return { ok: false, error: ERR_AMOUNT_REQUIRED };

  const negative = m[1] === '-';
  const whole = m[2];
  const frac = m[3] ?? '';
  if (frac.length > 2) {
    return { ok: false, error: ERR_AMOUNT_DECIMALS };
  }
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  if (negative || cents <= 0) return { ok: false, error: ERR_AMOUNT_NOT_POSITIVE };
  return { ok: true, cents };
}

/** Prevedie centy na text v eurách (1250 -> "12,50 €"). */
export function formatAmount(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const euros = Math.floor(abs / 100);
  const rest = String(abs % 100).padStart(2, '0');
  return `${sign}${euros},${rest} €`;
}
