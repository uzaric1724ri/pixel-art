<script setup lang="ts">
import { useMessageStore } from '@/stores/messages'

const messages = useMessageStore()
</script>

<template>
  <div v-if="messages.text" class="message" :class="messages.type">
    {{ messages.text }}
  </div>
</template>

<style scoped>
.message {
  position: fixed;
  top: 70px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  border-radius: 6px;
  color: #fff;
  z-index: 100;
}
.success {
  background: #2e7d32;
}
.error {
  background: #c62828;
}
</style>