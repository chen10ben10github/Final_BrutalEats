<script setup>
import { onMounted, reactive, ref } from 'vue';
import { api } from '@/services/brutalEats';

const drivers = ref([]);
const loading = ref(true);
const busy = ref(false);
const error = ref('');
const form = reactive({ name: '', phone: '', vehicle: 'motorbike', isAvailable: true });

async function load() {
  loading.value = true;
  error.value = '';
  try {
    drivers.value = (await api.drivers({ limit: 100 })).data;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
async function addDriver() {
  busy.value = true;
  error.value = '';
  try {
    await api.createDriver({ ...form });
    Object.assign(form, { name: '', phone: '', vehicle: 'motorbike', isAvailable: true });
    await load();
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
async function toggle(driver) {
  error.value = '';
  try {
    await api.updateDriver(driver._id, { isAvailable: !driver.isAvailable });
    await load();
  } catch (err) {
    error.value = err.message;
  }
}
async function remove(driver) {
  if (!window.confirm(`Delete driver ${driver.name}?`)) return;
  error.value = '';
  try {
    await api.deleteDriver(driver._id);
    await load();
  } catch (err) {
    error.value = err.message;
  }
}
onMounted(load);
</script>

<template>
  <span class="eyebrow">Staff workspace</span><h1>Manage drivers</h1>
  <section class="card" style="margin: 22px 0">
    <h2>Add a driver</h2>
    <form class="inline-form" @submit.prevent="addDriver">
      <label class="field">Name<input v-model.trim="form.name" required /></label>
      <label class="field">Phone<input v-model.trim="form.phone" required /></label>
      <label class="field">Vehicle<select v-model="form.vehicle"><option value="motorbike">Motorbike</option><option value="tuktuk">Tuk tuk</option><option value="car">Car</option></select></label>
      <button class="button button-accent" :disabled="busy">{{ busy ? 'Adding…' : 'Add driver' }}</button>
    </form>
  </section>
  <p v-if="error" class="message">{{ error }}</p>
  <div v-if="loading" class="loading">Loading drivers…</div>
  <div v-else-if="!drivers.length" class="empty">No drivers yet.</div>
  <div v-else class="list">
    <article v-for="driver in drivers" :key="driver._id" class="list-item">
      <div><h3>{{ driver.name }}</h3><span class="subtle">{{ driver.phone }} · {{ driver.vehicle }}</span></div>
      <div class="row-actions">
        <span class="status">{{ driver.isAvailable ? 'Available' : 'Busy' }}</span>
        <button class="button button-quiet" @click="toggle(driver)">{{ driver.isAvailable ? 'Mark busy' : 'Mark available' }}</button>
        <button class="button button-danger" @click="remove(driver)">Delete</button>
      </div>
    </article>
  </div>
</template>
