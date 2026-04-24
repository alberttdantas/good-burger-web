import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
    },
    {
      path: '/registro',
      name: 'registro',
      component: () => import('@/views/auth/RegistroView.vue'),
    },
    {
      path: '/',
      component: () => import('@/components/layout/AppLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          redirect: { name: 'cardapio' },
        },
        {
          path: 'cardapio',
          name: 'cardapio',
          component: () => import('@/views/CardapioView.vue'),
        },
        {
          path: 'pedidos',
          name: 'pedidos',
          component: () => import('@/views/PedidosView.vue'),
        },
        {
          path: 'pedidos/novo',
          name: 'pedido-novo',
          component: () => import('@/views/PedidoFormView.vue'),
        },
        {
          path: 'pedidos/:id/editar',
          name: 'pedido-editar',
          component: () => import('@/views/PedidoFormView.vue'),
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAutenticado) {
    return { name: 'login' }
  }

  if (auth.isAutenticado && (to.name === 'login' || to.name === 'registro')) {
    return { name: 'cardapio' }
  }
})

export default router
