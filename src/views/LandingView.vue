<script setup lang="ts">
import Chart from "chart.js/auto";
import { createSwapy, type Swapy } from "swapy";
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";

import "@/assets/liquid-glass.css";
import { useCurrencyStore } from "@/stores/currencies";
import QuickConvertWidget from "@/components/widgets/QuickConvertWidget.vue";
import HistoryChartWidget from "@/components/widgets/HistoryChartWidget.vue";
import RateSnapshotWidget from "@/components/widgets/RateSnapshotWidget.vue";
import RangeStatsWidget from "@/components/widgets/RangeStatsWidget.vue";
import CurrencyInfoWidget from "@/components/widgets/CurrencyInfoWidget.vue";
import { debounce, type RangeStats, type Sparkline } from "@/utils/helper";
import { API } from "@/utils/constant";

const currentFromCurrency = ref("");
const currentToCurrency = ref("");
const timeline = ref("5 years");

const fromAmount = ref("1");
const toAmount = ref("");

const isProgrammaticUpdate = ref(false);

const currencyStore = useCurrencyStore();
const { currencies } = storeToRefs(currencyStore);

const TIMELINES = [
  { value: "5 years" },
  { value: "1 year" },
  { value: "month" },
];

const swapy = ref<Swapy | null>(null);
const container = ref<HTMLDivElement | null>();

const currentRates = ref<Rate[]>([]);

// Latest From -> To rate, captured from the existing /rate call (no extra requests)
const liveRate = ref<number | null>(null);

function convert(
  base: string,
  quote: string,
  amount: number,
  isOpposite: boolean = false,
) {
  fetch(`${API}/rate/${base}/${quote}`)
    .then((r) => r.json())
    .then((d) => {
      const convertedAmount = (amount * d.rate).toFixed(2);
      isProgrammaticUpdate.value = true;

      const r = Number(d.rate);
      if (r) liveRate.value = isOpposite ? 1 / r : r;

      if (!isOpposite) toAmount.value = convertedAmount;
      else fromAmount.value = convertedAmount;

      nextTick(() => {
        isProgrammaticUpdate.value = false;
      });
    });
}

const debouncedConvert = debounce(
  (b: string, q: string, a: number, isOpposite: boolean) => {
    convert(b, q, a, isOpposite);
  },
  500,
);

const chartInstance = ref<Chart | null>(null);

async function fetchHistory() {
  const end = new Date().toISOString().split("T")[0];
  const start = new Date();
  let grouping: string = "month";

  if (timeline.value === "1 year") {
    start.setFullYear(start.getFullYear() - 1);
  } else if (timeline.value === "month") {
    start.setMonth(start.getMonth() - 1);
    grouping = "week";
  } else {
    start.setFullYear(start.getFullYear() - 5);
  }

  const startStr = start.toISOString().split("T")[0];

  try {
    const resp = await fetch(
      `${API}/rates?base=${currentFromCurrency.value}&quotes=${currentToCurrency.value}&from=${startStr}&to=${end}&group=${grouping}`,
    );
    const data = await resp.json();
    currentRates.value = data;
    updateChart(data);
  } catch (err) {
    console.error("Failed to fetch history", err);
  }
}

function updateChart(rates: Rate[]) {
  const ctx = document.getElementById("historyChart") as HTMLCanvasElement;
  const labels = rates.map((item) => item.date);
  const values = rates.map((item) => item.rate);

  if (chartInstance.value) chartInstance.value.destroy();

  // Soft glowing fill under the line
  const fill = ctx.getContext("2d")?.createLinearGradient(0, 0, 0, 380);
  fill?.addColorStop(0, "rgba(125, 211, 252, 0.35)");
  fill?.addColorStop(0.6, "rgba(129, 140, 248, 0.10)");
  fill?.addColorStop(1, "rgba(129, 140, 248, 0)");

  chartInstance.value = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: `${currentFromCurrency.value} / ${currentToCurrency.value}`,
          data: values,
          borderColor: "#A5D8FF",
          borderWidth: 2.5,
          backgroundColor: fill ?? "rgba(129, 140, 248, 0.1)",
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: "#ffffff",
          pointHoverBorderColor: "#7DD3FC",
          pointHoverBorderWidth: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(20, 24, 45, 0.85)",
          borderColor: "rgba(255, 255, 255, 0.18)",
          borderWidth: 1,
          titleColor: "rgba(255,255,255,0.6)",
          bodyColor: "#ffffff",
          padding: 12,
          cornerRadius: 14,
          displayColors: false,
        },
      },
      scales: {
        y: {
          grid: { color: "rgba(255, 255, 255, 0.06)" },
          border: { display: false },
          ticks: { color: "rgba(255, 255, 255, 0.45)" },
        },
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: "rgba(255, 255, 255, 0.45)", maxTicksLimit: 10 },
        },
      },
    },
  });
}

watch([timeline], () => {
  fetchHistory();
});

watch(
  [currentFromCurrency, currentToCurrency],
  ([newFrom, newTo], [oldFrom, oldTo]) => {
    if (newFrom === oldFrom && newTo === oldTo) return;

    if (newFrom === newTo) {
      if (newFrom !== oldFrom) {
        currentToCurrency.value = oldFrom;
        return;
      }
      if (newTo !== oldTo) {
        currentFromCurrency.value = oldTo;
        return;
      }
    }

    convert(
      currentFromCurrency.value,
      currentToCurrency.value,
      +fromAmount.value,
    );
    fetchHistory();
  },
);

watch(fromAmount, (newVal, oldVal) => {
  if (isProgrammaticUpdate.value || newVal === oldVal || newVal === "") return;
  if (!isNaN(Number(newVal))) {
    debouncedConvert(
      currentFromCurrency.value,
      currentToCurrency.value,
      +fromAmount.value,
      false,
    );
  }
});

watch(toAmount, (newVal, oldVal) => {
  if (isProgrammaticUpdate.value || newVal === oldVal || newVal === "") return;
  if (!isNaN(Number(newVal))) {
    debouncedConvert(
      currentToCurrency.value,
      currentFromCurrency.value,
      +toAmount.value,
      true,
    );
  }
});

/* ------------------------------------------------------------------ */
/* Display data for the widgets (built from the history already fetched) */
/* ------------------------------------------------------------------ */

// Header clock
const now = ref(new Date());
let clockTimer: number | undefined;
const dateLabel = computed(() =>
  now.value.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }),
);
const timeLabel = computed(() =>
  now.value.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }),
);

const rateValues = computed(() =>
  currentRates.value
    .map((r) => Number(r.rate))
    .filter((n) => Number.isFinite(n)),
);

const stats = computed<RangeStats | null>(() => {
  const v = rateValues.value;
  if (!v.length) return null;
  const high = Math.max(...v);
  const low = Math.min(...v);
  const avg = v.reduce((sum, n) => sum + n, 0) / v.length;
  const first = v[0];
  const last = v[v.length - 1];
  const change = first ? ((last - first) / first) * 100 : 0;
  const position = high === low ? 50 : ((last - low) / (high - low)) * 100;
  return { high, low, avg, change, last, position };
});

const sparkline = computed<Sparkline>(() => {
  const v = rateValues.value.slice(-36);
  if (v.length < 2) return { line: "", area: "" };
  const min = Math.min(...v);
  const max = Math.max(...v);
  const span = max - min || 1;
  const points = v.map((n, i) => [
    (i / (v.length - 1)) * 200,
    52 - ((n - min) / span) * 46,
  ]);
  const line = points
    .map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
    .join(" ");
  return { line, area: `${line} L200,56 L0,56 Z` };
});

onMounted(async () => {
  clockTimer = window.setInterval(() => {
    now.value = new Date();
  }, 30000);

  if (container.value) {
    swapy.value = createSwapy(container.value);

    swapy.value?.onSwap((event) => {
      setTimeout(() => {
        if (currentRates.value.length > 0) {
          updateChart(currentRates.value);
        }
      }, 300);
    });
  }

  const response = await fetch(`${API}/currencies`);
  const data: Currency[] = await response.json();

  currentFromCurrency.value =
    data.find((d) => d.iso_code === "USD")?.iso_code || "USD";
  currentToCurrency.value =
    data.find((d) => d.iso_code === "NPR")?.iso_code || "NPR";

  currencyStore.setCurrencies(
    data.map((cs) => ({ symbol: cs.iso_code, country: cs.name })),
  );

  convert(currentFromCurrency.value, currentToCurrency.value, 1);
  fetchHistory();
});

onUnmounted(() => {
  swapy.value?.destroy();
  if (clockTimer) window.clearInterval(clockTimer);
});
</script>

<template>
  <main
    class="relative min-h-dvh w-full overflow-x-hidden bg-[#05070F] text-white antialiased [color-scheme:dark]"
  >
    <!-- AMBIENT BACKDROP: colour for the glass to refract -->
    <div
      class="pointer-events-none fixed inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <div class="blob blob-a"></div>
      <div class="blob blob-b"></div>
      <div class="blob blob-c"></div>
      <div class="blob blob-d"></div>
    </div>

    <div
      class="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 md:px-8 md:py-12"
    >
      <!-- HEADER -->
      <header
        class="flex flex-col gap-5 select-none md:flex-row md:items-center md:justify-between"
      >
        <div class="flex items-center gap-4">
          <div
            class="glass-sm flex size-14 items-center justify-center rounded-2xl"
          >
            <svg
              class="size-7 text-sky-200"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M17 3l4 4-4 4" />
              <path d="M3 7h18" />
              <path d="M7 21l-4-4 4-4" />
              <path d="M21 17H3" />
            </svg>
          </div>
          <div>
            <h1 class="text-3xl font-semibold tracking-tight md:text-4xl">
              Global Currency Exchange
            </h1>
            <p class="mt-1 text-sm text-white/50">
              {{ dateLabel }}, {{ timeLabel }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <div
            class="glass-sm flex items-center gap-2.5 rounded-full px-4 py-2 text-sm text-white/80"
          >
            <span class="live-dot"></span>
            Live rates
          </div>
          <div
            class="glass-sm flex items-center gap-2.5 rounded-full px-4 py-2 text-sm text-white/60"
          >
            <div class="grip" aria-hidden="true"></div>
            Drag panels to rearrange
          </div>
        </div>
      </header>

      <!-- WIDGET GRID -->
      <div
        ref="container"
        class="main-container grid w-full min-h-0 grid-cols-1 gap-6 md:grid-cols-12"
      >
        <!-- CONVERTER CONTAINER -->
        <div
          data-swapy-slot="converter"
          class="flex flex-col md:col-span-5 hover:cursor-grab active:cursor-grabbing"
        >
          <QuickConvertWidget
            data-swapy-item="converter"
            v-model:fromCurrency="currentFromCurrency"
            v-model:toCurrency="currentToCurrency"
            v-model:fromAmount="fromAmount"
            v-model:toAmount="toAmount"
            :currencies="currencies"
            :live-rate="liveRate"
          />
        </div>

        <!-- HISTORICAL DATA CONTAINER -->
        <div
          data-swapy-slot="history-graph"
          class="flex flex-col md:col-span-7 hover:cursor-grab active:cursor-grabbing"
        >
          <HistoryChartWidget
            data-swapy-item="history-graph"
            :from-currency="currentFromCurrency"
            :to-currency="currentToCurrency"
            v-model:timeline="timeline"
            :timelines="TIMELINES"
          />
        </div>

        <!-- RATE SNAPSHOT -->
        <div
          data-swapy-slot="rate-snapshot"
          class="flex flex-col md:col-span-4 hover:cursor-grab active:cursor-grabbing"
        >
          <RateSnapshotWidget
            data-swapy-item="rate-snapshot"
            :from-currency="currentFromCurrency"
            :to-currency="currentToCurrency"
            :rate="liveRate"
            :change="stats ? stats.change : null"
            :sparkline="sparkline"
          />
        </div>

        <!-- 5-YEAR RANGE -->
        <div
          data-swapy-slot="stats"
          class="flex flex-col md:col-span-4 hover:cursor-grab active:cursor-grabbing"
        >
          <RangeStatsWidget
            data-swapy-item="stats"
            :from-currency="currentFromCurrency"
            :to-currency="currentToCurrency"
            :stats="stats"
          />
        </div>

        <!-- CURRENCY INFO -->
        <div
          data-swapy-slot="currency-info"
          class="flex flex-col md:col-span-4 hover:cursor-grab active:cursor-grabbing"
        >
          <CurrencyInfoWidget
            data-swapy-item="currency-info"
            :from-currency="currentFromCurrency"
            :to-currency="currentToCurrency"
            :currencies="currencies"
          />
        </div>
      </div>

      <footer class="pb-2 text-center text-xs text-white/30 select-none">
        Rates are fetched live. Rearrange the panels to build your own
        workspace.
      </footer>
    </div>
  </main>
</template>

<style scoped>
/* ---------- Ambient background ----------
   Soft radial gradients instead of filter: blur(). Big blurred, animated
   layers behind backdrop-filter panels flicker and clip in Safari/WebKit. */
.blob {
  position: absolute;
  border-radius: 9999px;
  will-change: transform;
  animation: drift 28s ease-in-out infinite alternate;
}
.blob-a {
  width: 900px;
  height: 900px;
  top: -380px;
  left: -300px;
  background: radial-gradient(
    closest-side,
    rgba(79, 70, 229, 0.7),
    rgba(79, 70, 229, 0)
  );
}
.blob-b {
  width: 820px;
  height: 820px;
  top: 4%;
  right: -320px;
  background: radial-gradient(
    closest-side,
    rgba(14, 165, 233, 0.6),
    rgba(14, 165, 233, 0)
  );
  animation-delay: -8s;
}
.blob-c {
  width: 900px;
  height: 900px;
  bottom: -420px;
  left: 12%;
  background: radial-gradient(
    closest-side,
    rgba(192, 38, 211, 0.5),
    rgba(192, 38, 211, 0)
  );
  animation-delay: -15s;
}
.blob-d {
  width: 640px;
  height: 640px;
  bottom: 0;
  right: 4%;
  background: radial-gradient(
    closest-side,
    rgba(20, 184, 166, 0.45),
    rgba(20, 184, 166, 0)
  );
  animation-delay: -4s;
}

@keyframes drift {
  from {
    transform: translate3d(0, 0, 0) scale(1);
  }
  to {
    transform: translate3d(60px, 40px, 0) scale(1.12);
  }
}

@media (prefers-reduced-motion: reduce) {
  .blob {
    animation: none;
  }
}

/* ---------- Live indicator ---------- */
.live-dot {
  position: relative;
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: #34d399;
  box-shadow: 0 0 10px #34d399;
}
.live-dot::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: #34d399;
  animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
}
@keyframes ping {
  75%,
  100% {
    transform: scale(2.6);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .live-dot::after {
    animation: none;
  }
}

/* ---------- Swapy drag feedback ---------- */
[data-swapy-slot] {
  border-radius: 2rem;
  transition: background 0.2s ease;
}
[data-swapy-slot][data-swapy-highlighted] {
  background: rgba(255, 255, 255, 0.04);
  outline: 1.5px dashed rgba(255, 255, 255, 0.25);
  outline-offset: 4px;
}
[data-swapy-item][data-swapy-dragging] {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.4),
    0 40px 80px -20px rgba(0, 0, 0, 0.75);
}
</style>
