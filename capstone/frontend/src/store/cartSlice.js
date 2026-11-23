import { createSlice, createSelector } from "@reduxjs/toolkit";

const KEY = "cart";

export const loadCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    // drop carts saved before items carried a kitchenId (old numeric ids)
    return saved.filter((i) => i.kitchenId);
  } catch {
    return [];
  }
};

export const saveCart = (items) => {
  localStorage.setItem(KEY, JSON.stringify(items));
};

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: loadCart() },
  reducers: {
    // payload: item object ({ id, name, price, ... })
    addItem(state, { payload }) {
      // an order can only contain dishes from one kitchen
      if (state.items.length && state.items[0].kitchenId !== payload.kitchenId)
        state.items = [];
      const existing = state.items.find((i) => i.id === payload.id);
      if (existing) existing.qty += 1;
      else state.items.push({ ...payload, qty: 1 });
    },
    // payload: item id
    increaseQty(state, { payload: id }) {
      const item = state.items.find((i) => i.id === id);
      if (item) item.qty += 1;
    },
    // removes the item when qty would drop to 0
    decreaseQty(state, { payload: id }) {
      const item = state.items.find((i) => i.id === id);
      if (!item) return;
      if (item.qty > 1) item.qty -= 1;
      else state.items = state.items.filter((i) => i.id !== id);
    },
    removeItem(state, { payload: id }) {
      state.items = state.items.filter((i) => i.id !== id);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addItem, increaseQty, decreaseQty, removeItem, clearCart } =
  cartSlice.actions;

const selectItems = (state) => state.cart.items;
export const selectCartCount = createSelector(selectItems, (items) =>
  items.reduce((n, i) => n + i.qty, 0),
);
export const selectCartTotal = createSelector(selectItems, (items) =>
  items.reduce((sum, i) => sum + i.price * i.qty, 0),
);

export const selectDeliveryFee = createSelector(
  selectItems,
  (items) => items[0]?.deliveryCharge ?? 0,
);

export default cartSlice.reducer;
