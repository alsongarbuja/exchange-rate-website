<script setup lang="ts"></script>

<template>
  <main>
    <div class="flex flex-direction-col container">
      <div class="flex exchange-container">
        <label>
          <span class="lato-regular">From</span>
          <input type="number" name="fromCurrency" class="exchange-input" />
        </label>
        <span>&LeftArrowRightArrow;</span>
        <label>
          <span class="lato-regular">To</span>
          <input type="number" name="toCurrency" class="exchange-input" />
        </label>
      </div>
      <div class="flex flex-wrap"></div>
    </div>
  </main>
</template>

<style scoped>
main {
  width: 100vw;
  height: 100dvh;
  height: 100vh;
  background-color: #221e34;
  color: white;
}

.container {
  width: 100%;
  height: 100%;
}

.flex {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.flex-direction-col {
  flex-direction: column;
}

.flex-wrap {
  flex-wrap: wrap;
}

.exchange-container {
  max-width: 600px;
  height: fit-content;
  border-radius: 10px;
  padding: 2em;
  background-color: #2a263e;
  box-shadow: 3px 2px 20px #221e34;
}

.exchange-input {
  width: 100%;
  height: 80px;
  border: 1px solid gray;
  font-size: 36px;
  border-radius: 8px;
  outline-color: blue;
  padding-inline-start: 0.25em;
}

/* CARD BG = 2a263e */
/* TAG BG = 3e3b4e */
/* BRIGHT GREEN = 16b46a */
</style>
