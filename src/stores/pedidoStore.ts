import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ItemPedido, Pedido } from '@/types'
import { TipoItem } from '@/types'
import {
  criarPedido as criarPedidoApi,
  editarPedido as editarPedidoApi,
  getPedido,
} from '@/services/pedidoService'

const TIPOS_SANDUICHE = new Set([TipoItem.XBurger, TipoItem.XEgg, TipoItem.XBacon])

export const usePedidoStore = defineStore('pedido', () => {
  const itensSelecionados = ref<ItemPedido[]>([])

  const percentualDesconto = computed(() => {
    const temSanduiche = itensSelecionados.value.some((i) => TIPOS_SANDUICHE.has(i.tipo))
    const temBatata = itensSelecionados.value.some((i) => i.tipo === TipoItem.BatatFrita)
    const temRefri = itensSelecionados.value.some((i) => i.tipo === TipoItem.Refrigerante)

    if (temSanduiche && temBatata && temRefri) return 20
    if (temSanduiche && temRefri) return 15
    if (temSanduiche && temBatata) return 10
    return 0
  })

  const subtotal = computed(() =>
    itensSelecionados.value.reduce((acc, item) => acc + item.preco * item.quantidade, 0),
  )

  const desconto = computed(() => subtotal.value * (percentualDesconto.value / 100))

  const total = computed(() => subtotal.value - desconto.value)

  function adicionarItem(item: Omit<ItemPedido, 'quantidade'>): string | undefined {
    const ehSanduiche = TIPOS_SANDUICHE.has(item.tipo)
    const ehBatata = item.tipo === TipoItem.BatatFrita
    const ehRefri = item.tipo === TipoItem.Refrigerante

    if (ehSanduiche && itensSelecionados.value.some((i) => TIPOS_SANDUICHE.has(i.tipo))) {
      return 'Já existe um sanduíche no pedido. Remova o atual para trocar.'
    }
    if (ehBatata && itensSelecionados.value.some((i) => i.tipo === TipoItem.BatatFrita)) {
      return 'Já existe uma batata frita no pedido.'
    }
    if (ehRefri && itensSelecionados.value.some((i) => i.tipo === TipoItem.Refrigerante)) {
      return 'Já existe um refrigerante no pedido.'
    }

    itensSelecionados.value.push({ ...item, quantidade: 1 })
  }

  function removerItem(itemPedidoId: string) {
    itensSelecionados.value = itensSelecionados.value.filter(
      (i) => i.itemPedidoId !== itemPedidoId,
    )
  }

  function carregarItens(itens: ItemPedido[]) {
    itensSelecionados.value = itens.map((i) => ({ ...i, quantidade: i.quantidade ?? 1 }))
  }

  function limpar() {
    itensSelecionados.value = []
  }

  async function criar(): Promise<Pedido> {
    const payload = {
      itensSelecionados: itensSelecionados.value.map((i) => i.itemCardapioId),
    }
    const pedido = await criarPedidoApi(payload)
    limpar()
    return pedido
  }

  async function editar(id: string): Promise<Pedido> {
    const payload = {
      itensSelecionados: itensSelecionados.value.map((i) => i.itemCardapioId),
    }
    const pedido = await editarPedidoApi(id, payload)
    limpar()
    return pedido
  }

  async function carregarDoPedido(id: string): Promise<void> {
    const pedido = await getPedido(id)
    carregarItens(pedido.itens)
  }

  return {
    itensSelecionados,
    percentualDesconto,
    subtotal,
    desconto,
    total,
    adicionarItem,
    removerItem,
    carregarItens,
    limpar,
    criar,
    editar,
    carregarDoPedido,
  }
})
