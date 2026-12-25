<script setup>
import { ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();
const form = ref({ email: '', password: '' });
const error = ref(typeof route.query.message === 'string' ? route.query.message : '');
const busy = ref(false);

async function submit() {
  busy.value = true;
  error.value = '';
  try {
    await auth.signIn(form.value);
    const destination = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/';
    router.replace(destination);
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="form-card">
    <span class="eyebrow">Welcome back</span><h1>Sign in</h1>
    <p class="subtle">Sign in to place orders and manage your account.</p>
    <p v-if="error" class="message">{{ error }}</p>
    <form class="form-grid" @submit.prevent="submit">
      <label class="field">Email<input v-model.trim="form.email" type="email" autocomplete="email" required /></label>
      <label class="field">Password<input v-model="form.password" type="password" autocomplete="current-password" required /></label>
      <button class="button button-accent" :disabled="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
    </form>
    <p class="subtle">New to BrutalEats? <RouterLink to="/sign-up">Create an account</RouterLink></p>
  </section>
</template>
