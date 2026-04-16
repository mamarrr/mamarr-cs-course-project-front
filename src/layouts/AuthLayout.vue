<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="auth-layout">
    <main class="auth-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at top, #f8fbff 0%, #f2f6fd 45%, #edf2fb 100%);
  padding: 1.25rem;
}

.auth-main {
  width: min(100%, 620px);
}
</style>
