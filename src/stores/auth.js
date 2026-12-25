import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { authService } from '@/services/authService';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(sessionStorage.getItem('brutaleats-token') || '');
  const user = ref(null);
  const isSignedIn = computed(() => Boolean(token.value && user.value));
  const isStaff = computed(() => ['staff', 'admin'].includes(user.value?.role));

  function setSession(data) {
    token.value = data.token;
    user.value = data.user;
    sessionStorage.setItem('brutaleats-token', data.token);
  }

  async function signIn(credentials) {
    setSession((await authService.signIn(credentials)).data);
  }

  async function signUp(details) {
    setSession((await authService.signUp(details)).data);
  }

  async function loadUser() {
    if (!token.value) return;
    try {
      user.value = (await authService.currentUser()).data;
    } catch (error) {
      if (error.status === 401) signOut();
      else throw error;
    }
  }

  function signOut() {
    token.value = '';
    user.value = null;
    sessionStorage.removeItem('brutaleats-token');
  }

  return { token, user, isSignedIn, isStaff, signIn, signUp, loadUser, signOut };
});
