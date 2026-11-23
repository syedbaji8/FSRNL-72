import api from "../api.js";
import { call } from "./http.js";

export const register = (data) => call(api.post("/auth/register", data));
export const login = (data) => call(api.post("/auth/login", data));
export const getProfile = () => call(api.get("/auth/profile")).then((d) => d.user);
export const updateProfile = (data) =>
  call(api.put("/auth/update", data)).then((d) => d.user);
