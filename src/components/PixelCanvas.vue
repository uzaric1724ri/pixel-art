<script setup lang="ts">
import { ref } from 'vue'
import { useDrawingStore } from '@/stores/drawing'

const store = useDrawingStore()
const drawing = ref(false)

function paint(x: number, y: number) {
  const row = store.pixels[y]
  if (row) row[x] = store.tool === 'eraser' ? '#ffffff' : store.color
}

function startDrawing(x: number, y: number) {
  drawing.value = true
  paint(x, y)
}

function continueDrawing(x: number, y: number) {
  if (drawing.value) paint(x, y)
}

function stopDrawing() {
  drawing.value = false
}
</script>

<template>
  <div
    class="canvas"
    @mouseup="stopDrawing"
    @mouseleave="stopDrawing"
    @dragstart.prevent
  >
    <div v-for="(row, y) in store.pixels" :key="y" class="row">
      <div
        v-for="(color, x) in row"
        :key="x"
        class="pixel"
        :style="{ background: color }"
        @mousedown="startDrawing(x, y)"
        @mouseenter="continueDrawing(x, y)"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.canvas {
  display: inline-block;
  border: 1px solid #888;
  user-select: none;
}
.row {
  display: flex;
}
.pixel {
  width: 16px;
  height: 16px;
  box-sizing: border-box;
  border: 1px solid #eee;
}
</style>