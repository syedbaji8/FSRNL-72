import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Avatar from "./Avatar";
import { logout, updateProfile } from "../store/authSlice";

const field =
  "w-full rounded-xl border border-stone-300 px-4 py-2.5 outline-none focus:border-brand-500";

export default function Profile({ onBack, onOrders }) {
  const dispatch = useDispatch();
  const profile = useSelector((state) => state.auth.profile);
  const [form, setForm] = useState({
    username: profile?.username ?? "",
    email: profile?.email ?? "",
    password: "",
  });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  if (!profile) {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold">Please log in to see your profile</h1>
        <button onClick={onBack} className="mt-6 rounded-xl bg-brand-600 px-6 py-3 font-bold text-white hover:bg-brand-700">
          Back to home
        </button>
      </section>
    );
  }

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const data = {};
    if (form.username.trim() && form.username !== profile.username) data.username = form.username.trim();
    if (form.email.trim() && form.email !== profile.email) data.email = form.email.trim();
    if (form.password) {
      if (form.password.length < 6) {
        setStatus({ type: "error", text: "Password must be at least 6 characters" });
        return;
      }
      data.password = form.password;
    }
    if (Object.keys(data).length === 0) {
      setStatus({ type: "error", text: "Nothing to update" });
      return;
    }
    setSaving(true);
    setStatus({ type: "", text: "" });
    try {
      await dispatch(updateProfile(data)).unwrap();
      setForm((f) => ({ ...f, password: "" }));
      setStatus({ type: "success", text: "Profile updated" });
    } catch (err) {
      setStatus({ type: "error", text: err.message || "Update failed" });
    } finally {
      setSaving(false);
    }
  };

  const joined = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
    : null;

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <button onClick={onBack} className="mb-6 text-sm font-semibold text-brand-600 hover:underline">← Back to home</button>
      <h1 className="mb-8 text-3xl font-extrabold">My profile</h1>

      <div className="mb-6 flex items-center gap-5 rounded-2xl border border-stone-200 bg-white p-6">
        <Avatar profile={profile} className="h-20 w-20" />
        <div className="flex-1">
          <p className="text-xl font-extrabold">{profile.username}</p>
          <p className="text-stone-500">{profile.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold capitalize text-brand-700">{profile.role}</span>
            {joined && <span className="text-stone-400">Member since {joined}</span>}
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-bold">Account details</h2>
        <div>
          <label htmlFor="username" className="mb-1 block text-sm font-medium text-stone-600">Username</label>
          <input id="username" name="username" value={form.username} onChange={change} className={field} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-stone-600">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={change} className={field} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-stone-600">New password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={change} placeholder="Leave blank to keep current" autoComplete="new-password" className={field} />
        </div>
        {status.text && (
          <p className={`text-sm ${status.type === "success" ? "text-green-600" : "text-red-600"}`}>{status.text}</p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button disabled={saving} className="rounded-xl bg-brand-600 px-6 py-3 font-bold text-white hover:bg-brand-700 disabled:opacity-60">
            {saving ? "Saving..." : "Save changes"}
          </button>
          <button type="button" onClick={onOrders} className="text-sm font-semibold text-brand-600 hover:underline">
            View my orders
          </button>
          <button
            type="button"
            onClick={() => {
              dispatch(logout());
              onBack();
            }}
            className="text-sm font-semibold text-stone-500 hover:text-red-600"
          >
            Log out
          </button>
        </div>
      </form>
    </section>
  );
}
