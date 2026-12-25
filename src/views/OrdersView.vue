<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '@/services/brutalEats';

const orders = ref([]);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    orders.value = (await api.orders({ limit: 100 })).data;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <span class="eyebrow">Your food journey</span><h1>My orders</h1>
  <p v-if="error" class="message">{{ error }}</p>
  <div v-else-if="loading" class="loading">Loading your orders…</div>
  <div v-else-if="!orders.length" class="empty">No orders yet. <RouterLink to="/">Pick something tasty</RouterLink></div>
  <div v-else class="list">
    <article v-for="order in orders" :key="order._id" class="list-item">
      <div>
        <h3>{{ order.restaurant?.name || 'Restaurant' }}</h3>
        <p class="subtle">{{ new Date(order.createdAt).toLocaleString() }} · {{ order.items.length }} item{{ order.items.length === 1 ? '' : 's' }}</p>
      </div>
      <div class="row-actions">
        <span class="status" :class="`status-${order.status}`">{{ order.status }}</span>
        <strong class="price">${{ order.total.toFixed(2) }}</strong>
        <RouterLink class="button button-quiet" :to="`/orders/${order._id}`">Track order</RouterLink>
      </div>
    </article>
  </div>
</template>
