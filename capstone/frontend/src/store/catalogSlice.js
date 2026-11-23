import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as catalogAPI from "./catalogAPI";

const FOOD_TYPE_LABEL = {
  starter: "Starters",
  "main-course": "Main Course",
  dessert: "Desserts",
  beverage: "Beverages",
  snack: "Snacks",
  thali: "Thali",
};

// Backend shape -> the shape the UI components already use.
const toKitchen = (k) => ({
  id: k._id,
  name: k.name,
  cuisine: k.cuisine ?? [],
  rating: k.rating,
  time: k.deliveryTime,
  charge: k.deliveryCharge,
  image: k.image?.url,
});
const toDish = (m, kitchen) => ({
  id: m._id,
  name: m.name,
  description: m.description,
  price: m.price,
  rating: m.rating,
  image: m.image?.url,
  category: FOOD_TYPE_LABEL[m.foodType] ?? m.foodType,
  type: m.category, // veg | non-veg | egg | vegan
  kitchen: kitchen.name,
  kitchenId: kitchen.id,
  deliveryCharge: kitchen.charge,
});

export const fetchCatalog = createAsyncThunk("catalog/fetch", async () => {
  const kitchens = (await catalogAPI.getKitchens()).map(toKitchen);
  const menus = await Promise.all(
    kitchens.map((k) => catalogAPI.getKitchenMenu(k.id)),
  );
  const dishes = menus.flatMap((menu, i) => menu.map((m) => toDish(m, kitchens[i])));
  return { kitchens, dishes };
});

const catalogSlice = createSlice({
  name: "catalog",
  initialState: { kitchens: [], dishes: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCatalog.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCatalog.fulfilled, (state, { payload }) => {
        state.kitchens = payload.kitchens;
        state.dishes = payload.dishes;
        state.status = "succeeded";
      })
      .addCase(fetchCatalog.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export default catalogSlice.reducer;
