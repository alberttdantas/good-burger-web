import api from './api'
import type { Pedido } from '@/types'

interface CriarPedidoPayload {
  itensSelecionados: string[]
}

export async function getPedidos(): Promise<Pedido[]> {
  const { data } = await api.get<Pedido[]>('/pedidos')
  return data
}

export async function getPedido(id: string): Promise<Pedido> {
  const { data } = await api.get<Pedido>(`/pedidos/${id}`)
  return data
}

export async function criarPedido(payload: CriarPedidoPayload): Promise<Pedido> {
  const { data } = await api.post<Pedido>('/pedidos', payload)
  return data
}

export async function editarPedido(id: string, payload: CriarPedidoPayload): Promise<Pedido> {
  const { data } = await api.put<Pedido>(`/pedidos/${id}`, payload)
  return data
}

export async function deletarPedido(id: string): Promise<void> {
  await api.delete(`/pedidos/${id}`)
}
