<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { logo } from '@/assets/images'

const router = useRouter()
const auth = useAuthStore()

async function handleLogout() {
  auth.logout()
  await router.push({ name: 'login' })
}
</script>

<template>
  <header class="app-header">
    <div class="header-inner">
      <RouterLink class="logo" to="/cardapio">
        <img :src="logo" alt="Good Hamburger" class="logo-img" />
        <span class="logo-text">GOOD HAMBURGER.</span>
      </RouterLink>

      <nav class="nav">
        <RouterLink class="nav-link" to="/cardapio" active-class="nav-link--active">
          ⚔️ CARDÁPIO
        </RouterLink>
        <RouterLink class="nav-link" to="/pedidos" active-class="nav-link--active">
          🛍️ PEDIDOS
        </RouterLink>
      </nav>

      <div class="user-area">
        <span class="user-greeting">Olá, {{ auth.usuario?.nome }}</span>
        <button class="logout-btn" @click="handleLogout">Sair →</button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 64px;
  background-color: #111111;
  border-bottom: 1px solid #2a2a2a;
  z-index: 100;
}

.header-inner {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: 100%;
  padding: 0 2rem;
}

/* ── Logo ── */
.logo {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  text-decoration: none;
}

.logo-img {
  height: 32px;
  width: auto;
  object-fit: contain;
}

.logo-text {
  font-weight: 800;
  font-size: 1.1rem;
  color: var(--color-text);
  letter-spacing: 0.06em;
}

/* ── Nav ── */
.nav {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.nav-link {
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--color-muted);
  text-decoration: none;
  padding: 0.45rem 0.875rem;
  border-radius: 6px;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.nav-link:hover {
  color: var(--color-text);
}

.nav-link--active {
  background-color: var(--color-primary);
  color: var(--color-text);
}

.nav-link--active:hover {
  background-color: var(--color-primary-dark);
  color: var(--color-text);
}

/* ── User area ── */
.user-area {
  display: flex;
  align-items: center;
  gap: 1rem;
  justify-content: flex-end;
}

.user-greeting {
  font-size: 0.875rem;
  color: var(--color-muted);
}

.logout-btn {
  background: none;
  border: 1px solid #3a3a3a;
  border-radius: 6px;
  color: var(--color-muted);
  font-size: 0.8rem;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  padding: 0.375rem 0.75rem;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.logout-btn:hover {
  color: var(--color-text);
  border-color: var(--color-text);
}
</style>
