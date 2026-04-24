<script setup lang="ts">
import { computed } from 'vue'
import { usePedidoStore } from '@/stores/pedidoStore'
import OrderItemRow from '@/components/pedido/OrderItemRow.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

defineProps<{
  loading: boolean
  erro: string | null
}>()

const emit = defineEmits<{
  confirmar: []
}>()

const pedidoStore = usePedidoStore()

const totalItens = computed(() => pedidoStore.itensSelecionados.length)

interface RegraDesconto {
  combo: string
  pct: number
}

const REGRAS: RegraDesconto[] = [
  { combo: '🍔 + 🍟 + 🥤', pct: 20 },
  { combo: '🍔 + 🥤', pct: 15 },
  { combo: '🍔 + 🍟', pct: 10 },
]

function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
</script>

<template>
  <div class="summary">
    <!-- Header -->
    <div class="summary-header">
      <span class="summary-title">
        <span class="summary-icon">🛍️</span>
        SEU PEDIDO
      </span>
      <span v-if="totalItens > 0" class="summary-badge">{{ totalItens }}</span>
    </div>

    <!-- Regras de desconto -->
    <div class="discount-rules">
      <p class="rules-label">COMBOS COM DESCONTO</p>
      <div
        v-for="regra in REGRAS"
        :key="regra.pct"
        class="rule"
        :class="{ 'rule--active': pedidoStore.percentualDesconto === regra.pct }"
      >
        <span class="rule-combo">{{ regra.combo }}</span>
        <span class="rule-pct">{{ regra.pct }}%</span>
      </div>
    </div>

    <!-- Lista de itens -->
    <div class="summary-items">
      <div v-if="pedidoStore.itensSelecionados.length === 0" class="summary-empty">
        <span class="empty-icon">🛒</span>
        <p>Nenhum item ainda.<br />Adicione pelo menu ao lado.</p>
      </div>

      <order-item-row
        v-for="item in pedidoStore.itensSelecionados"
        :key="item.itemPedidoId"
        :item="item"
      />
    </div>

    <!-- Rodapé financeiro -->
    <div v-if="pedidoStore.itensSelecionados.length > 0" class="summary-footer">
      <div class="summary-line">
        <span class="line-label">Subtotal</span>
        <span class="line-value">{{ formatarMoeda(pedidoStore.subtotal) }}</span>
      </div>

      <div class="summary-line" :class="{ 'line--zero': pedidoStore.desconto === 0 }">
        <span class="line-label">Desconto</span>
        <span class="line-value line-value--desconto">
          {{ pedidoStore.desconto > 0 ? `− ${formatarMoeda(pedidoStore.desconto)}` : '—' }}
        </span>
      </div>

      <hr class="footer-divider" />

      <div class="summary-line summary-line--total">
        <span class="line-label">Total</span>
        <span class="line-value line-value--total">{{ formatarMoeda(pedidoStore.total) }}</span>
      </div>
    </div>

    <!-- Erro -->
    <p v-if="erro" class="summary-error" role="alert">{{ erro }}</p>

    <!-- Botão confirmar -->
    <div class="summary-action">
      <BaseButton
        type="button"
        :block="true"
        :loading="loading"
        :disabled="loading || pedidoStore.itensSelecionados.length === 0"
        @click="emit('confirmar')"
      >
        {{ loading ? 'Confirmando...' : 'Confirmar Pedido' }}
      </BaseButton>
    </div>
  </div>
</template>

<style scoped>
.summary {
  background-color: var(--color-card);
  border-radius: 12px;
  border: 1px solid #2a2a2a;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* ── Header ── */
.summary-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.125rem 1.25rem;
  border-bottom: 1px solid #2a2a2a;
}

.summary-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
  font-size: 0.875rem;
  letter-spacing: 0.08em;
  color: var(--color-text);
}

.summary-icon {
  font-size: 1rem;
}

.summary-badge {
  background-color: var(--color-primary);
  color: var(--color-text);
  font-size: 0.75rem;
  font-weight: 700;
  min-width: 22px;
  height: 22px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.375rem;
}

/* ── Regras de desconto ── */
.discount-rules {
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid #2a2a2a;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.rules-label {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--color-muted);
  margin-bottom: 0.125rem;
}

.rule {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.3rem 0.5rem;
  border-radius: 5px;
  border: 1px solid transparent;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.rule--active {
  background-color: rgba(254, 100, 17, 0.1);
  border-color: rgba(254, 100, 17, 0.3);
}

.rule-combo {
  font-size: 0.8rem;
  color: var(--color-muted);
  transition: color 0.2s ease;
}

.rule--active .rule-combo {
  color: var(--color-text);
}

.rule-pct {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--color-muted);
  transition: color 0.2s ease;
}

.rule--active .rule-pct {
  color: var(--color-primary);
}

/* ── Items ── */
.summary-items {
  flex: 1;
  padding: 0 1.25rem;
  max-height: 240px;
  overflow-y: auto;
}

.summary-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem 1rem;
  text-align: center;
  color: var(--color-muted);
  font-size: 0.85rem;
  line-height: 1.5;
}

.empty-icon {
  font-size: 2rem;
  opacity: 0.5;
}

/* ── Footer ── */
.summary-footer {
  padding: 1rem 1.25rem 0.5rem;
  border-top: 1px solid #2a2a2a;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-line--total {
  margin-top: 0.25rem;
}

.line-label {
  font-size: 0.85rem;
  color: var(--color-muted);
}

.line-value {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text);
}

.line-value--desconto {
  color: #ff5252;
}

.line--zero .line-label,
.line--zero .line-value--desconto {
  color: var(--color-muted);
}

.line-value--total {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-primary);
}

.footer-divider {
  border: none;
  border-top: 1px solid #2a2a2a;
  margin: 0.25rem 0;
}

/* ── Erro ── */
.summary-error {
  margin: 0 1.25rem;
  padding: 0.625rem 0.875rem;
  font-size: 0.8rem;
  color: #ff5252;
  background-color: rgba(255, 82, 82, 0.08);
  border-left: 3px solid #ff5252;
  border-radius: 4px;
}

/* ── Ação ── */
.summary-action {
  padding: 1rem 1.25rem 1.25rem;
}
</style>
