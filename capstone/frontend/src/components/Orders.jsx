import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { cancelOrder, fetchOrders } from "../store/orderSlice";

const statusStyle = {
  placed: "bg-blue-100 text-blue-700",
  confirmed: "bg-indigo-100 text-indigo-700",
  preparing: "bg-amber-100 text-amber-700",
  out_for_delivery: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};
const steps = ["placed", "confirmed", "preparing", "out_for_delivery", "delivered"];
const label = (s) => s.replace(/_/g, " ");
const canCancel = (o) => !["out_for_delivery", "delivered", "cancelled"].includes(o.orderStatus);

function Tracker({ status }) {
  const current = steps.indexOf(status);
  return (
    <ol className="mt-4 grid grid-cols-5 gap-1 text-center text-[11px] capitalize text-stone-500">
      {steps.map((s, i) => (
        <li key={s}>
          <div className={`mb-1 h-1.5 rounded-full ${i <= current ? "bg-brand-500" : "bg-stone-200"}`} />
          <span className={i <= current ? "font-semibold text-stone-800" : ""}>{label(s)}</span>
        </li>
      ))}
    </ol>
  );
}

function OrderCard({ order }) {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  const cancel = async () => {
    if (!window.confirm("Cancel this order?")) return;
    setCancelling(true);
    setError("");
    try {
      await dispatch(cancelOrder({ orderId: order._id })).unwrap();
    } catch (err) {
      setError(err.message || "Could not cancel the order");
    } finally {
      setCancelling(false);
    }
  };

  const date = new Date(order.createdAt).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const a = order.deliveryAddress;

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-extrabold">{order.kitchen?.name ?? "Kitchen"}</p>
          <p className="text-xs text-stone-500">
            #{order._id.slice(-6).toUpperCase()} · {date}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle[order.orderStatus]}`}>
          {label(order.orderStatus)}
        </span>
      </div>

      <p className="mt-3 text-sm text-stone-600">
        {order.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}
      </p>

      {order.orderStatus !== "cancelled" && <Tracker status={order.orderStatus} />}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-extrabold">₹{order.totalAmount}</p>
        <div className="flex items-center gap-4 text-sm font-semibold">
          <button onClick={() => setOpen(!open)} className="text-brand-600 hover:underline">
            {open ? "Hide details" : "View details"}
          </button>
          {canCancel(order) && (
            <button onClick={cancel} disabled={cancelling} className="text-stone-500 hover:text-red-600 disabled:opacity-60">
              {cancelling ? "Cancelling..." : "Cancel order"}
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {open && (
        <div className="mt-4 space-y-3 border-t border-stone-100 pt-4 text-sm text-stone-600">
          <ul className="space-y-1">
            {order.items.map((i) => (
              <li key={i._id} className="flex justify-between">
                <span>{i.quantity} × {i.name}</span>
                <span>₹{i.price * i.quantity}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-1 border-t border-stone-100 pt-3">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>₹{order.deliveryCharge}</span></div>
          </div>
          <p>
            <span className="font-semibold text-stone-800">Deliver to:</span> {a.street}, {a.city}, {a.state} {a.pincode} · {a.phone}
          </p>
          <p>
            <span className="font-semibold text-stone-800">Payment:</span> {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
          </p>
          {order.orderStatus === "cancelled" && order.cancelReason && (
            <p><span className="font-semibold text-stone-800">Cancel reason:</span> {order.cancelReason}</p>
          )}
        </div>
      )}
    </article>
  );
}

export default function Orders({ onBack }) {
  const dispatch = useDispatch();
  const profile = useSelector((state) => state.auth.profile);
  const { items, status, error } = useSelector((state) => state.orders);

  useEffect(() => {
    if (profile) dispatch(fetchOrders());
  }, [dispatch, profile]);

  let body;
  if (!profile) {
    body = <p className="text-center text-stone-500">Please log in to see your orders.</p>;
  } else if (status === "loading" && items.length === 0) {
    body = (
      <div className="space-y-4">
        {[1, 2, 3].map((n) => <div key={n} className="h-32 animate-pulse rounded-2xl bg-stone-100" />)}
      </div>
    );
  } else if (status === "failed") {
    body = (
      <div className="text-center">
        <p className="text-red-600">{error}</p>
        <button onClick={() => dispatch(fetchOrders())} className="mt-4 rounded-xl bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700">
          Try again
        </button>
      </div>
    );
  } else if (items.length === 0) {
    body = (
      <div className="py-12 text-center">
        <p className="text-stone-500">You haven't placed any orders yet.</p>
        <button onClick={onBack} className="mt-4 rounded-xl bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700">
          Browse the menu
        </button>
      </div>
    );
  } else {
    body = <div className="space-y-4">{items.map((o) => <OrderCard key={o._id} order={o} />)}</div>;
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <button onClick={onBack} className="mb-6 text-sm font-semibold text-brand-600 hover:underline">← Back to home</button>
      <h1 className="mb-8 text-3xl font-extrabold">My orders</h1>
      {body}
    </section>
  );
}
