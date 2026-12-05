// What a member types as an amount, for the forms of documents, loans and the
// treasury.

/**
 * The amount as the API reads it: « 1 234,50 » becomes "1234.50" (a space of
 * any kind, the non-breaking ones included, is a `\s`). A text that is not a
 * number goes as it is: the API tells what is wrong with it.
 */
export function amountInput(text: string): string | null {
  const amount = text.replace(/[\s€]/g, '').replace(',', '.')
  return amount === '' ? null : amount
}

/** An amount of the API as its field shows it: "150.00" becomes « 150,00 ». */
export function amountField(amount: string): string {
  return amount.replace('.', ',')
}

/**
 * The VAT rates of what the committee buys, in thousandths, to type an amount
 * excluding VAT: the treasury and the stock keep it including VAT (D16), as
 * the committee does not recover VAT.
 */
export const VAT_RATES = { reduced: 55, intermediate: 100, standard: 200 } as const

export type VatRate = keyof typeof VAT_RATES

// An amount as `amountInput` gives it, to the ten-thousandth at most.
const PLAIN_AMOUNT = /^(\d+)(?:\.(\d{1,4}))?$/

/**
 * The amount including VAT of an amount typed excluding it, as its field shows
 * it: « 12 » at the standard 20 % becomes « 14,40 ». Rounded half up to `decimals`, in whole
 * numbers so that no float rounds it wrong. A text that is not an amount goes
 * as it is: the API tells what is wrong with it.
 */
export function inclVat(text: string, rate: VatRate, decimals: 2 | 4 = 2): string {
  const amount = amountInput(text)
  const match = amount === null ? null : PLAIN_AMOUNT.exec(amount)
  if (!match) return text
  // In ten-millionths: ten-thousandths of the amount by thousandths of the rate.
  const excluding = Number(match[1]) * 10_000 + Number((match[2] ?? '').padEnd(4, '0'))
  const including = excluding * (1000 + VAT_RATES[rate])
  const step = 10 ** (7 - decimals)
  const remainder = including % step
  const units = (including - remainder) / step + (remainder * 2 >= step ? 1 : 0)
  const digits = String(units).padStart(decimals + 1, '0')
  return `${digits.slice(0, -decimals)},${digits.slice(-decimals)}`
}
