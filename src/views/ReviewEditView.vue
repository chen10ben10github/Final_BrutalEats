<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/services/brutalEats';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const isOwner = ref(false);
const canDelete = computed(() => isOwner.value || auth.isStaff);
const form = ref({ rating: 5, comment: '' });
const loading = ref(true);
const busy = ref(false);
const error = ref('');

watch(() => route.params.id, async () => {
  loading.value = true;
  error.value = '';
  isOwner.value = false;
  try {
    const result = await api.review(route.params.id);
    isOwner.value = String(result.data.user) === String(auth.user?._id);
    if (!isOwner.value && !auth.isStaff) throw new Error('You can only view your own review');
    form.value = { rating: result.data.rating, comment: result.data.comment || '' };
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}, { immediate: true });

async function save() {
  busy.value = true;
  error.value = '';
  try {
    await api.updateReview(route.params.id, form.value);
    router.back();
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}

async function remove() {
  if (!window.confirm('Delete this review?')) return;
  busy.value = true;
  error.value = '';
  try {
    await api.deleteReview(route.params.id);
    router.push('/');
  } catch (err) {
    error.value = err.message;
    busy.value = false;
  }
}
</script>

<template>
  <section class="form-card">
    <p v-if="loading" class="loading">Loading review…</p>
    <template v-else>
      <span class="eyebrow">Your feedback</span><h2>Edit review</h2>
      <p v-if="error" class="message">{{ error }}</p>
      <form v-if="isOwner" class="form-grid" @submit.prevent="save">
        <label class="field">Rating
          <select v-model.number="form.rating"><option v-for="n in 5" :key="n" :value="n">{{ n }}</option></select>
        </label>
        <label class="field">Comment<textarea v-model="form.comment" maxlength="500"></textarea></label>
        <div class="row-actions">
          <button class="button button-dark" :disabled="busy">Save review</button>
          <button v-if="canDelete" type="button" class="button button-danger" :disabled="busy" @click="remove">Delete review</button>
        </div>
      </form>
      <button v-else-if="canDelete" class="button button-danger" :disabled="busy" @click="remove">Delete review</button>
    </template>
  </section>
</template>
