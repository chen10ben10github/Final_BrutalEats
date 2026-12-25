<script setup>
import { onMounted, ref } from 'vue';
import { api } from '@/services/brutalEats';

const orders = ref([]);
const drivers = ref([]);
const loading = ref(true);
const error = ref('');
const busyId = ref('');
const statuses = {
  pending: ['preparing', 'cancelled'],
  preparing: ['delivered'],
  delivered: [],
  cancelled: [],
};

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const [orderResult, driverResult] = await Promise.all([
      api.orders({ limit: 100 }),
      api.drivers({ isAvailable: true, limit: 100 }),
    ]);
    orders.value = orderResult.data;
    drivers.value = driverResult.data;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function changeStatus(order, status) {
  busyId.value = order._id;
  error.value = '';
  try {
    await api.updateOrderStatus(order._id, status);
    await load();
  } catch (err) {
    error.value = err.message;
  } finally {
    busyId.value = '';
  }
}

async function assign(order, event) {
  const driver = event.target.value;
  if (!driver) return;
  busyId.value = order._id;
  error.value = '';
  try {
    await api.assignDriver(order._id, driver);
    await load();
  } catch (err) {
    error.value = err.message;
  } finally {
    busyId.value = '';
  }
}

async function remove(order) {
  if (!window.confirm('Delete this pending or cancelled order?')) return;
  busyId.value = order._id;
  error.value = '';
  try {
    await api.deleteOrder(order._id);
    await load();
  } catch (err) {
    error.value = err.message;
  } finally {
    busyId.value = '';
  }
}

onMounted(load);
</script>

<template>
  <span class="eyebrow">Staff workspace</span><h1>Order desk</h1>
  <p v-if="error" class="message">{{ error }}</p>
  <div v-if="loading" class="loading">Loading orders…</div>
  <div v-else-if="!orders.length" class="empty">No orders to manage.</div>
  <div v-else class="list">
    <article v-for="order in orders" :key="order._id" class="card">
      <div class="card-top">
        <div><h3>{{ order.customerName }} · {{ order.restaurant?.name || 'Restaurant' }}</h3>
          <p class="subtle">{{ order.customerPhone }} · {{ new Date(order.createdAt).toLocaleString() }}</p></div>
        <span class="status" :class="`status-${order.status}`">{{ order.status }}</span>
      </div>
      <p>{{ order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ') }}</p>
      <div class="card-bottom">
        <strong class="price">${{ order.total.toFixed(2) }}</strong>
        <div class="row-actions">
          <button v-for="status in statuses[order.status]" :key="status" class="button button-quiet"
            :disabled="busyId === order._id" @click="changeStatus(order, status)">{{ status }}</button>
          <select v-if="!order.driver && ['pending','preparing'].includes(order.status)"
            :disabled="busyId === order._id || !drivers.length" @change="assign(order, $event)">
            <option value="">{{ drivers.length ? 'Assign driver…' : 'No free drivers' }}</option>
            <option v-for="driver in drivers" :key="driver._id" :value="driver._id">{{ driver.name }} · {{ driver.vehicle }}</option>
          </select>
          <button v-if="['pending','cancelled'].includes(order.status)" class="button button-danger"
            :disabled="busyId === order._id" @click="remove(order)">Delete</button>
        </div>
      </div>
    </article>
  </div>
</template>
