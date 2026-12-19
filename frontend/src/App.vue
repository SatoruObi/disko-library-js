<script setup> 
import { useRouter } from 'vue-router'

const router = useRouter()
</script> 

<template>
  <div id="app">
    <!-- Сюда Vue Router будет вставлять нужную страницу -->
    <RouterView  />  
  </div>
</template> 
 