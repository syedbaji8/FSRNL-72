import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyKitchens } from "../../store/adminSlice";
import Async from "./Async";
import KitchenForm from "./KitchenForm";
import MenuManager from "./MenuManager";

export default function AdminKitchens() {
  const dispatch = useDispatch();
  const { data: kitchens, status, error } = useSelector((state) => state.admin.kitchens);
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    dispatch(fetchMyKitchens());
  }, [dispatch]);

  const selected = kitchens.find((k) => k._id === (selectedId ?? kitchens[0]?._id));

  return (
    <Async status={status} error={error} onRetry={() => dispatch(fetchMyKitchens())}>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-stone-500">Kitchens you own: {kitchens.length}</p>
        {!creating && (
          <button onClick={() => setCreating(true)} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700">
            + New kitchen
          </button>
        )}
      </div>
      {creating && <KitchenForm onClose={() => setCreating(false)} />}
      {kitchens.length === 0 ? (
        <p className="rounded-2xl bg-stone-50 py-16 text-center text-stone-500">You don't own any kitchens yet.</p>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3">
            {kitchens.map((k) => (
              <button
                key={k._id}
                onClick={() => setSelectedId(k._id)}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  selected._id === k._id ? "border-brand-500 bg-brand-50" : "border-stone-200 bg-white hover:border-stone-300"
                }`}
              >
                <p className="font-bold">{k.name}</p>
                <p className="text-xs text-stone-500">
                  {k.address.city} · {k.deliveryTime} min · ₹{k.deliveryCharge} delivery
                </p>
              </button>
            ))}
          </div>
          <MenuManager key={selected._id} kitchen={selected} />
        </div>
      )}
    </Async>
  );
}
