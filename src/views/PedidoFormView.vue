<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCardapio } from '@/composables/useCardapio'
import { usePedidoStore } from '@/stores/pedidoStore'
import { TipoItem, type MenuItem } from '@/types'
import OrderSummary from '@/components/pedido/OrderSummary.vue'
import { imagensPorTipo } from '@/assets/images'

const route = useRoute()
const router = useRouter()
const pedidoStore = usePedidoStore()
const { itens, loading: loadingCardapio, carregar } = useCardapio()

const pedidoId = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
const modoEdicao = !!pedidoId

const loadingPedido = ref(false)

onMounted(async () => {
  if (!modoEdicao && pedidoStore.itensSelecionados.length === 0) {
    pedidoStore.limpar()
  }
  carregar()

  if (modoEdicao) {
    loadingPedido.value = true
    try {
      await pedidoStore.carregarDoPedido(pedidoId)
    } catch {
      erroConfirmar.value = 'Erro ao carregar o pedido para edição.'
    } finally {
      loadingPedido.value = false
    }
  }
})

onUnmounted(() => {
  pedidoStore.limpar()
})

// ── Tabs ──────────────────────────────────────────────────────────────
interface Grupo {
  label: string
  tipos: TipoItem[]
}

const GRUPOS: Grupo[] = [
  { label: 'X-BURGERS', tipos: [TipoItem.XBurger, TipoItem.XEgg, TipoItem.XBacon] },
  { label: 'ACOMPANHAMENTOS', tipos: [TipoItem.BatatFrita] },
  { label: 'BEBIDAS', tipos: [TipoItem.Refrigerante] },
]

const TIPOS_SANDUICHE = new Set([TipoItem.XBurger, TipoItem.XEgg, TipoItem.XBacon])

const categoriaInicial = route.query.categoria as string | undefined
const tabAtiva = ref(categoriaInicial ?? GRUPOS[0].label)

const itensDaTab = computed(() => {
  const grupo = GRUPOS.find((g) => g.label === tabAtiva.value)
  return grupo ? itens.value.filter((item) => grupo.tipos.includes(Number(item.tipo) as TipoItem)) : []
})

// ── Bloqueio de tipo já adicionado ────────────────────────────────────
function tipoJaAdicionado(item: MenuItem): boolean {
  const tipo = Number(item.tipo) as TipoItem
  if (TIPOS_SANDUICHE.has(tipo)) {
    return pedidoStore.itensSelecionados.some((i) => TIPOS_SANDUICHE.has(Number(i.tipo) as TipoItem))
  }
  return pedidoStore.itensSelecionados.some((i) => Number(i.tipo) === tipo)
}

// ── Adicionar item ─────────────────────────────────────────────────────
const erroAdicionar = ref<string | null>(null)
let erroTimeout: ReturnType<typeof setTimeout> | null = null

function adicionarItem(item: MenuItem) {
  const erro = pedidoStore.adicionarItem({
    itemPedidoId: item.itemCardapioId,
    itemCardapioId: item.itemCardapioId,
    nome: item.nome,
    preco: item.preco,
    tipo: item.tipo,
  })

  if (erro) {
    erroAdicionar.value = erro
    if (erroTimeout) clearTimeout(erroTimeout)
    erroTimeout = setTimeout(() => {
      erroAdicionar.value = null
    }, 3000)
  }
}

function formatarPreco(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// ── Confirmar pedido ───────────────────────────────────────────────────
const confirmando = ref(false)
const erroConfirmar = ref<string | null>(null)

async function handleConfirmar() {
  confirmando.value = true
  erroConfirmar.value = null
  try {
    if (modoEdicao) {
      await pedidoStore.editar(pedidoId)
    } else {
      await pedidoStore.criar()
    }
    await router.push({ name: 'pedidos' })
  } catch (e: unknown) {
    erroConfirmar.value = extrairMensagem(e, 'Erro ao confirmar pedido. Tente novamente.')
  } finally {
    confirmando.value = false
  }
}

function extrairMensagem(e: unknown, fallback: string): string {
  if (e && typeof e === 'object' && 'response' in e) {
    const res = (e as { response?: { data?: { message?: string; mensagem?: string } } }).response
    return res?.data?.message ?? res?.data?.mensagem ?? fallback
  }
  return fallback
}
</script>

<template>
  <div class="form-page">
    <!-- Topo -->
    <div class="page-top">
      <RouterLink class="back-link" to="/pedidos">← Voltar</RouterLink>
      <div>
        <h1 class="page-title">
          {{ modoEdicao ? 'EDITAR PEDIDO' : 'NOVO PEDIDO' }}<span class="dot">.</span>
        </h1>
        <p class="page-subtitle">
          {{ modoEdicao
            ? 'Ajuste os itens abaixo e confirme para salvar as alterações.'
            : 'Escolha os itens à esquerda — o resumo atualiza em tempo real.' }}
        </p>
      </div>
    </div>

    <!-- Loading do pedido em modo edição -->
    <div v-if="loadingPedido" class="state-msg">Carregando pedido...</div>

    <!-- Layout split -->
    <div v-else class="split-layout">
      <!-- Esquerda: seleção de itens -->
      <div class="content-left">
        <!-- Tabs -->
        <div class="tabs" role="tablist">
          <button
            v-for="grupo in GRUPOS"
            :key="grupo.label"
            class="tab"
            :class="{ 'tab--active': tabAtiva === grupo.label }"
            role="tab"
            :aria-selected="tabAtiva === grupo.label"
            @click="tabAtiva = grupo.label"
          >
            {{ grupo.label }}
          </button>
        </div>

        <!-- Aviso de item já adicionado -->
        <Transition name="fade">
          <div v-if="erroAdicionar" class="erro-adicionar" role="alert">
            ⚠️ {{ erroAdicionar }}
          </div>
        </Transition>

        <!-- Loading cardápio -->
        <div v-if="loadingCardapio" class="state-msg">Carregando cardápio...</div>

        <!-- Itens da tab -->
        <div v-else class="items-list">
          <div
            v-for="item in itensDaTab"
            :key="item.itemCardapioId"
            class="item-card"
            :class="{ 'item-card--taken': tipoJaAdicionado(item) }"
          >
            <img :src="imagensPorTipo[Number(item.tipo) as TipoItem]" :alt="item.nome" class="item-img" />

            <div class="item-info">
              <span class="item-nome">{{ item.nome }}</span>
              <span class="item-preco">{{ formatarPreco(item.preco) }}</span>
            </div>

            <button
              class="item-add-btn"
              :disabled="tipoJaAdicionado(item)"
              :title="tipoJaAdicionado(item) ? 'Tipo já adicionado ao pedido' : 'Adicionar ao pedido'"
              aria-label="Adicionar item"
              @click="adicionarItem(item)"
            >
              +
            </button>
          </div>

          <div v-if="itensDaTab.length === 0" class="state-msg">
            Nenhum item nesta categoria.
          </div>
        </div>
      </div>

      <!-- Direita: resumo -->
      <div class="content-right">
        <OrderSummary
          :loading="confirmando"
          :erro="erroConfirmar"
          @confirmar="handleConfirmar"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.form-page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem 2rem 4rem;
}

/* ── Topo ── */
.page-top {
  margin-bottom: 2rem;
}

.back-link {
  display: inline-flex;
  align-items: center;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-muted);
  text-decoration: none;
  margin-bottom: 1rem;
  transition: color 0.15s ease;
}

.back-link:hover {
  color: var(--color-text);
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

/* ── Layout ── */
.split-layout {
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
}

.content-left {
  flex: 1;
  min-width: 0;
}

.content-right {
  width: 340px;
  flex-shrink: 0;
  position: sticky;
  top: 84px;
}

/* ── Tabs ── */
.tabs {
  display: flex;
  gap: 0.375rem;
  margin-bottom: 1rem;
}

.tab {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-muted);
  background: none;
  border: 1px solid #2a2a2a;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
}

.tab:hover {
  color: var(--color-text);
  border-color: #3a3a3a;
}

.tab--active {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text);
}

.tab--active:hover {
  background-color: var(--color-primary-dark);
  border-color: var(--color-primary-dark);
}

/* ── Aviso inline ── */
.erro-adicionar {
  background-color: rgba(254, 100, 17, 0.1);
  border: 1px solid rgba(254, 100, 17, 0.35);
  border-radius: 6px;
  color: var(--color-primary);
  font-size: 0.825rem;
  font-weight: 500;
  padding: 0.625rem 0.875rem;
  margin-bottom: 1rem;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* ── Lista de itens ── */
.items-list {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.item-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  background-color: var(--color-card);
  border: 1px solid #2a2a2a;
  border-radius: 10px;
  padding: 0.875rem 1rem;
  transition: border-color 0.15s ease, opacity 0.15s ease;
}

.item-card:hover {
  border-color: #3a3a3a;
}

.item-card--taken {
  opacity: 0.45;
}

.item-img {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
  background-color: #2a2a2a;
}

.item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.item-nome {
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-text);
}

.item-preco {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-accent);
}

.item-add-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--color-primary);
  border: none;
  color: var(--color-text);
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.item-add-btn:hover:not(:disabled) {
  background-color: var(--color-primary-dark);
}

.item-add-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* ── Estados ── */
.state-msg {
  text-align: center;
  padding: 3rem 0;
  color: var(--color-muted);
  font-size: 0.9rem;
}
</style>
