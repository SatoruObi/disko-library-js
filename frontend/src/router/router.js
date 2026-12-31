import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/pages/HomeView.vue';
import Auth from '@/pages/Auth.vue';
import LibraryLook from '@/pages/LibraryLook.vue';
import NewFilmView from '@/pages/NewFilmView.vue';
import ErrorView from '@/pages/ErrorView.vue';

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
      component: Auth,
      meta: {},
    },
    { path: '/library', redirect: '/library/all' },
    {
      path: '/library/:place/:page?',
      name: 'Library',
      component: LibraryLook,
      meta: { requiresAuth: true },
    },
    {
      path: '/newfilm/:place?',
      name: 'FilmCreation',
      component: NewFilmView,
      meta: { requiresAuth: true },
    },
    {
      path: '/error',
      name: 'error',
      component: ErrorView,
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
      } else if (!res.ok) {
        return '/error';
      } else {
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
