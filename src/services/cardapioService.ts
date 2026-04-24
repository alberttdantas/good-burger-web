import api from './api'
import type { MenuItem } from '@/types'

export async function getCardapio(): Promise<MenuItem[]> {
  const { data } = await api.get<{ itens: MenuItem[] }>('/cardapio')
  return data.itens
}
