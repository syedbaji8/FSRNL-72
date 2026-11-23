import { configureStore } from "@reduxjs/toolkit";
import authReducer, { loadProfile, logout } from "./authSlice.js";
import adminReducer from "./adminSlice.js";
import catalogReducer from "./catalogSlice.js";
import orderReducer from "./orderSlice.js";
import cartReducer, { saveCart } from "./cartSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    orders: orderReducer,
    catalog: catalogReducer,
    admin: adminReducer,
  },
});
//make cart persitant whenever cart changes
let lastItems = store.getState().cart.items;
store.subscribe(() => {
  const items = store.getState().cart.items;
  if (items !== lastItems) {
    lastItems = items;
    saveCart(items);
  }
});

//rehydration

if (localStorage.getItem("token")) store.dispatch(loadProfile());

//window event
window.addEventListener("auth:logout", () => store.dispatch(logout()));
