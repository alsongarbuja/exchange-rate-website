<script setup lang="ts">
import { onMounted, ref } from "vue";
import { storeToRefs } from "pinia";

import { useCurrencyStore } from "@/stores/currencies";

const currentLeft = ref("");
const currentRight = ref("");

const leftValue = ref("10");
const rightValue = ref("");

const currencyStore = useCurrencyStore();
const { currencies } = storeToRefs(currencyStore);

function convert(from: string, to: string, amount: number) {
  fetch(`https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`)
    .then((resp) => resp.json())
    .then((data) => {
      const convertedAmount = (amount * data.rates[to]).toFixed(2);
      rightValue.value = convertedAmount;
    });
}

onMounted(async () => {
  const response = await fetch("https://api.frankfurter.dev/v1/currencies");
  const data = await response.json();

  const currencySymbols = Object.keys(data);

  currentLeft.value = currencySymbols[0];
  currentRight.value = currencySymbols[1];

  currencyStore.setCurrencies(
    currencySymbols.map((cs) => ({ symbol: cs, country: data[cs] }))
  );
});
</script>

<template>
  <main
    class="flex flex-col items-center justify-center w-screen h-screen text-white bg-primary"
  >
    <div class="p-8 rounded-md shadow-md w-fit h-fit bg-secondary">
      <h4>Exchange Money</h4>
      <div class="flex items-center gap-4">
        <div>
          <div class="flex py-4 overflow-hidden select-none">
            <button
              v-for="(c, index) in currencyStore.getStartingCurrencies()"
              class="flex items-center justify-center h-10 px-2 py-4 border border-gray-400"
              :class="{
                'bg-tag': currentLeft === c.symbol,
                'rounded-l-md': index === 0,
              }"
              @click="currentLeft = c.symbol"
            >
              {{ c.symbol }}
            </button>
            <button
              type="button"
              class="h-10 px-1 border border-white rounded-r-md bg-primary"
            >
              <span class="inline-block rotate-90">&blacktriangleright;</span>
            </button>
          </div>
          <label>
            <input type="number" class="exchange-input" v-model="leftValue" />
          </label>
        </div>
        <span>&LeftArrowRightArrow;</span>
        <div>
          <div class="flex py-2 overflow-hidden select-none">
            <button
              v-for="(c, index) in currencyStore.getStartingCurrencies()"
              class="flex items-center justify-center h-10 px-2 border border-gray-400"
              :class="{
                'bg-tag': currentRight === c.symbol,
                'rounded-l-md': index === 0,
              }"
              @click="currentRight = c.symbol"
            >
              {{ c.symbol }}
            </button>
            <button
              type="button"
              class="h-10 px-1 border border-white rounded-r-md bg-primary"
            >
              <span class="inline-block rotate-90">&blacktriangleright;</span>
            </button>
          </div>
          <label>
            <input type="number" class="exchange-input" v-model="rightValue" />
          </label>
        </div>
      </div>
      <button
        type="button"
        class="p-2 mt-2 text-white bg-blue-600 rounded-md"
        @click="() => convert(currentLeft, currentRight, Number(leftValue))"
      >
        Convert
      </button>
    </div>
    <div class="flex"></div>
  </main>
</template>

<style scoped>
::-webkit-scrollbar {
  background-color: transparent;
}

.exchange-input {
  width: 100%;
  height: 80px;
  border: 1px solid gray;
  font-size: 36px;
  border-radius: 8px;
  outline-color: blue;
  color: black;
  padding-inline-start: 0.25em;
}
</style>
