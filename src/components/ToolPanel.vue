<script setup lang="ts">
import { useDrawingStore } from '@/stores/drawing'

const store = useDrawingStore()

function onResize(e: Event) {
  const input = e.target as HTMLInputElement
  store.resize(Number(input.value))
  input.value = String(store.size)
}
</script>

<template>
  <aside class="tool-panel">
    <h3>Alati</h3>
    <button
      :class="{ active: store.tool === 'pencil' }"
      @click="store.tool = 'pencil'"
    >
      Olovka
    </button>
    <button
      :class="{ active: store.tool === 'eraser' }"
      @click="store.tool = 'eraser'"
    >
      Gumica
    </button>
    <label>
      Boja
      <input type="color" v-model="store.color" />
    </label>
    <label>
      Veličina (1-24)
      <input
        type="number"
        min="1"
        max="24"
        :value="store.size"
        @change="onResize"
      />
    </label>
  </aside>
</template>

<style scoped>
.tool-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  width: 160px;
  background: #f0f0f0;
  border-radius: 8px;
}
button {
  padding: 8px;
  cursor: pointer;
}
button.active {
  background: #222;
  color: #fff;
}
label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
input[type='number'] {
  width: 60px;
}
</style>