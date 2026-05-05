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
</script>

<template>
  <div
    class="p-5 transition-all border border-slate-700/50 rounded-3xl bg-[#1F2637] hover:border-indigo-500/30 group"
  >
    <div class="flex items-center justify-between gap-4 mb-4">
      <span class="text-xs font-black tracking-widest uppercase text-slate-500">
        {{ props.label }}
      </span>
      <!-- Added max-width and truncate to prevent overflow -->
      <select
        v-model="selectedCurrency"
        class="max-w-[150px] truncate pb-1 font-bold transition-all bg-transparent border-b outline-none cursor-pointer text-indigo-400 border-indigo-500/20 hover:border-indigo-400"
      >
        <option
          v-for="c in currencies"
          :key="c.symbol"
          :value="c.symbol"
          class="bg-[#161B29] text-white"
        >
          {{ c.symbol }}
        </option>
      </select>
    </div>

    <!-- Enhanced input visual: Added background and border to signify it's an input -->
    <div
      class="relative flex items-center px-4 py-3 border rounded-2xl bg-[#0B0F1A]/50 border-slate-700/50 group-hover:border-indigo-500/20 transition-colors"
    >
      <input
        type="number"
        :value="amount"
        @input="
          $emit('update:amount', ($event.target as HTMLInputElement).value)
        "
        class="w-full text-2xl font-bold bg-transparent border-none outline-none text-slate-100 placeholder:text-slate-700"
        placeholder="0.00"
      />
    </div>
  </div>
</template>
