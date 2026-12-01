<script setup lang="ts">
// The Chart.js instance is created by LandingView, which looks the canvas up
// by id (#historyChart). This widget only renders the card and the canvas.
defineProps<{
  fromCurrency: string;
  toCurrency: string;
}>();
</script>

<template>
  <div class="glass flex h-full flex-1 flex-col p-6 md:p-8">
    <div class="mb-6 flex items-start justify-between">
      <div>
        <h3 class="text-lg font-semibold tracking-tight">Historical Data</h3>
        <p class="mt-1 text-sm text-sky-200/80">
          {{ fromCurrency }} to {{ toCurrency }}
        </p>
      </div>

      <div class="flex items-center gap-4">
        <div
          class="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/80"
        >
          Past 5 years
        </div>
        <div class="grip" aria-hidden="true"></div>
      </div>
    </div>

    <div
      class="relative min-h-[300px] w-full min-w-0 grow rounded-3xl border border-white/10 bg-black/20 p-4"
    >
      <canvas id="historyChart"></canvas>
    </div>
  </div>
</template>