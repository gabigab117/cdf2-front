import { describe, expect, it } from 'vitest'

describe('amountInput', () => {
  it('reads an amount the French way, and no amount for an empty text', () => {
    expect(amountInput('380,00')).toBe('380.00')
    expect(amountInput('1 260,00 €')).toBe('1260.00')
    expect(amountInput('  ')).toBeNull()
  })
})

describe('amountField', () => {
  it('writes an amount of the API as its field shows it', () => {
    expect(amountField('150.00')).toBe('150,00')
    expect(amountField('1260.50')).toBe('1260,50')
  })
})

describe('inclVat', () => {
  it('gives the amount including VAT of an amount typed excluding it, rounded half up', () => {
    expect(inclVat('12', 'standard')).toBe('14,40')
    expect(inclVat('10,55', 'reduced')).toBe('11,13')
    expect(inclVat('1 000,10 €', 'intermediate')).toBe('1100,11')
    expect(inclVat('0,05', 'intermediate')).toBe('0,06')
  })

  it('keeps four decimals for a unit cost', () => {
    expect(inclVat('0,4567', 'reduced', 4)).toBe('0,4818')
  })

  it('lets a text that is not an amount go as it is', () => {
    expect(inclVat('', 'standard')).toBe('')
    expect(inclVat('douze', 'standard')).toBe('douze')
    expect(inclVat('-3', 'standard')).toBe('-3')
  })
})
