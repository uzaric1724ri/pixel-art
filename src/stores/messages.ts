import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useMessageStore = defineStore('messages', () => {
  const text = ref('')
  const type = ref<'success' | 'error'>('success')
  let timer: number | undefined

  function show(newText: string, newType: 'success' | 'error') {
    text.value = newText
    type.value = newType
    clearTimeout(timer)
    timer = setTimeout(() => {
      text.value = ''
    }, 4000)
  }

  function success(newText: string) {
    show(newText, 'success')
  }

  function error(newText: string) {
    show(newText, 'error')
  }

  return { text, type, success, error }
})