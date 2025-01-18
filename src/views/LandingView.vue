<script setup lang="ts">
import { onMounted } from "vue";
import { useCurrencyStore } from "@/stores/currencies";

const { currencies, setCurrencies } = useCurrencyStore();

onMounted(async () => {
  const response = await fetch("https://api.frankfurter.dev/v1/currencies");
  const data = await response.json();

  const currencySymbols = Object.keys(data);

  setCurrencies(
    currencySymbols.map((cs) => ({ symbol: cs, country: data[cs] }))
  );
});
</script>

<template>
  <main
    class="w-screen h-screen text-white bg-primary flex flex-col items-center justify-center"
  >
    <div class="max-w-[800px] h-fit p-8 shadow-md rounded-md bg-secondary">
      <h4>Exchange Money</h4>
      <div class="flex items-center gap-4">
        <div>
          <div class="max-w-[290px] overflow-hidden flex py-2 select-none">
            <span
              v-for="c in currencies"
              class="bg-tag px-2 border border-gray-400 h-10 flex items-center justify-center"
            >
              {{ c.symbol }}
            </span>
          </div>
          <label>
            <span class="lato-regular">From</span>
            <input type="number" name="fromCurrency" class="exchange-input" />
          </label>
        </div>
        <span>&LeftArrowRightArrow;</span>
        <div>
          <div class="max-w-[290px] overflow-hidden flex py-2 select-none">
            <span
              v-for="c in currencies"
              class="bg-tag px-2 border border-gray-400 h-10 flex items-center justify-center"
            >
              {{ c.symbol }}
            </span>
          </div>
          <label>
            <span class="lato-regular">To</span>
            <input type="number" name="toCurrency" class="exchange-input" />
          </label>
        </div>
      </div>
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
