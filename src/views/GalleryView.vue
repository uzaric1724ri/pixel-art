<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PictureThumb from '@/components/PictureThumb.vue'
import { api, ApiError } from '@/api'
import { useAuthStore } from '@/stores/auth'
import { useMessageStore } from '@/stores/messages'

interface Picture {
  picture_id: string
  name: string
  picture_data: string[][]
  author: { user_id: string; username: string }
  created_at: string
}

interface PictureList {
  pictures: Picture[]
  total: number
}

const LIMIT = 8

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const messages = useMessageStore()

const pictures = ref<Picture[]>([])
const total = ref(0)
const loading = ref(false)

const editingId = ref<string | null>(null)
const editName = ref('')
const confirmingId = ref<string | null>(null)

const author = computed(() => {
  const a = route.query.author
  return typeof a === 'string' ? a : undefined
})

const page = computed(() => {
  const p = Number(route.query.page)
  return Number.isInteger(p) && p >= 1 ? p : 1
})

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / LIMIT)))

async function load() {
  loading.value = true
  try {
    const params = new URLSearchParams({
      limit: String(LIMIT),
      page: String(page.value),
    })
    if (author.value) params.set('author', author.value)

    const res = await api<PictureList>(`/pictures?${params.toString()}`)
    pictures.value = res.pictures
    total.value = res.total
  } catch (e) {
    messages.error(e instanceof ApiError ? e.message : 'Došlo je do greške.')
  } finally {
    loading.value = false
  }
}

function goToPage(p: number) {
  router.push({ query: { ...route.query, page: p } })
}

function isMine(p: Picture) {
  return auth.user?.user_id === p.author.user_id
}

function startRename(p: Picture) {
  editingId.value = p.picture_id
  editName.value = p.name
  confirmingId.value = null
}

function cancelRename() {
  editingId.value = null
}

async function saveRename(p: Picture) {
  const trimmed = editName.value.trim()
  if (trimmed.length < 1 || trimmed.length > 40) {
    messages.error('Ime crteža mora imati 1 do 40 znakova.')
    return
  }
  try {
    await api(`/pictures/${p.picture_id}`, {
      method: 'PATCH',
      body: { name: trimmed },
    })
    p.name = trimmed
    editingId.value = null
    messages.success('Ime je promenjeno.')
  } catch (e) {
    messages.error(e instanceof ApiError ? e.message : 'Došlo je do greške.')
  }
}

function askDelete(p: Picture) {
  confirmingId.value = p.picture_id
  editingId.value = null
}

function cancelDelete() {
  confirmingId.value = null
}

async function confirmDelete(p: Picture) {
  try {
    await api(`/pictures/${p.picture_id}`, { method: 'DELETE' })
    messages.success('Crtež je obrisan.')
    confirmingId.value = null
    if (pictures.value.length === 1 && page.value > 1) {
      goToPage(page.value - 1)
    } else {
      await load()
    }
  } catch (e) {
    messages.error(e instanceof ApiError ? e.message : 'Došlo je do greške.')
  }
}

watch([author, page], load, { immediate: true })
</script>

<template>
  <div class="gallery">
    <h1>Galerija</h1>

    <p v-if="author" class="filter">
      Prikazani su crteži jednog autora.
      <RouterLink to="/gallery">Prikaži sve</RouterLink>
    </p>

    <p v-if="loading">Učitavanje...</p>
    <p v-else-if="pictures.length === 0">Nema crteža za prikaz.</p>

    <div v-else class="grid">
      <div v-for="p in pictures" :key="p.picture_id" class="card">
        <RouterLink
          :to="{ path: '/new', query: { id: p.picture_id } }"
          class="card-link"
        >
          <PictureThumb :data="p.picture_data" />
          <h3>{{ p.name }}</h3>
        </RouterLink>
        <RouterLink
          :to="{ path: '/gallery', query: { author: p.author.user_id } }"
          class="author"
        >
          {{ p.author.username }}
        </RouterLink>
        <span class="date">
          {{ new Date(p.created_at).toLocaleDateString('sr-RS') }}
        </span>

        <div v-if="isMine(p)" class="actions">
          <div v-if="confirmingId === p.picture_id" class="confirm">
            <span>Obrisati crtež?</span>
            <button class="danger" @click="confirmDelete(p)">Da, obriši</button>
            <button @click="cancelDelete">Otkaži</button>
          </div>

          <div v-else-if="editingId === p.picture_id" class="rename">
            <input
              type="text"
              v-model="editName"
              maxlength="40"
              @keyup.enter="saveRename(p)"
            />
            <button @click="saveRename(p)">Sačuvaj</button>
            <button @click="cancelRename">Otkaži</button>
          </div>

          <div v-else class="buttons">
            <button @click="startRename(p)">Preimenuj</button>
            <button class="danger" @click="askDelete(p)">Obriši</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!loading && totalPages > 1" class="pager">
      <button :disabled="page <= 1" @click="goToPage(page - 1)">« Prethodna</button>
      <span>Strana {{ page }} od {{ totalPages }}</span>
      <button :disabled="page >= totalPages" @click="goToPage(page + 1)">
        Sledeća »
      </button>
    </div>
  </div>
</template>

<style scoped>
.gallery {
  max-width: 900px;
  margin: 30px auto;
  padding: 0 16px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;
  margin-top: 16px;
}
.card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
}
.card-link {
  color: inherit;
  text-decoration: none;
}
.card h3 {
  margin: 8px 0 0;
  font-size: 1rem;
  word-break: break-word;
}
.author {
  color: #1565c0;
  font-size: 0.9rem;
}
.date {
  color: #777;
  font-size: 0.8rem;
}
.actions {
  margin-top: 8px;
}
.buttons,
.confirm,
.rename {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.actions button {
  padding: 6px;
  cursor: pointer;
}
.actions input {
  padding: 6px;
}
.danger {
  background: #c62828;
  color: #fff;
  border: none;
  border-radius: 4px;
}
.pager {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
}
.pager button {
  padding: 8px 14px;
  cursor: pointer;
}
</style>