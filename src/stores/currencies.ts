import { ref, computed } from 'vue';
import { defineStore } from 'pinia';

export const useCurrencyStore = defineStore('currencies', () => {
  const currencies = ref([{
    country: "",
    symbol: "",
  }])

  function setCurrencies(curr: {
    country: string;
    symbol: string;
  }[]) {
    currencies.value = curr;
  }

  function getStartingCurrencies() {
    return currencies.value.slice(0, 7)
  }

  return { setCurrencies, currencies, getStartingCurrencies }
});
