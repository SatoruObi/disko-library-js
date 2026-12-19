<template>
  <h1>Главная</h1>
  <p>Это как index.html, но это Vue‑компонент.</p>
  <button @click="goToAbout">Перейти на About</button>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
const goToAbout = () => router.push('/about')
</script>  