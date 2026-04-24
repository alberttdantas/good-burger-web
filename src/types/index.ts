export enum TipoItem {
  XBurger = 0,
  XEgg = 1,
  XBacon = 2,
  BatatFrita = 3,
  Refrigerante = 4,
}

export interface MenuItem {
  itemCardapioId: string
  nome: string
  preco: number
  tipo: TipoItem
}

export interface ItemPedido {
  itemPedidoId: string
  itemCardapioId: string
  nome: string
  preco: number
  tipo: TipoItem
  quantidade: number
}

export interface Pedido {
  pedidoId: string
  itens: ItemPedido[]
  subtotal: number
  percentualDesconto: number
  desconto: number
  total: number
}
