<script setup>
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const form = ref({ name: '', email: '', phone: '', password: '' });
const error = ref('');
const busy = ref(false);

async function submit() {
  busy.value = true;
  error.value = '';
  try {
    await auth.signUp(form.value);
    router.replace('/');
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="form-card">
    <span class="eyebrow">Join the table</span><h1>Create account</h1>
    <p class="subtle">New accounts are always created with customer access.</p>
    <p v-if="error" class="message">{{ error }}</p>
    <form class="form-grid" @submit.prevent="submit">
      <label class="field">Name<input v-model.trim="form.name" autocomplete="name" minlength="2" required /></label>
      <label class="field">Email<input v-model.trim="form.email" type="email" autocomplete="email" required /></label>
      <label class="field">Phone<input v-model.trim="form.phone" type="tel" autocomplete="tel" /></label>
      <label class="field">Password<input v-model="form.password" type="password" autocomplete="new-password" minlength="8" required /><span class="subtle">At least 8 characters.</span></label>
      <button class="button button-accent" :disabled="busy">{{ busy ? 'Creating account…' : 'Create account' }}</button>
    </form>
    <p class="subtle">Already have an account? <RouterLink to="/sign-in">Sign in</RouterLink></p>
  </section>
</template>
