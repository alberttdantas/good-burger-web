<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Pedido } from '@/types'
import { getPedidos, deletarPedido } from '@/services/pedidoService'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()

const pedidos = ref<Pedido[]>([])
const loading = ref(false)
const erro = ref<string | null>(null)
const removendo = ref<string | null>(null)
const modalVisivel = ref(false)
const pedidoParaRemover = ref<string | null>(null)

onMounted(() => buscarPedidos())

async function buscarPedidos() {
  loading.value = true
  erro.value = null
  try {
    pedidos.value = await getPedidos()
  } catch {
    erro.value = 'Erro ao carregar os pedidos.'
  } finally {
    loading.value = false
  }
}

function handleRemover(pedidoId: string) {
  pedidoParaRemover.value = pedidoId
  modalVisivel.value = true
}

function cancelarRemocao() {
  modalVisivel.value = false
  pedidoParaRemover.value = null
}

async function confirmarRemocao() {
  const id = pedidoParaRemover.value
  if (!id) return
  modalVisivel.value = false
  pedidoParaRemover.value = null

  removendo.value = id
  try {
    await deletarPedido(id)
    pedidos.value = pedidos.value.filter((p) => p.pedidoId !== id)
  } catch {
    erro.value = 'Erro ao remover o pedido. Tente novamente.'
  } finally {
    removendo.value = null
  }
}

function handleEditar(pedidoId: string) {
  router.push({ name: 'pedido-editar', params: { id: pedidoId } })
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function idCurto(pedidoId: string) {
  return pedidoId.slice(0, 4).toUpperCase()
}
</script>

<template>
  <div class="pedidos-page">
    <!-- Topo -->
    <div class="page-top">
      <div>
        <h1 class="page-title">MEUS PEDIDOS<span class="dot">.</span></h1>
        <p class="page-subtitle">
          {{ pedidos.length }} {{ pedidos.length === 1 ? 'pedido registrado' : 'pedidos registrados' }}
        </p>
      </div>
      <RouterLink to="/pedidos/novo">
        <BaseButton type="button">+ Novo Pedido</BaseButton>
      </RouterLink>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="state-center">
      <p class="state-msg">Carregando pedidos...</p>
    </div>

    <!-- Erro -->
    <div v-else-if="erro" class="state-center">
      <p class="state-msg state-msg--error">{{ erro }}</p>
    </div>

    <!-- Vazio -->
    <div v-else-if="pedidos.length === 0" class="empty-state">
      <span class="empty-icon">🛍️</span>
      <h2 class="empty-title">NENHUM PEDIDO AINDA</h2>
      <p class="empty-subtitle">Que tal montar seu primeiro pedido agora?</p>
      <RouterLink to="/pedidos/novo">
        <BaseButton type="button">+ Criar Pedido</BaseButton>
      </RouterLink>
    </div>

    <!-- Lista -->
    <div v-else class="pedidos-list">
      <div
        v-for="pedido in pedidos"
        :key="pedido.pedidoId"
        class="order-card"
      >
        <!-- Header do card -->
        <div class="card-header">
          <span class="card-id">Pedido #{{ idCurto(pedido.pedidoId) }}</span>
          <span class="card-total">{{ formatarMoeda(pedido.total) }}</span>
        </div>

        <!-- Itens -->
        <ul class="card-items">
          <li
            v-for="item in pedido.itens"
            :key="item.itemPedidoId"
            class="card-item"
          >
            <span class="item-qtd">{{ item.quantidade }}×</span>
            <span class="item-nome">{{ item.nome }}</span>
            <span class="item-preco">{{ formatarMoeda(item.preco) }}</span>
          </li>
        </ul>

        <!-- Rodapé -->
        <div class="card-footer">
          <div class="footer-values">
            <div class="footer-line">
              <span class="footer-label">Subtotal</span>
              <span class="footer-value">{{ formatarMoeda(pedido.subtotal) }}</span>
            </div>
            <div v-if="pedido.desconto > 0" class="footer-line">
              <span class="footer-label">Desconto</span>
              <span class="footer-value footer-value--desconto">
                − {{ formatarMoeda(pedido.desconto) }}
              </span>
            </div>
            <div class="footer-line footer-line--total">
              <span class="footer-label">Total</span>
              <span class="footer-value footer-value--total">{{ formatarMoeda(pedido.total) }}</span>
            </div>
          </div>

          <div class="card-actions">
            <button
              class="action-btn action-btn--edit"
              @click="handleEditar(pedido.pedidoId)"
            >
              <i class="pi pi-pencil" /> Editar
            </button>
            <button
              class="action-btn action-btn--remove"
              :disabled="removendo === pedido.pedidoId"
              @click="handleRemover(pedido.pedidoId)"
            >
              <i class="pi pi-trash" />
              {{ removendo === pedido.pedidoId ? 'Removendo...' : 'Remover' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de confirmação -->
    <Transition name="fade">
      <div v-if="modalVisivel" class="modal-overlay" @click.self="cancelarRemocao">
        <div class="modal-card">
          <h2 class="modal-title">Remover pedido?</h2>
          <p class="modal-text">Esta ação não pode ser desfeita.</p>
          <div class="modal-actions">
            <button class="modal-btn modal-btn--cancel" @click="cancelarRemocao">Cancelar</button>
            <button class="modal-btn modal-btn--confirm" @click="confirmarRemocao">Confirmar</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.pedidos-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 2rem 4rem;
}

/* ── Topo ── */
.page-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2.5rem;
}

.page-title {
  font-family: 'Anton', sans-serif;
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  text-transform: uppercase;
  color: var(--color-text);
  line-height: 1;
  margin-bottom: 0.375rem;
}

.dot {
  color: var(--color-primary);
}

.page-subtitle {
  color: var(--color-muted);
  font-size: 0.9rem;
}

/* ── States ── */
.state-center {
  display: flex;
  justify-content: center;
  padding: 4rem 0;
}

.state-msg {
  color: var(--color-muted);
  font-size: 0.95rem;
}

.state-msg--error {
  color: #ff5252;
}

/* ── Empty state ── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 4rem 2rem;
  background-color: var(--color-card);
  border: 1px solid #2a2a2a;
  border-radius: 16px;
  text-align: center;
}

.empty-icon {
  font-size: 3rem;
  opacity: 0.5;
}

.empty-title {
  font-family: 'Anton', sans-serif;
  font-size: 1.5rem;
  text-transform: uppercase;
  color: var(--color-text);
}

.empty-subtitle {
  color: var(--color-muted);
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

/* ── Lista ── */
.pedidos-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* ── Order card ── */
.order-card {
  background-color: var(--color-card);
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #2a2a2a;
}

.card-id {
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--color-text);
  letter-spacing: 0.04em;
}

.card-total {
  font-weight: 700;
  font-size: 1rem;
  color: var(--color-primary);
}

/* ── Items ── */
.card-items {
  list-style: none;
  padding: 0.75rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.card-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.item-qtd {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-primary);
  min-width: 1.5rem;
}

.item-nome {
  flex: 1;
  font-size: 0.875rem;
  color: var(--color-text);
  text-transform: uppercase;
  font-weight: 500;
}

.item-preco {
  font-size: 0.8rem;
  color: var(--color-muted);
  font-weight: 500;
}

/* ── Footer ── */
.card-footer {
  padding: 1rem 1.25rem;
  border-top: 1px solid #2a2a2a;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.footer-values {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.footer-line {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.footer-line--total {
  margin-top: 0.125rem;
}

.footer-label {
  font-size: 0.8rem;
  color: var(--color-muted);
  min-width: 60px;
}

.footer-value {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-text);
}

.footer-value--desconto {
  color: #ff5252;
}

.footer-value--total {
  font-size: 0.9rem;
  color: var(--color-primary);
  font-weight: 700;
}

/* ── Actions ── */
.card-actions {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8rem;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  border-radius: 6px;
  padding: 0.5rem 0.875rem;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.action-btn--edit {
  background: none;
  border: 1px solid #3a3a3a;
  color: var(--color-text);
}

.action-btn--edit:hover {
  border-color: #555;
  background-color: rgba(255, 255, 255, 0.04);
}

.action-btn--remove {
  background: none;
  border: 1px solid rgba(255, 82, 82, 0.4);
  color: #ff5252;
}

.action-btn--remove:hover:not(:disabled) {
  background-color: rgba(255, 82, 82, 0.08);
  border-color: #ff5252;
}

.action-btn--remove:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn .pi {
  font-size: 0.8rem;
}

/* ── Modal ── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.modal-card {
  background-color: var(--color-card);
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  padding: 2rem;
  width: 100%;
  max-width: 380px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.modal-title {
  font-family: 'Anton', sans-serif;
  font-size: 1.25rem;
  text-transform: uppercase;
  color: var(--color-text);
}

.modal-text {
  font-size: 0.9rem;
  color: var(--color-muted);
  margin-bottom: 0.5rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.modal-btn {
  font-size: 0.85rem;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  border-radius: 6px;
  padding: 0.5rem 1.25rem;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.modal-btn--cancel {
  background: none;
  border: 1px solid #3a3a3a;
  color: var(--color-muted);
}

.modal-btn--cancel:hover {
  border-color: #555;
  color: var(--color-text);
}

.modal-btn--confirm {
  background-color: #c62828;
  border: 1px solid #c62828;
  color: #fff;
}

.modal-btn--confirm:hover {
  background-color: #b71c1c;
  border-color: #b71c1c;
}

/* ── Fade transition ── */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
