<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  currencies: { symbol: string; country: string }[];
  currentCurrency: string;
  amount: string;
  label: "From" | "To";
}>();

const emit = defineEmits(["update:amount", "update:currency"]);

const selectedCurrency = computed({
  get: () => props.currentCurrency,
  set: (val) => emit("update:currency", val),
});
</script>

<template>
  <div
    class="p-6 transition-colors border border-slate-700 rounded-xl bg-[#334155] hover:border-amber-500/50"
  >
    <div class="flex items-center justify-between mb-3">
      <span
        class="text-xs font-semibold tracking-wider uppercase text-slate-400"
      >
        {{ props.label }}
      </span>
      <select
        v-model="selectedCurrency"
        class="pb-1 font-bold transition-all bg-transparent border-b outline-none cursor-pointer text-amber-400 border-amber-500/30 hover:border-amber-400"
      >
        <option
          v-for="c in currencies"
          :key="c.symbol"
          :value="c.symbol"
          class="bg-[#1e293b] text-white"
        >
          {{ c.symbol }} - {{ c.country }}
        </option>
      </select>
    </div>
    <input
      type="number"
      :value="amount"
      @input="$emit('update:amount', ($event.target as HTMLInputElement).value)"
      class="w-full text-3xl font-medium bg-transparent border-none outline-none text-slate-100"
      placeholder="0.00"
    />
  </div>
</template>
