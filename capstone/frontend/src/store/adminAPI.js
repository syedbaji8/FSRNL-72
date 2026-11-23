import api from "../api.js";
import { call } from "./http.js";

export const getStats = () => call(api.get("/admin/stats")).then((d) => d.stats);
export const getUsers = () => call(api.get("/admin/users")).then((d) => d.users);
export const getOrders = () => call(api.get("/admin/orders")).then((d) => d.orders);
export const updateOrder = (orderId, body) =>
  call(api.patch(`/admin/orders/${orderId}`, body)).then((d) => d.order);
export const deleteOrder = (orderId) =>
  call(api.delete(`/admin/orders/${orderId}`)).then(() => orderId);

export const getMyKitchens = () => call(api.get("/kitchen/mine")).then((d) => d.kitchens);
export const createKitchen = (formData) =>
  call(api.post("/kitchen", formData)).then((d) => d.kitchen);

export const addMenuItem = (kitchenId, formData) =>
  call(api.post(`/menu/${kitchenId}`, formData)).then((d) => d.menuItem);
export const updateMenuItem = (menuId, formData) =>
  call(api.put(`/menu/item/${menuId}`, formData)).then((d) => d.menuItem);
export const deleteMenuItem = (menuId) =>
  call(api.delete(`/menu/item/${menuId}`)).then(() => menuId);
