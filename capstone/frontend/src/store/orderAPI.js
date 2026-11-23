import api from "../api.js";
import { call } from "./http.js";

export const getMyOrders = () => call(api.get("/orders")).then((d) => d.orders);
export const cancelOrder = (orderId, cancelReason) =>
  call(api.patch(`/orders/${orderId}/cancel`, { cancelReason })).then((d) => d.order);
export const placeOrder = (payload) =>
  call(api.post("/orders", payload)).then((d) => d.order);
