<script setup lang="ts">
import { computed } from "vue";

import { formatNumber, formatRate, type Sparkline } from "@/utils/helper";

const props = defineProps<{
  fromCurrency: string;
  toCurrency: string;
  rate: number | null;
  /** % change over the fetched history, null while loading */
  change: number | null;
  sparkline: Sparkline;
}>();

const inverseRate = computed(() => (props.rate ? 1 / props.rate : null));
</script>

<template>
  <div class="glass flex flex-1 flex-col gap-5 p-6">
    <div class="flex items-center justify-between">
      <h3 class="text-lg font-semibold tracking-tight">Rate Snapshot</h3>
      <div class="grip" aria-hidden="true"></div>
    </div>

    <div>
      <p class="text-sm text-white/50">1 {{ fromCurrency }} is worth</p>
      <p class="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
        {{ formatRate(rate) }}
        <span class="text-xl font-medium text-white/50">{{ toCurrency }}</span>
      </p>
      <p class="mt-2 text-sm text-white/45 tabular-nums">
        1 {{ toCurrency }} = {{ formatRate(inverseRate) }} {{ fromCurrency }}
      </p>
    </div>

    <div
      v-if="change !== null"
      class="w-fit rounded-full border px-3 py-1 text-xs font-medium tabular-nums"
      :class="
        change >= 0
          ? 'border-emerald-300/25 bg-emerald-300/10 text-emerald-200'
          : 'border-rose-300/25 bg-rose-300/10 text-rose-200'
      "
    >
      {{ change >= 0 ? "Up" : "Down" }}
      {{ formatNumber(Math.abs(change), 1) }}% over 5 years
    </div>

    <div class="mt-auto">
      <svg
        class="h-20 w-full"
        viewBox="0 0 200 56"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#7DD3FC" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path :d="sparkline.area" fill="url(#sparkFill)" />
        <path
          :d="sparkline.line"
          fill="none"
          stroke="#A5D8FF"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      <p class="mt-2 text-xs text-white/40">Last 36 months</p>
    </div>
  </div>
</template>