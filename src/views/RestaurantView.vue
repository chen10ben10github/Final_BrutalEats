<script setup>
import { ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api } from '@/services/brutalEats';
import { useCartStore } from '@/stores/cart';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const auth = useAuthStore();
const restaurant = ref(null);
const menu = ref([]);
const reviews = ref([]);
const loading = ref(true);
const error = ref('');
const message = ref('');
const reviewForm = ref({ rating: 5, comment: '' });
const busy = ref(false);

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const [restaurantResult, menuResult, reviewResult] = await Promise.all([
      api.restaurant(route.params.id),
      api.menu({ restaurant: route.params.id, isAvailable: true, limit: 100 }),
      api.reviews(route.params.id, { limit: 20 }),
    ]);
    restaurant.value = restaurantResult.data;
    menu.value = menuResult.data;
    reviews.value = reviewResult.data;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function submitReview() {
  if (!auth.isSignedIn) return router.push({ name: 'sign-in', query: { redirect: route.fullPath } });
  busy.value = true;
  message.value = '';
  try {
    await api.createReview(restaurant.value._id, reviewForm.value);
    reviewForm.value = { rating: 5, comment: '' };
    message.value = 'Thanks for sharing your review.';
    await load();
  } catch (err) {
    message.value = err.message;
  } finally {
    busy.value = false;
  }
}

watch(() => route.params.id, load, { immediate: true });
</script>

<template>
  <p v-if="error" class="message">{{ error }}</p>
  <div v-else-if="loading" class="loading">Loading restaurant…</div>
  <template v-else-if="restaurant">
    <RouterLink to="/" class="subtle">← All restaurants</RouterLink>
    <section class="hero" style="margin-top: 20px">
      <span class="eyebrow">{{ restaurant.category }} · ★ {{ restaurant.rating.toFixed(1) }}</span>
      <h1>{{ restaurant.name }}</h1><p>{{ restaurant.address }} · {{ restaurant.phone || 'Phone not listed' }}</p>
      <span class="status">{{ restaurant.isOpen ? 'Open for orders' : 'Closed right now' }}</span>
    </section>
    <div class="section-head"><div><span class="eyebrow">Made fresh</span><h2>Menu</h2></div></div>
    <div v-if="!menu.length" class="empty">No available menu items right now.</div>
    <div v-else class="list">
      <article v-for="item in menu" :key="item._id" class="list-item">
        <div><h3>{{ item.name }}</h3><p class="subtle">{{ item.description }}</p></div>
        <div class="row-actions"><span class="price">${{ item.price.toFixed(2) }}</span>
          <button class="button button-accent" :disabled="!restaurant.isOpen" @click="cart.add(item, restaurant)">Add</button>
        </div>
      </article>
    </div>
    <div class="section-head"><div><span class="eyebrow">What people say</span><h2>Reviews</h2></div></div>
    <div v-if="!reviews.length" class="empty">Be the first to leave a review.</div>
    <div v-else class="list">
      <article v-for="review in reviews" :key="review._id" class="card">
        <div class="card-top"><strong>{{ review.customerName }}</strong><span class="rating">{{ '★'.repeat(review.rating) }}</span></div>
        <p>{{ review.comment || 'No comment' }}</p>
        <RouterLink v-if="auth.user && String(review.user) === String(auth.user._id)" class="subtle" :to="`/reviews/${review._id}/edit`">Edit your review</RouterLink>
      </article>
    </div>
    <form class="card form-grid" style="margin-top: 18px" @submit.prevent="submitReview">
      <h3>Leave a review</h3>
      <div class="inline-form">
        <label class="field">Rating
          <select v-model.number="reviewForm.rating"><option v-for="n in 5" :key="n" :value="n">{{ n }} star{{ n > 1 ? 's' : '' }}</option></select>
        </label>
      </div>
      <label class="field">Comment<textarea v-model="reviewForm.comment" maxlength="500" placeholder="How was it?"></textarea></label>
      <p v-if="message" class="message">{{ message }}</p>
      <button class="button button-dark" :disabled="busy">{{ busy ? 'Sending…' : 'Post review' }}</button>
    </form>
  </template>
</template>
