import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { deleteOrder, fetchAllOrders, updateOrder } from "../../store/adminSlice";
import Async from "./Async";
import { inputClass, label, statusStyle } from "./ui";

const ORDER_STATUSES = ["placed", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"];
const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

function Row({ order }) {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError("");
    try {
      await dispatch(action).unwrap();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const a = order.deliveryAddress;
  return (
    <tr className="align-top">
      <td className="px-4 py-3">
        <p className="font-semibold">#{order._id.slice(-6).toUpperCase()}</p>
        <p className="text-xs text-stone-500">{new Date(order.createdAt).toLocaleString()}</p>
      </td>
      <td className="px-4 py-3">
        <p className="font-medium">{order.user?.username ?? "deleted user"}</p>
        <p className="text-xs text-stone-500">{order.user?.email}</p>
      </td>
      <td className="px-4 py-3 text-sm">
        <p className="font-medium">{order.kitchen?.name ?? "—"}</p>
        <p className="text-stone-500">{order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</p>
        <p className="mt-1 text-xs text-stone-400">{a.street}, {a.city} {a.pincode} · {a.phone}</p>
      </td>
      <td className="px-4 py-3 font-semibold">₹{order.totalAmount}</td>
      <td className="px-4 py-3">
        <select
          value={order.orderStatus}
          disabled={busy}
          onChange={(e) => run(updateOrder({ orderId: order._id, orderStatus: e.target.value }))}
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize outline-none ${statusStyle[order.orderStatus]}`}
        >
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      </td>
      <td className="px-4 py-3">
        <select
          value={order.paymentStatus}
          disabled={busy}
          onChange={(e) => run(updateOrder({ orderId: order._id, paymentStatus: e.target.value }))}
          className="rounded-lg border border-stone-300 px-2 py-1 text-xs capitalize outline-none"
        >
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <p className="mt-1 text-xs uppercase text-stone-400">{order.paymentMethod}</p>
      </td>
      <td className="px-4 py-3 text-right">
        <button
          disabled={busy}
          onClick={() => run(deleteOrder(order._id), "Delete this order permanently?")}
          className="text-sm font-semibold text-stone-500 hover:text-red-600 disabled:opacity-60"
        >
          Delete
        </button>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </td>
    </tr>
  );
}

export default function AdminOrders() {
  const dispatch = useDispatch();
  const { data: orders, status, error } = useSelector((state) => state.admin.orders);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    dispatch(fetchAllOrders());
  }, [dispatch]);

  const shown = filter === "all" ? orders : orders.filter((o) => o.orderStatus === filter);

  return (
    <Async status={status} error={error} onRetry={() => dispatch(fetchAllOrders())}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-stone-500">{shown.length} order(s)</p>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className={`${inputClass} !w-auto`}>
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      </div>
      {shown.length === 0 ? (
        <p className="rounded-2xl bg-stone-50 py-16 text-center text-stone-500">No orders to show.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                {["Order", "Customer", "Kitchen & items", "Total", "Status", "Payment", ""].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {shown.map((o) => <Row key={o._id} order={o} />)}
            </tbody>
          </table>
        </div>
      )}
    </Async>
  );
}
