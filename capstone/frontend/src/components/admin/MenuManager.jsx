import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addMenuItem, deleteMenuItem, fetchKitchenMenu, updateMenuItem,
} from "../../store/adminSlice";
import { inputClass } from "./ui";

const CATEGORIES = ["veg", "non-veg", "egg", "vegan"];
const FOOD_TYPES = ["starter", "main-course", "dessert", "beverage", "snack", "thali"];
const empty = { name: "", description: "", price: "", category: "veg", foodType: "main-course" };

function DishForm({ kitchenId, dish, onClose }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState(
    dish
      ? { name: dish.name, description: dish.description, price: String(dish.price), category: dish.category, foodType: dish.foodType }
      : empty,
  );
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (image) fd.append("image", image);
    try {
      await dispatch(
        dish
          ? updateMenuItem({ kitchenId, menuId: dish._id, formData: fd })
          : addMenuItem({ kitchenId, formData: fd }),
      ).unwrap();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mb-4 space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-4">
      <h4 className="font-bold">{dish ? "Edit dish" : "Add dish"}</h4>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" value={form.name} onChange={change} placeholder="Name" required className={inputClass} />
        <input name="price" type="number" min="1" value={form.price} onChange={change} placeholder="Price (₹)" required className={inputClass} />
        <select name="category" value={form.category} onChange={change} className={inputClass}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select name="foodType" value={form.foodType} onChange={change} className={inputClass}>
          {FOOD_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input name="description" value={form.description} onChange={change} placeholder="Description" className={`${inputClass} sm:col-span-2`} />
        <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} className="text-sm sm:col-span-2" />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button disabled={saving} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60">
          {saving ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onClose} className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold hover:bg-white">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function MenuManager({ kitchen }) {
  const dispatch = useDispatch();
  const menu = useSelector((state) => state.admin.menus[kitchen._id]);
  const [editing, setEditing] = useState(null); // null | "new" | dish
  const [loadError, setLoadError] = useState("");
  const [rowError, setRowError] = useState("");

  useEffect(() => {
    dispatch(fetchKitchenMenu(kitchen._id))
      .unwrap()
      .catch((err) => setLoadError(err.message));
  }, [dispatch, kitchen._id]);

  const remove = async (dish) => {
    if (!window.confirm(`Delete "${dish.name}"?`)) return;
    setRowError("");
    try {
      await dispatch(deleteMenuItem({ kitchenId: kitchen._id, menuId: dish._id })).unwrap();
    } catch (err) {
      setRowError(err.message);
    }
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold">{kitchen.name} · menu</h3>
        {!editing && (
          <button onClick={() => setEditing("new")} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700">
            + Add dish
          </button>
        )}
      </div>
      {editing && (
        <DishForm
          key={editing === "new" ? "new" : editing._id}
          kitchenId={kitchen._id}
          dish={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {rowError && <p className="mb-3 text-sm text-red-600">{rowError}</p>}
      {loadError ? (
        <p className="text-red-600">{loadError}</p>
      ) : !menu ? (
        <p className="text-stone-500">Loading menu...</p>
      ) : menu.length === 0 ? (
        <p className="py-8 text-center text-stone-500">No dishes yet. Add the first one.</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {menu.map((m) => (
            <li key={m._id} className="flex items-center gap-4 py-3">
              {m.image?.url ? (
                <img src={m.image.url} alt="" className="h-12 w-12 rounded-lg object-cover" />
              ) : (
                <div className="h-12 w-12 rounded-lg bg-stone-100" />
              )}
              <div className="flex-1">
                <p className="font-semibold">{m.name}</p>
                <p className="text-xs capitalize text-stone-500">{m.category} · {m.foodType.replace("-", " ")}</p>
              </div>
              <span className="font-bold">₹{m.price}</span>
              <button onClick={() => setEditing(m)} className="text-sm font-semibold text-brand-600 hover:underline">Edit</button>
              <button onClick={() => remove(m)} className="text-sm font-semibold text-stone-500 hover:text-red-600">Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
