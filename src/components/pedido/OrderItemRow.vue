<script setup lang="ts">
import { TipoItem, type ItemPedido } from '@/types'
import { usePedidoStore } from '@/stores/pedidoStore'
import { imagensPorTipo } from '@/assets/images'

const props = defineProps<{
  item: ItemPedido
}>()

const pedidoStore = usePedidoStore()

const precoFormatado = props.item.preco.toLocaleString('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})
</script>

<template>
  <div class="row">
    <img :src="imagensPorTipo[Number(item.tipo) as TipoItem]" :alt="item.nome" class="row-img" />

    <div class="row-info">
      <span class="row-nome">{{ item.nome }}</span>
      <span class="row-preco">{{ precoFormatado }}</span>
    </div>

    <button class="remove-btn" @click="pedidoStore.removerItem(item.itemPedidoId)" aria-label="Remover item">
      <i class="pi pi-trash" />
    </button>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #2a2a2a;
}

.row:last-child {
  border-bottom: none;
}

.row-img {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
  background-color: #2a2a2a;
}

.row-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.row-nome {
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-preco {
  font-size: 0.8rem;
  color: var(--color-accent);
  font-weight: 600;
}

.remove-btn {
  background: none;
  border: none;
  color: var(--color-muted);
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: color 0.15s ease;
  flex-shrink: 0;
}

.remove-btn:hover {
  color: #ff5252;
}

.remove-btn .pi {
  font-size: 0.875rem;
}
</style>
