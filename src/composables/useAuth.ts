import { useAuthStore } from '@/stores/authStore'
import { usePedidoStore } from '@/stores/pedidoStore'
import * as authService from '@/services/authService'
import { useRouter } from 'vue-router'

export function useAuth() {
  const authStore = useAuthStore()
  const router = useRouter()

  async function login(email: string, senha: string) {
    const response = await authService.login({ email, senha })
    authStore.login(response.token, { nome: response.nome, email: response.email })
    await router.push({ name: 'cardapio' })
  }

  async function registrar(nome: string, email: string, senha: string) {
    const response = await authService.registrar({ nome, email, senha })
    authStore.login(response.token, { nome: response.nome, email: response.email })
    await router.push({ name: 'cardapio' })
  }

  async function logout() {
    const pedidoStore = usePedidoStore()
    pedidoStore.limpar()
    authStore.logout()
    await router.push({ name: 'login' })
  }

  return { login, registrar, logout }
}
