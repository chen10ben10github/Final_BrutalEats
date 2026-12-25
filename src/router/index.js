import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import RestaurantsView from '@/views/RestaurantsView.vue';
import RestaurantView from '@/views/RestaurantView.vue';
import ReviewEditView from '@/views/ReviewEditView.vue';
import CartView from '@/views/CartView.vue';
import OrdersView from '@/views/OrdersView.vue';
import OrderView from '@/views/OrderView.vue';
import StaffOrdersView from '@/views/StaffOrdersView.vue';
import StaffRestaurantsView from '@/views/StaffRestaurantsView.vue';
import StaffMenuView from '@/views/StaffMenuView.vue';
import StaffDriversView from '@/views/StaffDriversView.vue';
import SignInView from '@/views/SignInView.vue';
import SignUpView from '@/views/SignUpView.vue';

const routes = [
  { path: '/', name: 'restaurants', component: RestaurantsView },
  { path: '/restaurants/:id', name: 'restaurant', component: RestaurantView },
  { path: '/reviews/:id/edit', name: 'review-edit', component: ReviewEditView, meta: { auth: true } },
  { path: '/cart', name: 'cart', component: CartView, meta: { auth: true } },
  { path: '/orders', name: 'orders', component: OrdersView, meta: { auth: true } },
  { path: '/orders/:id', name: 'order', component: OrderView, meta: { auth: true } },
  { path: '/staff/orders', name: 'staff-orders', component: StaffOrdersView, meta: { staff: true } },
  { path: '/staff/restaurants', name: 'staff-restaurants', component: StaffRestaurantsView, meta: { staff: true } },
  { path: '/staff/restaurants/:id/menu', name: 'staff-menu', component: StaffMenuView, meta: { staff: true } },
  { path: '/staff/drivers', name: 'staff-drivers', component: StaffDriversView, meta: { staff: true } },
  { path: '/sign-in', name: 'sign-in', component: SignInView, meta: { guest: true } },
  { path: '/sign-up', name: 'sign-up', component: SignUpView, meta: { guest: true } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: RestaurantsView, props: { notFound: true } },
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (auth.token && !auth.user) {
    try {
      await auth.loadUser();
    } catch (error) {
      return { name: 'sign-in', query: { message: error.message } };
    }
  }
  if (to.meta.guest && auth.isSignedIn) return { name: 'restaurants' };
  if (to.meta.auth && !auth.isSignedIn) return { name: 'sign-in', query: { redirect: to.fullPath } };
  if (to.meta.staff && !auth.isStaff) return auth.isSignedIn ? { name: 'restaurants' } : { name: 'sign-in' };
});

export default router;
