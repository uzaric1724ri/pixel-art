import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

interface User {
  user_id: string
  username: string
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const savedUser = localStorage.getItem('user')
  const user = ref<User | null>(savedUser ? JSON.parse(savedUser) : null)

  const isLoggedIn = computed(() => token.value !== null)

  function login(newToken: string, userId: string, username: string) {
    token.value = newToken
    user.value = { user_id: userId, username }
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(user.value))
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, isLoggedIn, login, logout }
})