<script setup lang="ts">
import { formatRate, type RangeStats } from '@/utils/helper';

defineProps<{
  fromCurrency: string;
  toCurrency: string;
  stats: RangeStats | null;
}>();
</script>

<template>
  <div class="glass flex flex-1 flex-col gap-5 p-6">
    <div class="flex items-center justify-between">
      <div>
        <h3 class="text-lg font-semibold tracking-tight">5-Year Range</h3>
        <p class="mt-1 text-sm text-sky-200/80">
          {{ fromCurrency }} to {{ toCurrency }}
        </p>
      </div>
      <div class="grip" aria-hidden="true"></div>
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div class="stat-tile">
        <p class="text-xs text-white/45">Highest</p>
        <p class="mt-1 text-xl font-semibold tabular-nums">
          {{ formatRate(stats?.high) }}
        </p>
      </div>
      <div class="stat-tile">
        <p class="text-xs text-white/45">Lowest</p>
        <p class="mt-1 text-xl font-semibold tabular-nums">
          {{ formatRate(stats?.low) }}
        </p>
      </div>
      <div class="stat-tile">
        <p class="text-xs text-white/45">Average</p>
        <p class="mt-1 text-xl font-semibold tabular-nums">
          {{ formatRate(stats?.avg) }}
        </p>
      </div>
      <div class="stat-tile">
        <p class="text-xs text-white/45">Latest</p>
        <p class="mt-1 text-xl font-semibold tabular-nums">
          {{ formatRate(stats?.last) }}
        </p>
      </div>
    </div>

    <div class="mt-auto">
      <div class="mb-2 flex justify-between text-xs text-white/45">
        <span>Low</span>
        <span>Where today sits in the range</span>
        <span>High</span>
      </div>
      <div class="range-track">
        <div
          class="range-thumb"
          :style="{ left: `${stats ? stats.position : 50}%` }"
        ></div>
      </div>
    </div>
  </div>
</template>