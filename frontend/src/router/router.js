import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../pages/HomeView.vue';
import AuthView from '../pages/Auth.vue';

export let returnTo = '/';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Diski Home',
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: '/auth',
      name: 'Authorization',
      component: AuthView,
      meta: {},
    },
  ],
});

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth) {
    try {
      const res = await fetch('/api/auth');
      if (res.status === 401) {
        returnTo = to.fullPath;
        return '/auth';
      } else {
        console.log('успех');
        return true;
      }
    } catch {
      returnTo = to.fullPath;
      return '/auth';
    }
  } else {
    return true;
  }
});

export default router;
