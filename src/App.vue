<script setup lang="ts">
import { watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

watch(
  () => auth.isAutenticado,
  (isAuth) => {
    if (!isAuth && route.meta.requiresAuth) {
      router.push({ name: 'login' })
    }
  },
)
</script>

<template>
  <RouterView />
</template>
