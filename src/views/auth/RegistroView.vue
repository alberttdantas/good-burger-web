<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import BaseButton from '@/components/ui/BaseButton.vue'
import { logo } from '@/assets/images'

const { registrar } = useAuth()

const nome = ref('')
const email = ref('')
const senha = ref('')
const erro = ref<string | null>(null)
const loading = ref(false)

async function handleSubmit() {
  erro.value = null
  loading.value = true
  try {
    await registrar(nome.value, email.value, senha.value)
  } catch (e: unknown) {
    erro.value = extrairMensagem(e, 'Erro ao criar conta. Tente novamente.')
  } finally {
    loading.value = false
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
  <div class="auth-layout">
    <!-- Imagem — lado esquerdo -->
    <div class="image-side">
      <div class="image-overlay"></div>
      <p class="slogan">JUNTE-SE AO<br>CLUBE DO SABOR.</p>
    </div>

    <!-- Formulário — lado direito -->
    <div class="form-side">
      <div class="form-container">
        <div class="logo">
          <img :src="logo" alt="Good Hamburger" class="logo-img" />
          <span class="logo-text">GOOD HAMBURGER.</span>
        </div>

        <h1 class="title">CRIAR CONTA<span class="dot">.</span></h1>
        <p class="subtitle">Leva menos de um minuto.</p>

        <form class="form" @submit.prevent="handleSubmit" novalidate>
          <div class="field">
            <label for="nome">Nome completo</label>
            <input
              id="nome"
              v-model="nome"
              type="text"
              placeholder="Seu nome"
              autocomplete="name"
              required
            />
          </div>

          <div class="field">
            <label for="email">E-mail</label>
            <input
              id="email"
              v-model="email"
              type="email"
              placeholder="seu@email.com"
              autocomplete="email"
              required
            />
          </div>

          <div class="field">
            <label for="senha">Senha</label>
            <input
              id="senha"
              v-model="senha"
              type="password"
              placeholder="Mínimo 6 caracteres"
              autocomplete="new-password"
              minlength="6"
              required
            />
          </div>

          <p v-if="erro" class="error-msg" role="alert">{{ erro }}</p>

          <BaseButton type="submit" :block="true" :loading="loading" :disabled="loading">
            {{ loading ? 'Criando...' : 'Criar Conta' }}
          </BaseButton>
        </form>

        <p class="auth-link">
          Já tem conta?
          <RouterLink to="/login">Entrar</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-layout {
  display: flex;
  min-height: 100vh;
}

/* ── Imagem ── */
.image-side {
  position: relative;
  width: 50%;
  background-image: url('@/assets/images/principal-01.jpg');
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: flex-end;
  padding: 2.5rem;
}

.image-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 60%);
}

.slogan {
  position: relative;
  z-index: 1;
  font-family: 'Anton', sans-serif;
  font-size: clamp(1.5rem, 2.5vw, 2rem);
  text-transform: uppercase;
  color: #ffffff;
  line-height: 1.2;
}

/* ── Formulário ── */
.form-side {
  width: 50%;
  background: linear-gradient(160deg, #1a1a1a 0%, #1f0d06 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
}

.form-container {
  width: 100%;
  max-width: 420px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 3rem;
}

.logo-img {
  height: 36px;
  width: auto;
  object-fit: contain;
}

.logo-text {
  font-weight: 800;
  font-size: 1.25rem;
  color: var(--color-text);
  letter-spacing: 0.06em;
}

.title {
  font-family: 'Anton', sans-serif;
  font-size: clamp(2rem, 4vw, 2.75rem);
  color: var(--color-text);
  text-transform: uppercase;
  line-height: 1;
  margin-bottom: 0.625rem;
}

.dot {
  color: var(--color-primary);
}

.subtitle {
  color: var(--color-muted);
  font-size: 0.95rem;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.field label {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-text);
}

.field input {
  background-color: #252525;
  border: 1px solid #333;
  border-radius: 6px;
  padding: 0.8125rem 1rem;
  color: var(--color-text);
  font-size: 0.95rem;
  font-family: 'Inter', sans-serif;
  outline: none;
  transition: border-color 0.2s ease;
  width: 100%;
}

.field input::placeholder {
  color: var(--color-muted);
}

.field input:focus {
  border-color: var(--color-primary);
}

.error-msg {
  color: #ff5252;
  font-size: 0.85rem;
  padding: 0.75rem 1rem;
  background-color: rgba(255, 82, 82, 0.1);
  border-left: 3px solid #ff5252;
  border-radius: 4px;
}

.auth-link {
  margin-top: 1.5rem;
  text-align: center;
  color: var(--color-muted);
  font-size: 0.875rem;
}

.auth-link a {
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
  margin-left: 0.25rem;
}

.auth-link a:hover {
  color: var(--color-primary-dark);
}
</style>
