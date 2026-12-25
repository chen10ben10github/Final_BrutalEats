<script setup>
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { api } from '@/services/brutalEats';
import { useCartStore } from '@/stores/cart';
import { useAuthStore } from '@/stores/auth';

const cart = useCartStore();
const auth = useAuthStore();
const router = useRouter();
const customerName = ref(auth.user?.name || '');
const phone = ref(auth.user?.phone || '');
const busy = ref(false);
const error = ref('');

async function checkout() {
  if (!cart.items.length) return;
  busy.value = true;
  error.value = '';
  try {
    const result = await api.createOrder({
      customerName: customerName.value,
      customerPhone: phone.value,
      restaurant: cart.restaurant._id,
      items: cart.items.map(({ menuItem, quantity }) => ({ menuItem, quantity })),
    });
    const id = result.data._id;
    cart.clear();
    router.push(`/orders/${id}`);
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <span class="eyebrow">Almost there</span><h1>Your cart</h1>
  <div v-if="!cart.items.length" class="empty">Your cart is hungry. <RouterLink to="/">Find a restaurant</RouterLink></div>
  <template v-else>
    <p class="subtle">Ordering from <strong>{{ cart.restaurant?.name }}</strong></p>
    <div class="list">
      <article v-for="item in cart.items" :key="item.menuItem" class="list-item">
        <div><h3>{{ item.name }}</h3><span class="subtle">${{ item.price.toFixed(2) }} each</span></div>
        <div class="row-actions">
          <button class="button button-quiet" @click="cart.setQuantity(item.menuItem, item.quantity - 1)">−</button>
          <strong>{{ item.quantity }}</strong>
          <button class="button button-quiet" @click="cart.setQuantity(item.menuItem, item.quantity + 1)">+</button>
        </div>
      </article>
    </div>
    <section class="card" style="margin-top: 18px; max-width: 520px">
      <div class="card-top"><h2>Total</h2><strong class="price">${{ cart.total.toFixed(2) }}</strong></div>
      <p class="subtle">The final total is calculated by the server at checkout.</p>
      <form class="form-grid" @submit.prevent="checkout">
        <label class="field">Recipient name<input v-model.trim="customerName" required autocomplete="name" /></label>
        <label class="field">Contact phone<input v-model.trim="phone" required autocomplete="tel" /></label>
        <p v-if="error" class="message">{{ error }}</p>
        <button class="button button-accent" :disabled="busy">{{ busy ? 'Placing order…' : 'Place order' }}</button>
      </form>
    </section>
  </template>
</template>
