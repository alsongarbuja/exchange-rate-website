<script setup lang="ts">
import { computed } from "vue";

import { getCurrencyInfo } from "@/utils/getCurrencyInfo";

const props = defineProps<{
  fromCurrency: string;
  toCurrency: string;
  currencies: { symbol: string; country: string }[];
}>();

const entries = computed(() =>
  [
    { role: "From", code: props.fromCurrency },
    { role: "To", code: props.toCurrency },
  ]
    .filter((e) => e.code)
    .map((e) => ({
      ...e,
      info: getCurrencyInfo(e.code),
      // the API's own name, used when we have no extra details
      apiName:
        props.currencies.find((c) => c.symbol === e.code)?.country ?? e.code,
    })),
);
</script>

<template>
  <div class="glass flex flex-1 flex-col gap-4 p-6">
    <div class="flex items-center justify-between">
      <div>
        <h3 class="text-lg font-semibold tracking-tight">Currency Info</h3>
        <p class="mt-1 text-sm text-white/45">
          About the pair you're converting
        </p>
      </div>
      <div class="grip" aria-hidden="true"></div>
    </div>

    <div class="flex flex-1 flex-row gap-3">
      <section
        v-for="e in entries"
        :key="e.role"
        class="flex flex-1 flex-col gap-3 rounded-3xl border border-white/10 bg-white/[0.05] p-4"
      >
        <div class="flex items-center gap-3">
          <div
            class="glass-sm flex size-12 shrink-0 items-center justify-center rounded-2xl font-semibold text-sky-100"
            :class="(e.info?.symbol.length ?? 3) > 2 ? 'text-sm' : 'text-xl'"
          >
            {{ e.info?.symbol ?? e.code }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold">
              {{ e.code }}
              <span class="font-normal text-white/50">
                {{ e.info?.name ?? e.apiName }}
              </span>
            </p>
            <p class="text-xs text-white/40">{{ e.role }} currency</p>
          </div>
        </div>

        <template v-if="e.info">
          <dl class="flex flex-col gap-1.5 text-sm">
            <div class="flex justify-between gap-4">
              <dt class="text-white/45">Country</dt>
              <dd class="text-right">{{ e.info.country }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-white/45">Subunit</dt>
              <dd class="text-right">{{ e.info.subunit }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-white/45">Central bank</dt>
              <dd class="text-right">{{ e.info.centralBank }}</dd>
            </div>
          </dl>
          <p class="text-xs leading-relaxed text-white/55">
            {{ e.info.fact }}
          </p>
        </template>
        <p v-else class="text-xs leading-relaxed text-white/45">
          More details aren't available for this currency yet.
        </p>
      </section>
    </div>
  </div>
</template>
