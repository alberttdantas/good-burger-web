import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

interface Usuario {
  nome: string
  email: string
}

const STORAGE_KEY = 'burger.auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(null)
  const usuario = ref<Usuario | null>(null)
  const isAutenticado = computed(() => !!token.value)

  function login(novoToken: string, novoUsuario: Usuario) {
    token.value = novoToken
    usuario.value = novoUsuario
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: novoToken, usuario: novoUsuario }))
  }

  function logout() {
    token.value = null
    usuario.value = null
    localStorage.removeItem(STORAGE_KEY)
  }

  function init() {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return
    try {
      const parsed = JSON.parse(stored) as { token: string; usuario: Usuario }
      token.value = parsed.token
      usuario.value = parsed.usuario
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  init()

  return { token, usuario, isAutenticado, login, logout }
})
