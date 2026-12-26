<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ data: string[][] }>()

const n = computed(() => props.data.length)

const cells = computed(() => {
  const result: string[] = []
  for (let y = 0; y < n.value; y++) {
    for (let x = 0; x < n.value; x++) {
      result.push(props.data[x]?.[y] ?? '#ffffff')
    }
  }
  return result
})
</script>

<template>
  <div class="thumb" :style="{ gridTemplateColumns: `repeat(${n}, 1fr)` }">
    <div v-for="(c, i) in cells" :key="i" :style="{ background: c }"></div>
  </div>
</template>

<style scoped>
.thumb {
  display: grid;
  grid-auto-rows: 1fr;
  width: 120px;
  height: 120px;
  border: 1px solid #ccc;
}
</style>