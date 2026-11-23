export const statusStyle = {
  placed: "bg-blue-100 text-blue-700",
  confirmed: "bg-indigo-100 text-indigo-700",
  preparing: "bg-amber-100 text-amber-700",
  out_for_delivery: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};
export const label = (s) => s.replace(/_/g, " ");
export const inputClass =
  "w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500";
