import { useState } from "react";
import { useDispatch } from "react-redux";
import { createKitchen } from "../../store/adminSlice";
import { inputClass } from "./ui";

const empty = {
  name: "", description: "", cuisine: "", street: "", city: "", state: "",
  pincode: "", deliveryTime: "30", deliveryCharge: "0",
};

export default function KitchenForm({ onClose }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState(empty);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => v !== "" && fd.append(k, v));
    if (image) fd.append("image", image);
    try {
      await dispatch(createKitchen(fd)).unwrap();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const f = (name, labelText, props = {}) => (
    <div className={props.wide ? "sm:col-span-2" : ""}>
      <label htmlFor={name} className="mb-1 block text-xs font-medium text-stone-600">{labelText}</label>
      <input id={name} name={name} value={form[name]} onChange={change} className={inputClass} {...props.input} />
    </div>
  );

  return (
    <form onSubmit={submit} className="mb-6 space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
      <h3 className="text-lg font-bold">New kitchen</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        {f("name", "Name", { input: { required: true } })}
        {f("cuisine", "Cuisines (comma separated)")}
        {f("description", "Description", { wide: true })}
        {f("street", "Street", { wide: true, input: { required: true } })}
        {f("city", "City", { input: { required: true } })}
        {f("state", "State", { input: { required: true } })}
        {f("pincode", "Pincode", { input: { required: true } })}
        {f("deliveryTime", "Delivery time (min)", { input: { type: "number", min: 0 } })}
        {f("deliveryCharge", "Delivery charge (₹)", { input: { type: "number", min: 0 } })}
        <div>
          <label htmlFor="kimage" className="mb-1 block text-xs font-medium text-stone-600">Image (optional)</label>
          <input id="kimage" type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} className="text-sm" />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button disabled={saving} className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60">
          {saving ? "Creating..." : "Create kitchen"}
        </button>
        <button type="button" onClick={onClose} className="rounded-xl border border-stone-300 px-5 py-2 text-sm font-semibold hover:bg-stone-50">
          Cancel
        </button>
      </div>
    </form>
  );
}
