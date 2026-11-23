import api from "../api.js";
import { call } from "./http.js";

export const getKitchens = () => call(api.get("/kitchen")).then((d) => d.kitchens);
export const getKitchenMenu = (kitchenId) =>
  call(api.get(`/kitchen/${kitchenId}/menu`)).then((d) => d.menu);
