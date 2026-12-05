import { mountSuspended } from '@nuxt/test-utils/runtime'
import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import StockCostInput from '~/components/stock/CostInput.vue'

describe('the amount paid of a line', () => {
  enableAutoUnmount(afterEach)

  async function mountInput(modelValue = '') {
    return mountSuspended(StockCostInput, {
      props: {
        'modelValue': modelValue,
        'label': 'Montant payé de la ligne 1',
        'onUpdate:modelValue': (value: string) => input.setProps({ modelValue: value }),
      },
    })
  }

  let input: Awaited<ReturnType<typeof mountInput>>

  it('sends an amount typed excluding VAT including it, and says so', async () => {
    /**
     * Given an invoice that gives its lines excluding VAT
     * When a member types 12 at 20 %
     * Then the form sends 14,40, and the field tells it
     */
    input = await mountInput()
    await input.find('select').setValue('standard')
    await input.find('input').setValue('12')

    expect(input.props('modelValue')).toBe('14,40')
    expect(input.text()).toContain('soit 14,40 € TTC')
  })

  it('sends an amount typed including VAT as it is', async () => {
    input = await mountInput()
    await input.find('input').setValue('9,90')

    expect(input.props('modelValue')).toBe('9,90')
    expect(input.text()).not.toContain('soit')
  })

  it('shows an amount set from outside as it is, including VAT', async () => {
    /**
     * Given a line typed excluding VAT
     * When the line before it is removed and hands it another amount
     * Then the field shows that amount, including VAT
     */
    input = await mountInput()
    await input.find('select').setValue('standard')
    await input.find('input').setValue('12')
    await input.setProps({ modelValue: '5,00' })

    expect((input.find('input').element as HTMLInputElement).value).toBe('5,00')
    expect((input.find('select').element as HTMLSelectElement).value).toBe('incl')
    expect(input.props('modelValue')).toBe('5,00')
  })
})
