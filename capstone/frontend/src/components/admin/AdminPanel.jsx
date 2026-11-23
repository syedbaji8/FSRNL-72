import { useState } from "react";
import { useSelector } from "react-redux";
import AdminKitchens from "./AdminKitchens";
import AdminOrders from "./AdminOrders";
import AdminUsers from "./AdminUsers";
import Dashboard from "./Dashboard";

const tabs = [
  { id: "dashboard", label: "Dashboard", View: Dashboard },
  { id: "orders", label: "Orders", View: AdminOrders },
  { id: "kitchens", label: "Kitchens & menu", View: AdminKitchens },
  { id: "users", label: "Users", View: AdminUsers },
];

export default function AdminPanel({ onBack, onLogin }) {
  const profile = useSelector((state) => state.auth.profile);
  const [tab, setTab] = useState("dashboard");

  if (profile?.role !== "admin") {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold">Admins only</h1>
        <p className="mt-2 text-stone-500">
          {profile ? "Your account doesn't have admin access." : "Log in with an admin account to continue."}
        </p>
        <button
          onClick={profile ? onBack : onLogin}
          className="mt-6 rounded-xl bg-brand-600 px-6 py-3 font-bold text-white hover:bg-brand-700"
        >
          {profile ? "Back to home" : "Login"}
        </button>
      </section>
    );
  }

  const { View } = tabs.find((t) => t.id === tab);
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <button onClick={onBack} className="mb-6 text-sm font-semibold text-brand-600 hover:underline">← Back to site</button>
      <h1 className="mb-6 text-3xl font-extrabold">Admin panel</h1>
      <div className="mb-8 flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === t.id ? "bg-brand-600 text-white" : "bg-stone-100 hover:bg-brand-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <View />
    </section>
  );
}
