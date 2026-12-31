<script setup lang="ts">
import { computed } from "vue";

// The Chart.js instance is created by LandingView, which looks the canvas up
// by id (#historyChart). This widget only renders the card and the canvas.
const props = defineProps<{
  fromCurrency: string;
  toCurrency: string;
  timeline: string;
  timelines: { value: string }[];
}>();

const emit = defineEmits(["update:timeline"]);

const selectedTimeline = computed({
  get: () => props.timeline,
  set: (val) => emit("update:timeline", val),
});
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
        <select
          v-model="selectedTimeline"
          class="data-swapy-no-drag max-w-40 cursor-pointer truncate rounded-full border border-white/15 bg-white/10 py-1.5 pr-8 pl-3.5 text-sm font-semibold text-white outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-sky-300/60"
        >
          <option
            v-for="t in timelines"
            :key="t.value"
            :value="t.value"
            class="bg-[#12162A] text-white"
          >
            {{ t.value }}
          </option>
        </select>
        <!-- <div
          class="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/80"
        >
          Past {{ timeline }}
        </div> -->
        <div class="grip" aria-hidden="true"></div>
      </div>
    </div>

    <div
      class="relative min-h-75 w-full min-w-0 grow rounded-3xl border border-white/10 bg-black/20 p-4"
    >
      <canvas id="historyChart"></canvas>
    </div>
  </div>
</template>
