import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchStats } from "../../store/adminSlice";
import Async from "./Async";
import { label, statusStyle } from "./ui";

export default function Dashboard() {
  const dispatch = useDispatch();
  const { data: stats, status, error } = useSelector((state) => state.admin.stats);

  useEffect(() => {
    dispatch(fetchStats());
  }, [dispatch]);

  return (
    <Async status={status} error={error} onRetry={() => dispatch(fetchStats())}>
      {stats && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Users", stats.totalUsers],
              ["Kitchens", stats.totalKitchens],
              ["Orders", stats.totalOrders],
              ["Revenue (paid)", `₹${stats.revenue}`],
            ].map(([name, value]) => (
              <div key={name} className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-sm text-stone-500">{name}</p>
                <p className="mt-1 text-3xl font-extrabold">{value}</p>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-bold">Orders by status</h2>
            {Object.keys(stats.ordersByStatus).length === 0 ? (
              <p className="text-sm text-stone-500">No orders yet.</p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {Object.entries(stats.ordersByStatus).map(([s, n]) => (
                  <span key={s} className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${statusStyle[s]}`}>
                    {label(s)}: {n}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Async>
  );
}
