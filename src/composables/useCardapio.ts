import { ref } from 'vue'
import type { MenuItem } from '@/types'
import { getCardapio } from '@/services/cardapioService'

const itens = ref<MenuItem[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
let fetched = false

export function useCardapio() {
  async function carregar() {
    if (fetched || loading.value) return
    loading.value = true
    error.value = null
    try {
      itens.value = await getCardapio()
      fetched = true
    } catch {
      error.value = 'Erro ao carregar o cardápio.'
    } finally {
      loading.value = false
    }
  }

  return { itens, loading, error, carregar }
}
