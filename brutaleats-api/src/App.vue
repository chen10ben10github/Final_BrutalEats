<script setup>
import { onMounted, ref } from 'vue'
import { getCoupons } from '@/services/couponService'

const coupons = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const result = await getCoupons()
    coupons.value = result.data
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
})
</script>
<template>
  <p v-if="loading">Loading...</p>
  <p v-else-if="error">{{ error }}</p>
  <p v-else-if="coupons.length === 0">No coupons yet.</p>
  <ul v-else>
    <li v-for="coupon in coupons" :key="coupon._id">{{ coupon.code }}</li>
  </ul>
</template>