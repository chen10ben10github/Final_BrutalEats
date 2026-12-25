import { defineStore } from 'pinia';

const readCart = () => {
  try {
    return JSON.parse(localStorage.getItem('brutaleats-cart') || '[]');
  } catch {
    return [];
  }
};

export const useCartStore = defineStore('cart', {
  state: () => ({ restaurant: null, items: readCart() }),
  getters: {
    count: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
    total: (state) => state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  },
  actions: {
    persist() {
      localStorage.setItem('brutaleats-cart', JSON.stringify(this.items));
    },
    add(item, restaurant) {
      if (this.restaurant && this.restaurant._id !== restaurant._id) this.items = [];
      this.restaurant = restaurant;
      const current = this.items.find((entry) => entry.menuItem === item._id);
      if (current) current.quantity += 1;
      else this.items.push({ menuItem: item._id, name: item.name, price: item.price, quantity: 1 });
      this.persist();
    },
    setQuantity(id, quantity) {
      const item = this.items.find((entry) => entry.menuItem === id);
      if (!item) return;
      if (quantity < 1) this.items = this.items.filter((entry) => entry.menuItem !== id);
      else item.quantity = quantity;
      if (!this.items.length) this.restaurant = null;
      this.persist();
    },
    clear() {
      this.items = [];
      this.restaurant = null;
      this.persist();
    },
  },
});
