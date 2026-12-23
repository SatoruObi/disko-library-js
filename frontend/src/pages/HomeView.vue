<script>
import { useHead } from '@unhead/vue';

export default {
  methods: {
    goToAuth() {
      this.$router.push('/auth');
    },
  },
  mounted() {
    useHead({ title: 'Начальная страница' });
  },
};
</script>

<style scoped src="@/styles/home.css"></style>

<style scoped>
div.body {
  background-image: url('@/components/images/mainscreen.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
}
</style>

<template>
  <div class="body">
    <h1>Главная</h1>
    <p>Это как index.html, но это Vue‑компонент.</p>
    <button @click="goToAuth">Перейти на About</button>
  </div>
</template>
