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

  return { setCurrencies, currencies }
});
