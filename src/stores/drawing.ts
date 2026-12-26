import { ref } from 'vue'
import { defineStore } from 'pinia'

export type Tool = 'pencil' | 'eraser'

const WHITE = '#ffffff'

function createEmpty(n: number): string[][] {
  return Array.from({ length: n }, () => Array<string>(n).fill(WHITE))
}

export const useDrawingStore = defineStore('drawing', () => {
  const color = ref('#000000')
  const tool = ref<Tool>('pencil')
  const size = ref(16)
  const pixels = ref<string[][]>(createEmpty(16))
  const currentId = ref<string | null>(null)
  const name = ref('')

  function resize(newSize: number) {
    if (!Number.isFinite(newSize)) return
    const n = Math.min(24, Math.max(1, Math.round(newSize)))
    const old = pixels.value
    const next = createEmpty(n)

    for (let y = 0; y < Math.min(n, size.value); y++) {
      const oldRow = old[y]
      const newRow = next[y]
      if (!oldRow || !newRow) continue
      for (let x = 0; x < Math.min(n, size.value); x++) {
        newRow[x] = oldRow[x] ?? WHITE
      }
    }

    pixels.value = next
    size.value = n
  }

  function toApiData(): string[][] {
    const n = size.value
    return Array.from({ length: n }, (_, x) =>
      Array.from({ length: n }, (_, y) => pixels.value[y]?.[x] ?? WHITE),
    )
  }

  function reset() {
    size.value = 16
    pixels.value = createEmpty(16)
    currentId.value = null
    name.value = ''
  }


  function load(id: string, newName: string, data: string[][]) {
    const n = data.length
    pixels.value = Array.from({ length: n }, (_, y) =>
      Array.from({ length: n }, (_, x) => data[x]?.[y] ?? WHITE),
    )
    size.value = n
    currentId.value = id
    name.value = newName
  }

  return { color, tool, size, pixels, currentId, name, resize, toApiData, reset, load }
})