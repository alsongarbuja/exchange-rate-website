<script setup lang="ts">
import { computed } from "vue";

import ConversionInputField from "@/components/ConversionInputField.vue";
import { formatRate } from "@/utils/helper";

const props = defineProps<{
  currencies: { symbol: string; country: string }[];
  fromCurrency: string;
  toCurrency: string;
  fromAmount: string;
  toAmount: string;
  liveRate: number | null;
}>();

const emit = defineEmits<{
  (e: "update:fromCurrency", v: string): void;
  (e: "update:toCurrency", v: string): void;
  (e: "update:fromAmount", v: string): void;
  (e: "update:toAmount", v: string): void;
}>();

const from = computed({
  get: () => props.fromCurrency,
  set: (v) => emit("update:fromCurrency", v),
});
const to = computed({
  get: () => props.toCurrency,
  set: (v) => emit("update:toCurrency", v),
});
const fromAmt = computed({
  get: () => props.fromAmount,
  set: (v) => emit("update:fromAmount", v),
});
const toAmt = computed({
  get: () => props.toAmount,
  set: (v) => emit("update:toAmount", v),
});

function swapCurrencies() {
  const previousFrom = props.fromCurrency;
  emit("update:fromCurrency", props.toCurrency);
  emit("update:toCurrency", previousFrom);
}

// Popular pair chips (set the "To" currency)
const popularSymbols = ["EUR", "GBP", "JPY", "INR", "AUD", "CAD"];
const popularPairs = computed(() =>
  popularSymbols.filter(
    (s) =>
      s !== props.fromCurrency && props.currencies.some((c) => c.symbol === s),
  ),
);

function pickTarget(symbol: string) {
  if (symbol === props.toCurrency) return;
  to.value = symbol;
}
</script>

<template>
  <div class="glass flex flex-1 flex-col gap-5 p-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div
          class="glass-sm flex size-10 items-center justify-center rounded-2xl text-lg text-sky-200"
        >
          ⇄
        </div>
        <div>
          <h2 class="text-lg font-semibold tracking-tight">Quick Convert</h2>
          <p class="text-xs text-white/45">Type in either field</p>
        </div>
      </div>
      <div class="grip" aria-hidden="true"></div>
    </div>

    <!-- Main conversion form -->
    <div class="relative flex flex-col gap-2.5">
      <ConversionInputField
        label="From"
        v-model:currentCurrency="from"
        v-model:amount="fromAmt"
        :currencies="currencies"
      />

      <button
        type="button"
        data-swapy-no-drag
        aria-label="Swap currencies"
        class="swap-btn absolute top-1/2 left-1/2 z-10 flex size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full"
        @click="swapCurrencies"
      >
        <svg
          class="size-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M7 4v16" />
          <path d="M3 8l4-4 4 4" />
          <path d="M17 20V4" />
          <path d="M13 16l4 4 4-4" />
        </svg>
      </button>

      <ConversionInputField
        label="To"
        v-model:currentCurrency="to"
        v-model:amount="toAmt"
        :currencies="currencies"
      />
    </div>

    <!-- Rate line -->
    <div
      class="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm"
    >
      <span class="text-white/50">Exchange rate</span>
      <span class="font-medium tabular-nums">
        1 {{ fromCurrency }} = {{ formatRate(liveRate) }} {{ toCurrency }}
      </span>
    </div>

    <!-- Popular pairs -->
    <div v-if="popularPairs.length" data-swapy-no-drag class="cursor-auto">
      <p class="mb-2.5 text-xs text-white/45">Convert to</p>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="s in popularPairs"
          :key="s"
          type="button"
          class="chip"
          :class="{ 'chip-active': s === toCurrency }"
          @click="pickTarget(s)"
        >
          {{ s }}
        </button>
      </div>
    </div>
  </div>
</template>