<script setup lang="ts">
import type { VatRate } from '~/utils/amounts'

// An amount paid, kept including VAT (D16), that a member may type excluding
// VAT with its rate, as some invoices give it: the field converts it, and tells
// what it sends.
defineOptions({ inheritAttrs: false })

// The amount including VAT, as its field shows it: what the form sends.
const amount = defineModel<string>({ default: '' })

const { label, decimals = 2, invalid = false } = defineProps<{
  /** What the amount is, for the name of its VAT choice. */
  label: string
  /** To the cent for the amount of a line, to the ten-thousandth for a unit cost. */
  decimals?: 2 | 4
  /** A value the API refused: the field shows it. */
  invalid?: boolean
}>()

type Basis = 'incl' | VatRate

const BASES: ReadonlyArray<{ value: Basis, label: string }> = [
  { value: 'incl', label: 'TTC' },
  { value: 'reduced', label: 'HT 5,5 %' },
  { value: 'intermediate', label: 'HT 10 %' },
  { value: 'standard', label: 'HT 20 %' },
]

const basis = ref<Basis>('incl')
const typed = ref(amount.value)

const converted = computed(() => (basis.value === 'incl' ? typed.value : inclVat(typed.value, basis.value, decimals)))

// The model follows what is typed; a value set from outside (a line removed
// that hands its place to the next one) is typed again as it is, including VAT.
watch(converted, (value) => {
  amount.value = value
})
watch(amount, (value) => {
  if (value === converted.value) return
  typed.value = value
  basis.value = 'incl'
})

const conversion = computed(() =>
  basis.value !== 'incl' && converted.value !== typed.value && converted.value !== '' ? `soit ${converted.value} € TTC` : undefined,
)
</script>

<template>
  <div class="flex flex-col gap-1">
    <div class="flex items-start gap-2">
      <div class="w-32">
        <UiInput
          v-bind="$attrs"
          v-model="typed"
          :invalid
        />
      </div>
      <div class="w-32">
        <UiSelect
          v-model="basis"
          :options="BASES"
          :aria-label="`TVA : ${label}`"
        />
      </div>
    </div>
    <p
      v-if="conversion"
      class="text-caption text-argent-600"
      aria-live="polite"
    >
      {{ conversion }}
    </p>
  </div>
</template>
