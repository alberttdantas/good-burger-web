<script setup lang="ts">
import { computed } from 'vue'
import { TipoItem, type MenuItem } from '@/types'
import BaseButton from '@/components/ui/BaseButton.vue'
import { imagensPorTipo } from '@/assets/images'

const props = defineProps<{
  item: MenuItem
}>()

const emit = defineEmits<{
  adicionar: [item: MenuItem]
}>()

const precoFormatado = computed(() =>
  props.item.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
)
</script>

<template>
  <div class="card">
    <div class="card-image">
      <img :src="imagensPorTipo[Number(item.tipo) as TipoItem]" :alt="item.nome" class="card-img" />
      <span class="card-preco">{{ precoFormatado }}</span>
    </div>

    <div class="card-body">
      <h3 class="card-nome">{{ item.nome }}</h3>
      <BaseButton :block="true" @click="emit('adicionar', item)">
        + Adicionar ao Pedido
      </BaseButton>
    </div>
  </div>
</template>

<style scoped>
.card {
  background-color: var(--color-card);
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* ── Imagem ── */
.card-image {
  position: relative;
  aspect-ratio: 4 / 3;
  background-color: #2a2a2a;
  overflow: hidden;
}

.card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.card-preco {
  position: absolute;
  top: 0.625rem;
  right: 0.625rem;
  background-color: rgba(0, 0, 0, 0.65);
  color: var(--color-accent);
  font-weight: 700;
  font-size: 0.875rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  backdrop-filter: blur(4px);
}

/* ── Body ── */
.card-body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  flex: 1;
}

.card-nome {
  font-weight: 700;
  font-size: 0.95rem;
  text-transform: uppercase;
  color: var(--color-text);
  line-height: 1.3;
}
</style>
