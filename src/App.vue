<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { api } from '@/services/brutalEats';

const auth = useAuthStore();
const cart = useCartStore();
const router = useRouter();
const apiStatus = ref('Checking API…');
const apiError = ref('');

function handleUnauthorized() {
  const current = router.currentRoute.value;
  auth.signOut();
  if (current.meta.auth || current.meta.staff) {
    router.replace({ name: 'sign-in', query: { redirect: current.fullPath } });
  }
}

onMounted(async () => {
  window.addEventListener('brutaleats:unauthorized', handleUnauthorized);
  try {
    const result = await api.health();
    apiStatus.value = result.data;
  } catch (error) {
    apiStatus.value = 'API unavailable';
    apiError.value = error.message;
  }
});

onBeforeUnmount(() => window.removeEventListener('brutaleats:unauthorized', handleUnauthorized));

function signOut() {
  auth.signOut();
  router.push({ name: 'restaurants' });
}
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <RouterLink class="brand" to="/">
        <span class="brand-mark">B</span>
        <span>Brutal<span class="brand-accent">Eats</span></span>
      </RouterLink>
      <nav aria-label="Main navigation">
        <RouterLink to="/">Restaurants</RouterLink>
        <RouterLink v-if="auth.isSignedIn" to="/orders">My orders</RouterLink>
        <RouterLink to="/cart">Cart <span class="count">{{ cart.count }}</span></RouterLink>
        <template v-if="auth.isStaff">
          <RouterLink to="/staff/orders">Order desk</RouterLink>
          <RouterLink to="/staff/restaurants">Restaurants</RouterLink>
          <RouterLink to="/staff/drivers">Drivers</RouterLink>
        </template>
      </nav>
      <div class="account">
        <span v-if="auth.user" class="user-label">{{ auth.user.name }} · {{ auth.user.role }}</span>
        <button v-if="auth.isSignedIn" class="button button-quiet" @click="signOut">Sign out</button>
        <RouterLink v-else class="button button-dark" to="/sign-in">Sign in</RouterLink>
      </div>
    </header>

    <main class="main-content">
      <div class="api-status" :class="{ 'api-status-error': apiError }">
        <span class="status-dot"></span>
        {{ apiStatus }}<span v-if="apiError"> — {{ apiError }}</span>
      </div>
      <RouterView />
    </main>
    <footer class="footer">Good food, no drama. <span>BrutalEats · Phnom Penh</span></footer>
  </div>
</template>
