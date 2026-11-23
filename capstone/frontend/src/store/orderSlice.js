import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as orderAPI from "./orderAPI";
import { logout } from "./authSlice";

export const fetchOrders = createAsyncThunk("orders/fetch", () =>
  orderAPI.getMyOrders(),
);
export const placeOrder = createAsyncThunk("orders/place", (payload) =>
  orderAPI.placeOrder(payload),
);
export const cancelOrder = createAsyncThunk(
  "orders/cancel",
  ({ orderId, reason }) => orderAPI.cancelOrder(orderId, reason),
);

const orderSlice = createSlice({
  name: "orders",
  initialState: { items: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // don't show the previous user's orders after logout
      .addCase(logout, () => ({ items: [], status: "idle", error: null }))
      .addCase(fetchOrders.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = "succeeded";
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const i = state.items.findIndex((o) => o._id === action.payload._id);
        // keep the populated kitchen/items already in state
        if (i !== -1) {
          state.items[i].orderStatus = action.payload.orderStatus;
          state.items[i].paymentStatus = action.payload.paymentStatus;
          state.items[i].cancelReason = action.payload.cancelReason;
        }
      });
  },
});

export default orderSlice.reducer;
