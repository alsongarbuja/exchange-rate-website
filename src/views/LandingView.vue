<script setup lang="ts">
import Chart from "chart.js/auto";
import { createSwapy, type Swapy } from "swapy";
import { nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";

import { useCurrencyStore } from "@/stores/currencies";
import ConversionInputField from "@/components/ConversionInputField.vue";
import { debounce } from "@/utils/helper";
import { API } from "@/utils/constant";

const currentFromCurrency = ref("");
const currentToCurrency = ref("");

const fromAmount = ref("1");
const toAmount = ref("");

const isProgrammaticUpdate = ref(false);

const currencyStore = useCurrencyStore();
const { currencies } = storeToRefs(currencyStore);

const swapy = ref<Swapy | null>(null);
const container = ref<HTMLDivElement | null>();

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
  start.setFullYear(start.getFullYear() - 5);
  const startStr = start.toISOString().split("T")[0];

  try {
    const resp = await fetch(
      `${API}/rates?base=${currentFromCurrency.value}&quotes=${currentToCurrency.value}&from=${startStr}&to=${end}&group=month`,
    );
    const data = await resp.json();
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

  chartInstance.value = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: `${currentFromCurrency.value} / ${currentToCurrency.value}`,
          data: values,
          borderColor: "#818CF8",
          backgroundColor: "rgba(129, 140, 248, 0.1)",
          fill: true,
          tension: 0.4,
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          grid: { color: "rgba(71, 85, 105, 0.1)" },
          ticks: { color: "#64748b" },
        },
        x: {
          grid: { display: false },
          ticks: { color: "#64748b", maxTicksLimit: 10 },
        },
      },
    },
  });
}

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

onMounted(async () => {
  if (container.value) {
    swapy.value = createSwapy(container.value);

    // swapy.value?.onSwap((event) => {
    //   console.log("swap", event);
    // });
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
});
</script>

<template>
  <main
    class="h-screen w-screen bg-[#0B0F1A] font-sans flex items-center justify-center p-4 md:p-12 overflow-hidden"
  >
    <div
      ref="container"
      class="grid w-full h-full max-w-6xl grid-cols-1 gap-8 py-8 main-container md:grid-cols-12 max-h-200"
    >
      <!-- CONVERTER CONTAINER -->
      <div
        data-swapy-slot="converter"
        class="md:col-span-5 hover:cursor-grab active:cursor-grabbing"
      >
        <div
          data-swapy-item="converter"
          class="flex flex-col gap-2 p-6 transition-all bg-[#161B29] shadow-2xl rounded-[2.5rem] border border-slate-800/50"
        >
          <div class="flex items-center gap-1">
            <div
              class="flex items-center justify-center w-8 h-8 bg-indigo-500/20 rounded-xl"
            >
              <span class="font-bold text-indigo-400">⇄</span>
            </div>
            <h2 class="text-xl font-bold text-slate-100">Quick Convert</h2>
          </div>

          <!-- Main conversion form -->
          <div class="flex flex-col justify-center gap-4 grow">
            <ConversionInputField
              label="From"
              v-model:currentCurrency="currentFromCurrency"
              v-model:amount="fromAmount"
              :currencies="currencies"
            />

            <ConversionInputField
              label="To"
              v-model:currentCurrency="currentToCurrency"
              v-model:amount="toAmount"
              :currencies="currencies"
            />
          </div>
        </div>
      </div>

      <!-- HISTORICAL DATA CONTAINER -->
      <div
        data-swapy-slot="history-graph"
        class="md:col-span-7 hover:cursor-grab active:cursor-grabbing"
      >
        <div
          data-swapy-item="history-graph"
          class="flex flex-col h-full p-10 bg-[#161B29] shadow-2xl rounded-[2.5rem] border border-slate-800/50"
        >
          <div class="flex items-center justify-between mb-20">
            <div>
              <h3 class="text-xl font-bold text-slate-100">Historical Data</h3>
              <p class="mt-1 text-sm font-medium text-indigo-400/80">
                {{ currentFromCurrency }} to {{ currentToCurrency }}
              </p>
            </div>
            <div
              class="px-4 py-2 text-xs font-bold text-indigo-400 border bg-indigo-500/10 rounded-xl border-indigo-500/20"
            >
              5Y HISTORY
            </div>
          </div>

          <div
            class="relative w-full grow min-h-0 bg-[#0B0F1A]/30 rounded-2xl p-4"
          >
            <canvas id="historyChart"></canvas>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* Scoped styles for deep overrides */
:deep(input) {
  color: #f8fafc !important;
  /* Removed fixed font size here to let the component control it */
  background: transparent !important;
}

/* Ensure the select menu behaves inside the container */
:deep(select) {
  appearance: none;
  background-color: #1f2637;
  border: 1px solid #334155;
  color: #818cf8 !important;
  font-weight: 700;
  border-radius: 10px;
  padding: 4px 28px 4px 10px;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23818CF8' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 0.9em;
}

/* Utility to clean up number inputs */
:deep(input::-webkit-outer-spin-button),
:deep(input::-webkit-inner-spin-button) {
  -webkit-appearance: none;
  margin: 0;
}

:deep(input[type="number"]) {
  -moz-appearance: textfield;
}
</style>
