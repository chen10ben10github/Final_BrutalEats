<script setup>
import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api } from '@/services/brutalEats';

defineProps({ notFound: { type: Boolean, default: false } });

const route = useRoute();
const router = useRouter();
const categories = ['khmer', 'chinese', 'fast-food', 'drinks', 'other'];
const sorts = ['-rating', 'rating', 'name'];
const pageFromQuery = Number(route.query.page);
const initialCategory = typeof route.query.category === 'string' && categories.includes(route.query.category)
  ? route.query.category
  : '';
const initialSort = typeof route.query.sort === 'string' && sorts.includes(route.query.sort)
  ? route.query.sort
  : '-rating';
const restaurants = ref([]);
const pagination = ref({ page: 1, totalPages: 1, total: 0 });
const loading = ref(true);
const error = ref('');
const filters = reactive({
  search: typeof route.query.search === 'string' ? route.query.search : '',
  category: initialCategory,
  sort: initialSort,
  page: Number.isInteger(pageFromQuery) && pageFromQuery > 0 ? pageFromQuery : 1,
  limit: 9,
});
let timer;
let applyingRoute = false;

function queryForFilters() {
  const query = {};
  if (filters.search.trim()) query.search = filters.search.trim();
  if (filters.category) query.category = filters.category;
  if (filters.sort !== '-rating') query.sort = filters.sort;
  if (filters.page > 1) query.page = String(filters.page);
  return query;
}

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const query = queryForFilters();
    if (JSON.stringify(query) !== JSON.stringify(route.query)) {
      await router.replace({ path: '/', query });
    }
    const result = await api.restaurants(filters);
    restaurants.value = result.data;
    pagination.value = result.pagination;
    filters.page = result.pagination.page;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

watch(() => [filters.category, filters.sort], () => {
  if (applyingRoute) return;
  filters.page = 1;
  load();
}, { flush: 'sync' });
watch(() => filters.search, () => {
  if (applyingRoute) return;
  filters.page = 1;
  clearTimeout(timer);
  timer = setTimeout(load, 300);
}, { flush: 'sync' });
watch(() => route.query, (query) => {
  const page = Number(query.page);
  const next = {
    search: typeof query.search === 'string' ? query.search : '',
    category: typeof query.category === 'string' && categories.includes(query.category) ? query.category : '',
    sort: typeof query.sort === 'string' && sorts.includes(query.sort) ? query.sort : '-rating',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
  if (next.search === filters.search && next.category === filters.category
    && next.sort === filters.sort && next.page === filters.page) return;
  applyingRoute = true;
  clearTimeout(timer);
  Object.assign(filters, next);
  applyingRoute = false;
  load();
});
onMounted(load);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div v-if="notFound" class="message">That page could not be found. <RouterLink to="/">Go to restaurants</RouterLink></div>
  <template v-else>
    <section class="hero">
      <span class="eyebrow">Good food around Phnom Penh</span>
      <h1>Find your next<br />favorite bite.</h1>
      <p>Explore local kitchens, order what you love, and let the good stuff come to you.</p>
    </section>
    <div class="section-head">
      <div><span class="eyebrow">The neighborhood menu</span><h2>Restaurants</h2></div>
      <span class="subtle">{{ pagination.total }} places</span>
    </div>
    <div class="toolbar">
      <input v-model="filters.search" aria-label="Search restaurants" placeholder="Search restaurants…" />
      <select v-model="filters.category" aria-label="Filter by category">
        <option value="">All categories</option><option value="khmer">Khmer</option>
        <option value="chinese">Chinese</option><option value="fast-food">Fast food</option>
        <option value="drinks">Drinks</option><option value="other">Other</option>
      </select>
      <select v-model="filters.sort" aria-label="Sort restaurants">
        <option value="-rating">Top rated</option><option value="rating">Lowest rated</option><option value="name">Name</option>
      </select>
    </div>
    <p v-if="error" class="message">{{ error }}</p>
    <div v-else-if="loading" class="loading">Finding good food…</div>
    <div v-else-if="!restaurants.length" class="empty">No restaurants match those filters yet.</div>
    <div v-else class="cards">
      <article v-for="restaurant in restaurants" :key="restaurant._id" class="card restaurant-card">
        <div class="card-top"><span class="tag">{{ restaurant.category }}</span><span class="rating">★ {{ restaurant.rating.toFixed(1) }}</span></div>
        <h3>{{ restaurant.name }}</h3>
        <p class="subtle">{{ restaurant.address }}</p>
        <div class="card-bottom">
          <span class="subtle">{{ restaurant.isOpen ? 'Open now' : 'Currently closed' }}</span>
          <RouterLink class="button button-dark" :to="`/restaurants/${restaurant._id}`">View menu →</RouterLink>
        </div>
      </article>
    </div>
    <div v-if="!loading && pagination.totalPages > 1" class="pagination">
      <button class="button button-quiet" :disabled="!pagination.hasPrevPage" @click="filters.page--; load()">Previous</button>
      <span>Page {{ filters.page }} of {{ pagination.totalPages }}</span>
      <button class="button button-quiet" :disabled="!pagination.hasNextPage" @click="filters.page++; load()">Next</button>
    </div>
  </template>
</template>
