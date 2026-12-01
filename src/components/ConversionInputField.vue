<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  currencies: { symbol: string; country: string }[];
  currentCurrency: string;
  amount: string;
  label: "From" | "To";
}>();

const emit = defineEmits(["update:amount", "update:currentCurrency"]);

const selectedCurrency = computed({
  get: () => props.currentCurrency,
  set: (val) => emit("update:currentCurrency", val),
});

// UI only: show the full currency name under the amount
const countryName = computed(
  () =>
    props.currencies.find((c) => c.symbol === props.currentCurrency)?.country ??
    "",
);
</script>

<template>
  <!-- data-swapy-no-drag: lets people type and use the dropdown without starting a drag -->
  <div
    data-swapy-no-drag
    class="field group cursor-auto rounded-3xl border border-white/10 bg-white/[0.05] p-5 transition-colors duration-300 hover:bg-white/[0.08] focus-within:border-white/30 focus-within:bg-white/[0.09]"
  >
    <div class="mb-2 flex items-center justify-between gap-3">
      <span class="text-sm font-medium text-white/50">
        {{ props.label }}
      </span>

      <div class="relative">
        <select
          v-model="selectedCurrency"
          class="max-w-40 cursor-pointer truncate rounded-full border border-white/15 bg-white/10 py-1.5 pr-8 pl-3.5 text-sm font-semibold text-white outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-sky-300/60"
        >
          <option
            v-for="c in currencies"
            :key="c.symbol"
            :value="c.symbol"
            class="bg-[#12162A] text-white"
          >
            {{ c.symbol }}
          </option>
        </select>
        <svg
          class="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-white/60"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    </div>

    <input
      type="number"
      :value="amount"
      @input="$emit('update:amount', ($event.target as HTMLInputElement).value)"
      class="amount-input w-full border-none bg-transparent text-4xl font-semibold tracking-tight text-white tabular-nums outline-none placeholder:text-white/20"
      placeholder="0.00"
    />

    <p class="mt-1 truncate text-xs text-white/40">
      {{ countryName || "Select a currency" }}
    </p>
  </div>
</template>

<style scoped>
.amount-input::-webkit-outer-spin-button,
.amount-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.amount-input[type="number"] {
  -moz-appearance: textfield;
  appearance: textfield;
}

select {
  appearance: none;
  -webkit-appearance: none;
}
</style>