<script setup>
import { ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api } from '@/services/brutalEats';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const auth = useAuthStore();
const order = ref(null);
const loading = ref(true);
const error = ref('');
const actionMessage = ref('');
const actionBusy = ref(false);
const steps = ['pending', 'preparing', 'delivered'];
const progress = (status) => status === 'cancelled' ? 0 : steps.indexOf(status);

async function cancelOrder() {
  if (!window.confirm('Cancel this order?')) return;
  actionBusy.value = true;
  actionMessage.value = '';
  try {
    const updated = (await api.updateOrderStatus(order.value._id, 'cancelled')).data;
    order.value.status = updated.status;
  } catch (err) {
    actionMessage.value = err.message;
  } finally {
    actionBusy.value = false;
  }
}

watch(() => route.params.id, async () => {
  loading.value = true;
  error.value = '';
  actionMessage.value = '';
  try {
    order.value = (await api.order(route.params.id)).data;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}, { immediate: true });
</script>

<template>
  <RouterLink to="/orders" class="subtle">← My orders</RouterLink>
  <p v-if="error" class="message">{{ error }}</p>
  <div v-else-if="loading" class="loading">Loading order…</div>
  <template v-else-if="order">
    <section class="hero" style="margin-top: 20px">
      <span class="eyebrow">Order tracking</span>
      <h1>{{ order.status === 'delivered' ? 'Enjoy your meal!' : order.status === 'cancelled' ? 'Order cancelled' : 'Your order is on its way' }}</h1>
      <p>{{ order.restaurant?.name || 'Restaurant' }} · {{ new Date(order.createdAt).toLocaleString() }}</p>
      <button v-if="auth.user?.role === 'customer' && order.status === 'pending'"
        class="button button-danger" :disabled="actionBusy" @click="cancelOrder">
        {{ actionBusy ? 'Cancelling…' : 'Cancel order' }}
      </button>
      <p v-if="actionMessage" class="message">{{ actionMessage }}</p>
    </section>
    <div v-if="order.status !== 'cancelled'" class="list" style="grid-template-columns: repeat(3, 1fr)">
      <div v-for="(step, index) in steps" :key="step" class="card" :class="{ success: index <= progress(order.status) }">
        <span class="eyebrow">Step {{ index + 1 }}</span><h3>{{ step }}</h3>
        <span>{{ index < progress(order.status) ? 'Complete' : index === progress(order.status) ? 'Current' : 'Up next' }}</span>
      </div>
    </div>
    <div class="section-head"><div><span class="eyebrow">The good stuff</span><h2>Order details</h2></div></div>
    <div class="list">
      <article v-for="item in order.items" :key="item.menuItem" class="list-item">
        <span>{{ item.quantity }} × {{ item.name }}</span><strong>${{ (item.price * item.quantity).toFixed(2) }}</strong>
      </article>
      <article class="list-item"><strong>Total</strong><strong class="price">${{ order.total.toFixed(2) }}</strong></article>
    </div>
    <p v-if="order.driver" class="subtle">Your driver: {{ order.driver.name }} · {{ order.driver.phone }}</p>
  </template>
</template>
