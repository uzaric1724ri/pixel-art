<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMessageStore } from '@/stores/messages'

const router = useRouter()
const auth = useAuthStore()
const messages = useMessageStore()

function logout() {
  auth.logout()
  messages.success('Odjavljeni ste.')
  router.push('/login')
}
</script>

<template>
  <nav class="navbar">
    <RouterLink to="/" class="brand">Pixel Art</RouterLink>
    <div class="links">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/gallery">Gallery</RouterLink>
      <RouterLink to="/new">New</RouterLink>

      <template v-if="auth.isLoggedIn && auth.user">
        <span class="username">{{ auth.user.username }}</span>
        <RouterLink :to="{ path: '/gallery', query: { author: auth.user.user_id } }">
          My Gallery
        </RouterLink>
        <a href="#" @click.prevent="logout">Logout</a>
      </template>

      <template v-else>
        <RouterLink to="/login">Login</RouterLink>
        <RouterLink to="/register">Register</RouterLink>
      </template>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: #222;
}
.brand {
  color: #fff;
  font-weight: bold;
  font-size: 1.2rem;
  text-decoration: none;
}
.links {
  display: flex;
  gap: 16px;
}
.links a {
  color: #ccc;
  text-decoration: none;
}
.links a:hover,
.links a.router-link-exact-active {
  color: #fff;
}
.username {
  color: #f5c542;
  font-weight: bold;
}
</style>