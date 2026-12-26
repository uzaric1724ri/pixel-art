<script setup lang="ts">
import NavBar from './components/NavBar.vue'
import MessageBar from './components/MessageBar.vue'
</script>

<template>
  <NavBar />
  <MessageBar />
  <main>
    <RouterView />
  </main>
</template>