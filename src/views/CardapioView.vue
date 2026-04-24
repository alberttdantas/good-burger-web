<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCardapio } from '@/composables/useCardapio'
import { usePedidoStore } from '@/stores/pedidoStore'
import { TipoItem, type MenuItem } from '@/types'
import MenuItemCard from '@/components/cardapio/MenuItemCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { heroBanner } from '@/assets/images'

const router = useRouter()
const pedidoStore = usePedidoStore()
const { itens, loading, error, carregar } = useCardapio()

onMounted(() => carregar())

interface GrupoCategoria {
  label: string
  tipos: TipoItem[]
}

const GRUPOS: GrupoCategoria[] = [
  { label: 'X-BURGERS', tipos: [TipoItem.XBurger, TipoItem.XEgg, TipoItem.XBacon] },
  { label: 'ACOMPANHAMENTOS', tipos: [TipoItem.BatatFrita] },
  { label: 'BEBIDAS', tipos: [TipoItem.Refrigerante] },
]

const itensPorCategoria = computed(() =>
  GRUPOS.map((grupo) => ({
    label: grupo.label,
    itens: itens.value.filter((item) => grupo.tipos.includes(item.tipo)),
  })).filter((grupo) => grupo.itens.length > 0),
)

function verBurgers() {
  document.getElementById('categoria-xburgers')?.scrollIntoView({ behavior: 'smooth' })
}

const categoriaMap: Record<number, string> = {
  0: 'X-BURGERS', 1: 'X-BURGERS', 2: 'X-BURGERS',
  3: 'ACOMPANHAMENTOS',
  4: 'BEBIDAS',
}

function handleAdicionar(item: MenuItem) {
  const tipoJaAdicionado = pedidoStore.itensSelecionados.some(
    (i) => Number(i.tipo) === Number(item.tipo),
  )
  if (!tipoJaAdicionado) {
    pedidoStore.adicionarItem({
      itemPedidoId: item.itemCardapioId,
      itemCardapioId: item.itemCardapioId,
      nome: item.nome,
      preco: item.preco,
      tipo: item.tipo,
    })
  }
  router.push({
    path: '/pedidos/novo',
    query: { categoria: categoriaMap[Number(item.tipo)] },
  })
}
</script>

<template>
  <div class="cardapio-page">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-left">
        <span class="hero-badge">CARDÁPIO DO DIA</span>
        <h1 class="hero-title">
          HAMBÚRGUERES QUE<br />
          <span class="hero-highlight">EXPLODEM</span> DE SABOR
        </h1>
        <p class="hero-subtitle">
          Feitos na hora, com ingredientes frescos e muito sabor.
        </p>
        <div class="hero-actions">
          <RouterLink to="/pedidos/novo">
            <BaseButton type="button">Montar Pedido</BaseButton>
          </RouterLink>
          <button class="ghost-btn" @click="verBurgers">Ver burgers ↓</button>
        </div>
      </div>

      <div class="hero-right">
        <img :src="heroBanner" alt="Hambúrguer Good Hamburger" class="hero-img" />
      </div>
    </section>

    <!-- Cardápio -->
    <section class="menu-section">
      <!-- Loading -->
      <div v-if="loading" class="state-msg">Carregando cardápio...</div>

      <!-- Erro -->
      <div v-else-if="error" class="state-msg state-msg--error">{{ error }}</div>

      <!-- Categorias -->
      <template v-else>
        <div
          v-for="grupo in itensPorCategoria"
          :key="grupo.label"
          class="categoria"
          :id="grupo.label === 'X-BURGERS' ? 'categoria-xburgers' : undefined"
        >
          <div class="categoria-header">
            <h2 class="categoria-titulo">
              {{ grupo.label }}<span class="dot">.</span>
            </h2>
            <span class="categoria-contagem">{{ grupo.itens.length }} ITENS</span>
          </div>
          <hr class="categoria-divider" />

          <div class="items-grid">
            <menu-item-card
              v-for="item in grupo.itens"
              :key="item.itemCardapioId"
              :item="item"
              @adicionar="handleAdicionar"
            />
          </div>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.cardapio-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 2rem 4rem;
}

/* ── Hero ── */
.hero {
  display: flex;
  align-items: center;
  gap: 2rem;
  background: linear-gradient(135deg, #1e1008 0%, #1a1a1a 60%);
  border: 1px solid #2a2a2a;
  border-radius: 16px;
  padding: 3.5rem 3rem;
  margin-bottom: 3.5rem;
  overflow: hidden;
  position: relative;
}

.hero::before {
  content: '';
  position: absolute;
  top: -80px;
  right: 30%;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(254, 100, 17, 0.12) 0%, transparent 70%);
  pointer-events: none;
}

.hero-left {
  flex: 1;
  min-width: 0;
}

.hero-badge {
  display: inline-block;
  background-color: rgba(254, 100, 17, 0.15);
  color: var(--color-primary);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.3rem 0.75rem;
  border-radius: 4px;
  margin-bottom: 1.25rem;
}

.hero-title {
  font-family: 'Anton', sans-serif;
  font-size: clamp(1.75rem, 3.5vw, 3rem);
  text-transform: uppercase;
  line-height: 1.1;
  color: var(--color-text);
  margin-bottom: 1rem;
}

.hero-highlight {
  color: var(--color-primary);
}

.hero-subtitle {
  color: var(--color-muted);
  font-size: 0.95rem;
  line-height: 1.6;
  margin-bottom: 2rem;
  max-width: 380px;
}

.hero-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.ghost-btn {
  background: none;
  border: 1px solid #3a3a3a;
  border-radius: 6px;
  color: var(--color-muted);
  font-size: 0.875rem;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  padding: 0.875rem 1.25rem;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.ghost-btn:hover {
  color: var(--color-text);
  border-color: #555;
}

.hero-right {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-img {
  width: 260px;
  height: 260px;
  object-fit: cover;
  border-radius: 50%;
  box-shadow: 0 8px 32px rgba(254, 100, 17, 0.3);
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-10px); }
}

/* ── Categorias ── */
.menu-section {
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

.categoria-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 0.875rem;
}

.categoria-titulo {
  font-family: 'Anton', sans-serif;
  font-size: 1.5rem;
  text-transform: uppercase;
  color: var(--color-text);
}

.dot {
  color: var(--color-primary);
}

.categoria-contagem {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--color-muted);
}

.categoria-divider {
  border: none;
  border-top: 1px solid #2a2a2a;
  margin-bottom: 1.5rem;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.25rem;
}

/* ── Estados ── */
.state-msg {
  text-align: center;
  padding: 4rem 0;
  color: var(--color-muted);
  font-size: 0.95rem;
}

.state-msg--error {
  color: #ff5252;
}
</style>
