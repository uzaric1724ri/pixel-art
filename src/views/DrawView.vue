<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ToolPanel from '@/components/ToolPanel.vue'
import PixelCanvas from '@/components/PixelCanvas.vue'
import { api, ApiError } from '@/api'
import { useDrawingStore } from '@/stores/drawing'
import { useAuthStore } from '@/stores/auth'
import { useMessageStore } from '@/stores/messages'

interface PictureRes {
  failed: false
  picture: {
    picture_id: string
    name: string
    picture_data: string[][]
    author: { user_id: string; username: string }
  }
}

const route = useRoute()
const router = useRouter()
const store = useDrawingStore()
const auth = useAuthStore()
const messages = useMessageStore()

const nameInput = ref('')
const saving = ref(false)

async function loadPicture(id: string) {
  try {
    const res = await api<PictureRes>(`/pictures/${id}`)
    store.load(res.picture.picture_id, res.picture.name, res.picture.picture_data)
  } catch (e) {
    messages.error(e instanceof ApiError ? e.message : 'Došlo je do greške.')
    store.reset()
  }
}

watch(
  () => route.query.id,
  (id) => {
    nameInput.value = ''
    if (typeof id === 'string') loadPicture(id)
    else store.reset()
  },
  { immediate: true },
)

async function save() {
  if (!auth.isLoggedIn) {
    messages.error('Morate biti prijavljeni da biste sačuvali crtež.')
    router.push('/login')
    return
  }

  saving.value = true
  try {
    if (store.currentId) {
      await api(`/pictures/${store.currentId}`, {
        method: 'PATCH',
        body: { picture_data: store.toApiData() },
      })
      messages.success('Izmene su sačuvane.')
    } else {
      const trimmed = nameInput.value.trim()
      if (trimmed.length < 1 || trimmed.length > 40) {
        messages.error('Ime crteža mora imati 1 do 40 znakova.')
        return
      }
      const res = await api<{ failed: false; picture_id: string }>('/pictures/', {
        method: 'POST',
        body: { name: trimmed, picture_data: store.toApiData() },
      })
      messages.success('Crtež je sačuvan.')
      router.replace({ query: { id: res.picture_id } })
    }
  } catch (e) {
    messages.error(e instanceof ApiError ? e.message : 'Došlo je do greške.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="draw-page">
    <div class="side">
      <ToolPanel />
      <div class="save-box">
        <h3 v-if="store.currentId">{{ store.name }}</h3>
        <input
          v-else
          type="text"
          v-model="nameInput"
          placeholder="Ime crteža"
          maxlength="40"
        />
        <button :disabled="saving" @click="save">
          {{ saving ? 'Čuvanje...' : store.currentId ? 'Sačuvaj izmene' : 'Sačuvaj' }}
        </button>
      </div>
    </div>
    <div class="canvas-area">
      <PixelCanvas />
    </div>
  </div>
</template>

<style scoped>
.draw-page {
  display: flex;
  gap: 24px;
  padding: 24px;
}
.side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.save-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  width: 160px;
  background: #f0f0f0;
  border-radius: 8px;
}
.save-box h3 {
  margin: 0;
  word-break: break-word;
}
.save-box input {
  padding: 6px;
}
.save-box button {
  padding: 8px;
  background: #222;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.save-box button:disabled {
  opacity: 0.6;
  cursor: default;
}
.canvas-area {
  flex: 1;
}
</style>