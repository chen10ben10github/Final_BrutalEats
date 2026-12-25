<script setup>
import { onMounted, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '@/services/brutalEats';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const restaurants = ref([]);
const loading = ref(true);
const busy = ref(false);
const error = ref('');
const form = reactive({ name: '', category: 'khmer', address: '', phone: '', isOpen: true });
const editing = ref('');

async function load() {
  loading.value = true;
  error.value = '';
  try {
    restaurants.value = (await api.restaurants({ limit: 100, sort: 'name' })).data;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

function edit(restaurant) {
  editing.value = restaurant._id;
  Object.assign(form, {
    name: restaurant.name, category: restaurant.category, address: restaurant.address,
    phone: restaurant.phone || '', isOpen: restaurant.isOpen,
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function reset() {
  editing.value = '';
  Object.assign(form, { name: '', category: 'khmer', address: '', phone: '', isOpen: true });
}

async function save() {
  busy.value = true;
  error.value = '';
  try {
    const body = { ...form };
    if (editing.value) await api.replaceRestaurant(editing.value, body);
    else await api.createRestaurant(body);
    reset();
    await load();
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}

async function remove(restaurant) {
  if (!window.confirm(`Delete ${restaurant.name}? The API will prevent deletion when it still has menu items or active orders.`)) return;
  error.value = '';
  try {
    await api.deleteRestaurant(restaurant._id);
    await load();
  } catch (err) {
    error.value = err.message;
  }
}

onMounted(load);
</script>

<template>
  <span class="eyebrow">Staff workspace</span><h1>Manage restaurants</h1>
  <section class="card" style="margin: 22px 0">
    <h2>{{ editing ? 'Edit restaurant' : 'Add a restaurant' }}</h2>
    <form class="inline-form" @submit.prevent="save">
      <label class="field">Name<input v-model.trim="form.name" required minlength="2" /></label>
      <label class="field">Category
        <select v-model="form.category"><option value="khmer">Khmer</option><option value="chinese">Chinese</option><option value="fast-food">Fast food</option><option value="drinks">Drinks</option><option value="other">Other</option></select>
      </label>
      <label class="field">Address<input v-model.trim="form.address" required /></label>
      <label class="field">Phone<input v-model.trim="form.phone" /></label>
      <label class="field">Status<select v-model="form.isOpen"><option :value="true">Open</option><option :value="false">Closed</option></select></label>
      <div class="row-actions">
        <button class="button button-accent" :disabled="busy">{{ busy ? 'Saving…' : editing ? 'Save changes' : 'Add restaurant' }}</button>
        <button v-if="editing" type="button" class="button button-quiet" @click="reset">Cancel</button>
      </div>
    </form>
  </section>
  <p v-if="error" class="message">{{ error }}</p>
  <div v-if="loading" class="loading">Loading restaurants…</div>
  <div v-else-if="!restaurants.length" class="empty">No restaurants yet. Add the first one above.</div>
  <div v-else class="list">
    <article v-for="restaurant in restaurants" :key="restaurant._id" class="list-item">
      <div><h3>{{ restaurant.name }}</h3><span class="subtle">{{ restaurant.address }} · {{ restaurant.category }}</span></div>
      <div class="row-actions">
        <RouterLink class="button button-quiet" :to="`/staff/restaurants/${restaurant._id}/menu`">Manage menu</RouterLink>
        <button class="button button-quiet" @click="edit(restaurant)">Edit</button>
        <button v-if="auth.user?.role === 'admin'" class="button button-danger" @click="remove(restaurant)">Delete</button>
      </div>
    </article>
  </div>
</template>
