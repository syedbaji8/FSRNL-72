import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as authAPI from "./authAPI";

export const loadProfile = createAsyncThunk("auth/loadProfile", () =>
  authAPI.getProfile(),
);

export const login = createAsyncThunk(
  "auth/login",
  async ({ email, password }) => {
    const { token } = await authAPI.login({ email, password });
    localStorage.setItem("token", token);
    return authAPI.getProfile();
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async ({ username, email, password }, { dispatch }) => {
    await authAPI.register({ username, email, password });
    return dispatch(login({ email, password })).unwrap();
  },
);
export const updateProfile = createAsyncThunk("auth/updateProfile", (data) => {
  return authAPI.updateProfile(data);
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    profile: null,
    status: "idle",
  },
  reducers: {
    logout(state) {
      localStorage.removeItem("token");
      state.profile = null;
    },
  },
  extraReducers: (builder) => {
    const setProfile = (state, action) => {
      state.profile = action.payload;
      state.status = "succeeded";
    };
    builder
      .addCase(loadProfile.fulfilled, setProfile)
      .addCase(login.fulfilled, setProfile)
      .addCase(register.fulfilled, setProfile)
      .addCase(updateProfile.fulfilled, setProfile);
  },
});
export const { logout } = authSlice.actions;
export default authSlice.reducer;
