<script>
import { useHead } from '@unhead/vue';
import router from '../router/router.js';

import { returnTo } from '../router/router.js';
import { callWithErrorHandling } from 'vue';

export default {
  data() {
    return {
      opened: false,
      btnh: 0,
      observer: '',
      login: '',
      password: '',
      errorstate: '',
    };
  },
  setup() {
    useHead({ title: 'Авторизация' });
  },
  mounted() {
    this.observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target.id === 'login')
          this.btnh = entry.borderBoxSize[0].blockSize;
      }
    });

    this.observer.observe(this.$refs.login_input);
  },
  beforeUnmount() {
    this.observer.disconnect();
  },
  methods: {
    async authing() {
      console.log(this.login);

      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          login: this.login,
          password: this.password,
        }),
      });

      if (response.status === 200) {
        router.push(returnTo);
      } else if (response.status === 500) {
        this.errorstate = 'Неполадки на сервере';
      } else if (response.status === 401) {
        this.errorstate = 'Неверный логин или пароль';
        this.password = '';
      }
    },
  },
};
</script>

<style scoped src="../styles/auth.css"></style>

<style scoped>
div.body {
  background-image: url('@/components/images/auth.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  display: grid;
  justify-content: center;
  align-content: center;
}
</style>

<template>
  <div class="body">
    <form @submit.prevent="authing">
      <div class="auth-window">
        <h1>Авторизация</h1>

        <div class="input-params">
          <input
            type="text"
            id="login"
            ref="login_input"
            autocomplete="username"
            v-model="login"
            required="true"
          />

          <div class="password-enter">
            <input
              :type="opened ? 'text' : 'password'"
              id="pass"
              autocomplete="current-password"
              v-model="password"
              required="true"
            />

            <button
              type="button"
              :class="opened ? 'eye-open' : 'eye-closed'"
              @click="this.opened = !this.opened"
              :style="{
                width: btnh + 'px',
              }"
            ></button>
          </div>

          <span class="error-message">{{
            errorstate
          }}</span>
        </div>
        <button type="submit">Войти</button>
      </div>
    </form>
  </div>
</template>
