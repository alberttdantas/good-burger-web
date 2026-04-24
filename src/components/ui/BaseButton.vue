<script setup lang="ts">
withDefaults(defineProps<{
  type?: 'button' | 'submit' | 'reset'
  block?: boolean
  disabled?: boolean
  loading?: boolean
}>(), {
  type: 'button',
  block: false,
  disabled: false,
  loading: false,
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="['base-btn', { 'base-btn--block': block }]"
  >
    <slot />
  </button>
</template>

<style scoped>
.base-btn {
  background-color: var(--color-primary);
  color: var(--color-text);
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border: none;
  border-radius: 6px;
  padding: 0.875rem 1.5rem;
  cursor: pointer;
  transition: background-color 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.base-btn:hover:not(:disabled) {
  background-color: var(--color-primary-dark);
}

.base-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.base-btn--block {
  width: 100%;
}
</style>
