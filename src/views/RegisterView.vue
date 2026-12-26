<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, ApiError } from '@/api'
import { useMessageStore } from '@/stores/messages'

const router = useRouter()
const messages = useMessageStore()

const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const errors = ref<string[]>([])
const loading = ref(false)

function validate(): string[] {
  const result: string[] = []
  if (username.value.length < 2 || username.value.length > 32) {
    result.push('Korisničko ime mora imati 2 do 32 znaka.')
  }
  if (password.value.length < 8 || password.value.length > 128) {
    result.push('Lozinka mora imati 8 do 128 znakova.')
  }
  if (password.value !== confirmPassword.value) {
    result.push('Lozinke se ne poklapaju.')
  }
  return result
}

async function submit() {
  errors.value = validate()
  if (errors.value.length > 0) return

  loading.value = true
  try {
    await api('/auth/register', {
      method: 'POST',
      body: { username: username.value, password: password.value },
    })
    messages.success('Nalog je napravljen. Sada se prijavite.')
    router.push('/login')
  } catch (e) {
    messages.error(e instanceof ApiError ? e.message : 'Došlo je do greške.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="form-page">
    <h1>Register</h1>
    <form @submit.prevent="submit">
      <label>
        Korisničko ime
        <input type="text" v-model="username" />
      </label>
      <label>
        Lozinka
        <input type="password" v-model="password" />
      </label>
      <label>
        Ponovite lozinku
        <input type="password" v-model="confirmPassword" />
      </label>

      <ul v-if="errors.length" class="errors">
        <li v-for="err in errors" :key="err">{{ err }}</li>
      </ul>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Slanje...' : 'Registruj se' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.form-page {
  max-width: 360px;
  margin: 60px auto;
}
form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 16px;
}
label {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
input {
  padding: 8px;
}
button {
  padding: 10px;
  background: #222;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
button:disabled {
  opacity: 0.6;
  cursor: default;
}
.errors {
  color: #c62828;
  padding-left: 18px;
  margin: 0;
}
</style>