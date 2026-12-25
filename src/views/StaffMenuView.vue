<script setup>
import { reactive, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api } from '@/services/brutalEats';

const route = useRoute();
const restaurant = ref(null);
const items = ref([]);
const pagination = ref({ page: 1, totalPages: 1 });
const loading = ref(true);
const busy = ref(false);
const error = ref('');
const filters = reactive({ search: '', minPrice: '', maxPrice: '', isAvailable: '', sort: '-price', page: 1, limit: 10 });
const form = reactive({ name: '', description: '', price: '', isAvailable: true });
const editing = ref('');
let timer;

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const [restaurantResult, menuResult] = await Promise.all([
      restaurant.value ? Promise.resolve({ data: restaurant.value }) : api.restaurant(route.params.id),
      api.menu({ ...filters, restaurant: route.params.id }),
    ]);
    restaurant.value = restaurantResult.data;
    items.value = menuResult.data;
    pagination.value = menuResult.pagination;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

watch(() => [filters.minPrice, filters.maxPrice, filters.isAvailable, filters.sort], () => { filters.page = 1; load(); });
watch(() => filters.search, () => {
  filters.page = 1;
  clearTimeout(timer);
  timer = setTimeout(load, 300);
});
watch(() => route.params.id, () => {
  restaurant.value = null;
  filters.page = 1;
  load();
}, { immediate: true });

function edit(item) {
  editing.value = item._id;
  Object.assign(form, { name: item.name, description: item.description || '', price: item.price, isAvailable: item.isAvailable });
}
function reset() {
  editing.value = '';
  Object.assign(form, { name: '', description: '', price: '', isAvailable: true });
}
async function save() {
  busy.value = true;
  error.value = '';
  try {
    const body = { ...form, price: Number(form.price) };
    if (editing.value) await api.updateMenuItem(editing.value, body);
    else await api.createMenuItem({ ...body, restaurant: route.params.id });
    reset();
    await load();
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
async function remove(item) {
  if (!window.confirm(`Delete ${item.name}?`)) return;
  error.value = '';
  try {
    await api.deleteMenuItem(item._id);
    await load();
  } catch (err) {
    error.value = err.message;
  }
}
</script>

<template>
  <RouterLink to="/staff/restaurants" class="subtle">← Restaurants</RouterLink>
  <span class="eyebrow" style="display:block;margin-top:18px">Staff workspace</span>
  <h1>Manage menu<span v-if="restaurant"> · {{ restaurant.name }}</span></h1>
  <section class="card" style="margin: 22px 0">
    <h2>{{ editing ? 'Edit menu item' : 'Add a menu item' }}</h2>
    <form class="inline-form" @submit.prevent="save">
      <label class="field">Name<input v-model.trim="form.name" required /></label>
      <label class="field">Description<input v-model.trim="form.description" /></label>
      <label class="field">Price<input v-model="form.price" type="number" min="0.5" step="0.01" required /></label>
      <label class="field">Availability<select v-model="form.isAvailable"><option :value="true">Available</option><option :value="false">Unavailable</option></select></label>
      <div class="row-actions"><button class="button button-accent" :disabled="busy">{{ busy ? 'Saving…' : editing ? 'Save item' : 'Add item' }}</button>
        <button v-if="editing" type="button" class="button button-quiet" @click="reset">Cancel</button></div>
    </form>
  </section>
  <div class="toolbar">
    <input v-model="filters.search" placeholder="Search menu…" aria-label="Search menu" />
    <input v-model="filters.minPrice" type="number" min="0" step="0.01" placeholder="Min price" aria-label="Minimum price" />
    <input v-model="filters.maxPrice" type="number" min="0" step="0.01" placeholder="Max price" aria-label="Maximum price" />
    <select v-model="filters.isAvailable" aria-label="Availability"><option value="">All items</option><option value="true">Available</option><option value="false">Unavailable</option></select>
    <select v-model="filters.sort" aria-label="Sort menu"><option value="-price">Price: high to low</option><option value="price">Price: low to high</option></select>
  </div>
  <p v-if="error" class="message">{{ error }}</p>
  <div v-if="loading" class="loading">Loading menu…</div>
  <div v-else-if="!items.length" class="empty">No menu items match. Add an item above.</div>
  <div v-else class="list">
    <article v-for="item in items" :key="item._id" class="list-item">
      <div><h3>{{ item.name }}</h3><span class="subtle">{{ item.description }} · ${{ item.price.toFixed(2) }} · {{ item.isAvailable ? 'Available' : 'Unavailable' }}</span></div>
      <div class="row-actions"><button class="button button-quiet" @click="edit(item)">Edit</button><button class="button button-danger" @click="remove(item)">Delete</button></div>
    </article>
  </div>
  <div v-if="pagination.totalPages > 1" class="pagination">
    <button class="button button-quiet" :disabled="filters.page <= 1" @click="filters.page--; load()">Previous</button>
    <span>Page {{ filters.page }} of {{ pagination.totalPages }}</span>
    <button class="button button-quiet" :disabled="filters.page >= pagination.totalPages" @click="filters.page++; load()">Next</button>
  </div>
</template>
