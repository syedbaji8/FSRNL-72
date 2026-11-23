import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as adminAPI from "./adminAPI";
import * as catalogAPI from "./catalogAPI";
import { logout } from "./authSlice";
import { fetchCatalog } from "./catalogSlice";

export const fetchStats = createAsyncThunk("admin/stats", adminAPI.getStats);
export const fetchUsers = createAsyncThunk("admin/users", adminAPI.getUsers);
export const fetchAllOrders = createAsyncThunk("admin/orders", adminAPI.getOrders);
export const updateOrder = createAsyncThunk("admin/updateOrder", ({ orderId, ...body }) =>
  adminAPI.updateOrder(orderId, body),
);
export const deleteOrder = createAsyncThunk("admin/deleteOrder", adminAPI.deleteOrder);

export const fetchMyKitchens = createAsyncThunk("admin/kitchens", adminAPI.getMyKitchens);
export const fetchKitchenMenu = createAsyncThunk("admin/kitchenMenu", async (kitchenId) => ({
  kitchenId,
  menu: await catalogAPI.getKitchenMenu(kitchenId),
}));

// kitchen/menu writes also refresh the public catalog shown to customers
export const createKitchen = createAsyncThunk(
  "admin/createKitchen",
  async (formData, { dispatch }) => {
    const kitchen = await adminAPI.createKitchen(formData);
    dispatch(fetchCatalog());
    return kitchen;
  },
);
export const addMenuItem = createAsyncThunk(
  "admin/addMenuItem",
  async ({ kitchenId, formData }, { dispatch }) => {
    const menuItem = await adminAPI.addMenuItem(kitchenId, formData);
    dispatch(fetchCatalog());
    return { kitchenId, menuItem };
  },
);
export const updateMenuItem = createAsyncThunk(
  "admin/updateMenuItem",
  async ({ kitchenId, menuId, formData }, { dispatch }) => {
    const menuItem = await adminAPI.updateMenuItem(menuId, formData);
    dispatch(fetchCatalog());
    return { kitchenId, menuItem };
  },
);
export const deleteMenuItem = createAsyncThunk(
  "admin/deleteMenuItem",
  async ({ kitchenId, menuId }, { dispatch }) => {
    await adminAPI.deleteMenuItem(menuId);
    dispatch(fetchCatalog());
    return { kitchenId, menuId };
  },
);

const section = (data) => ({ data, status: "idle", error: null });
const initialState = () => ({
  stats: section(null),
  users: section([]),
  orders: section([]),
  kitchens: section([]),
  menus: {}, // kitchenId -> menu items
});

// loading/succeeded/failed bookkeeping for a fetch thunk
const track = (builder, thunk, key, onData) => {
  builder
    .addCase(thunk.pending, (state) => {
      state[key].status = "loading";
      state[key].error = null;
    })
    .addCase(thunk.fulfilled, (state, action) => {
      onData(state, action.payload);
      state[key].status = "succeeded";
    })
    .addCase(thunk.rejected, (state, action) => {
      state[key].status = "failed";
      state[key].error = action.error.message;
    });
};

const adminSlice = createSlice({
  name: "admin",
  initialState: initialState(),
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(logout, initialState);
    track(builder, fetchStats, "stats", (s, p) => void (s.stats.data = p));
    track(builder, fetchUsers, "users", (s, p) => void (s.users.data = p));
    track(builder, fetchAllOrders, "orders", (s, p) => void (s.orders.data = p));
    track(builder, fetchMyKitchens, "kitchens", (s, p) => void (s.kitchens.data = p));
    builder
      .addCase(fetchKitchenMenu.fulfilled, (state, { payload }) => {
        state.menus[payload.kitchenId] = payload.menu;
      })
      .addCase(updateOrder.fulfilled, (state, { payload }) => {
        // keep the populated user/kitchen already in state
        const o = state.orders.data.find((x) => x._id === payload._id);
        if (o) {
          o.orderStatus = payload.orderStatus;
          o.paymentStatus = payload.paymentStatus;
          o.deliveredAt = payload.deliveredAt;
        }
      })
      .addCase(deleteOrder.fulfilled, (state, { payload }) => {
        state.orders.data = state.orders.data.filter((o) => o._id !== payload);
      })
      .addCase(createKitchen.fulfilled, (state, { payload }) => {
        state.kitchens.data.unshift(payload);
      })
      .addCase(addMenuItem.fulfilled, (state, { payload }) => {
        (state.menus[payload.kitchenId] ??= []).unshift(payload.menuItem);
      })
      .addCase(updateMenuItem.fulfilled, (state, { payload }) => {
        const list = state.menus[payload.kitchenId] ?? [];
        const i = list.findIndex((m) => m._id === payload.menuItem._id);
        if (i !== -1) list[i] = payload.menuItem;
      })
      .addCase(deleteMenuItem.fulfilled, (state, { payload }) => {
        state.menus[payload.kitchenId] = (state.menus[payload.kitchenId] ?? []).filter(
          (m) => m._id !== payload.menuId,
        );
      });
  },
});

export default adminSlice.reducer;
