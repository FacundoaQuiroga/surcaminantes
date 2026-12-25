<script setup lang="ts">
if (!import.meta.dev) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Not Found',
  })
}

const { listExperiences } = useBookingApi()
const result = ref('')
const error = ref('')
const loading = ref(false)

async function load() {
  loading.value = true
  error.value = ''
  result.value = ''

  try {
    const response = await listExperiences()
    result.value = JSON.stringify(response, null, 2)
  } catch (err) {
    error.value = err instanceof Error
      ? err.message
      : 'Error de conexión'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <main style="padding: 32px; font-family: system-ui">
    <h1>Austral Booking Engine</h1>
    <p>Diagnóstico de integración local</p>

    <button :disabled="loading" @click="load">
      Consultar experiencias
    </button>

    <p v-if="loading">Consultando API...</p>
    <p v-else-if="error">Error: {{ error }}</p>

    <template v-else-if="result">
      <h2>Conexión exitosa</h2>
      <pre style="white-space: pre-wrap">{{ result }}</pre>
    </template>
  </main>
</template>
