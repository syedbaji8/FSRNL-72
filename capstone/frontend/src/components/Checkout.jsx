import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearCart, selectCartTotal, selectDeliveryFee } from "../store/cartSlice";
import { placeOrder as placeOrderThunk } from "../store/orderSlice";

const emptyAddress = {
  street: "",
  city: "",
  state: "",
  pincode: "",
  phone: "",
};
const payments = [
  {
    value: "cod",
    label: "Cash on delivery",
    hint: "Pay when your food arrives",
  },
  { value: "upi", label: "UPI", hint: "Coming soon", disabled: true },
  {
    value: "online",
    label: "Card / Netbanking",
    hint: "Coming soon",
    disabled: true,
  },
];

const field =
  "w-full rounded-xl border border-stone-300 px-4 py-2.5 outline-none focus:border-brand-500";

export default function Checkout({ onBack, onDone, onOrders }) {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart.items);
  const subtotal = useSelector(selectCartTotal);
  const [address, setAddress] = useState(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [errors, setErrors] = useState({});
  const [placedId, setPlacedId] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const fee = useSelector(selectDeliveryFee);

  const delivery = items.length ? fee : 0;
  const total = subtotal + delivery;

  const change = (e) =>
    setAddress({ ...address, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (!address.street.trim()) e.street = "Street is required";
    if (!address.city.trim()) e.city = "City is required";
    if (!address.state.trim()) e.state = "State is required";
    if (!/^\d{6}$/.test(address.pincode)) e.pincode = "Enter a 6-digit pincode";
    if (!/^\d{10}$/.test(address.phone))
      e.phone = "Enter a 10-digit phone number";
    return e;
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setPlacing(true);
    setSubmitError("");
    try {
      const order = await dispatch(
        placeOrderThunk({
          kitchenId: items[0].kitchenId,
          items: items.map((i) => ({ menuItem: i.id, quantity: i.qty })),
          deliveryAddress: address,
          paymentMethod,
        }),
      ).unwrap();
      setPlacedId(order._id.slice(-6).toUpperCase());
      dispatch(clearCart());
    } catch (err) {
      setSubmitError(err.message || "Could not place the order");
    } finally {
      setPlacing(false);
    }
  };

  if (placedId) {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-3xl">
          ✓
        </div>
        <h1 className="mt-6 text-2xl font-extrabold">Order placed!</h1>
        <p className="mt-2 text-stone-600">
          Your order <span className="font-bold">#{placedId}</span> is on its
          way to the kitchen.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <button
            onClick={onOrders}
            className="rounded-xl bg-brand-600 px-6 py-3 font-bold text-white hover:bg-brand-700"
          >
            View my orders
          </button>
          <button
            onClick={onDone}
            className="rounded-xl border border-stone-300 px-6 py-3 font-bold hover:bg-stone-50"
          >
            Back to menu
          </button>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold">Your cart is empty</h1>
        <button
          onClick={onBack}
          className="mt-6 rounded-xl bg-brand-600 px-6 py-3 font-bold text-white hover:bg-brand-700"
        >
          Browse the menu
        </button>
      </section>
    );
  }

  const input = (name, label, props = {}) => (
    <div>
      <label
        htmlFor={name}
        className="mb-1 block text-sm font-medium text-stone-600"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        value={address[name]}
        onChange={change}
        className={field}
        {...props}
      />
      {errors[name] && (
        <p className="mt-1 text-xs text-red-600">{errors[name]}</p>
      )}
    </div>
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <button
        onClick={onBack}
        className="mb-6 text-sm font-semibold text-brand-600 hover:underline"
      >
        ← Back to menu
      </button>
      <h1 className="mb-8 text-3xl font-extrabold">Checkout</h1>

      <form
        onSubmit={placeOrder}
        noValidate
        className="grid gap-8 lg:grid-cols-3"
      >
        <div className="space-y-8 lg:col-span-2">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-bold">Delivery address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                {input("street", "Street address", {
                  autoComplete: "street-address",
                })}
              </div>
              {input("city", "City")}
              {input("state", "State")}
              {input("pincode", "Pincode", {
                inputMode: "numeric",
                maxLength: 6,
              })}
              {input("phone", "Phone", {
                inputMode: "numeric",
                maxLength: 10,
                autoComplete: "tel",
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-bold">Payment method</h2>
            <div className="space-y-3">
              {payments.map((p) => (
                <label
                  key={p.value}
                  className={`flex items-center gap-3 rounded-xl border p-4 transition ${
                    p.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                  } ${
                    paymentMethod === p.value
                      ? "border-brand-500 bg-brand-50"
                      : "border-stone-200 hover:border-stone-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={p.value}
                    disabled={p.disabled}
                    checked={paymentMethod === p.value}
                    onChange={() => setPaymentMethod(p.value)}
                    className="accent-brand-600"
                  />
                  <span>
                    <span className="block font-semibold">{p.label}</span>
                    <span className="block text-sm text-stone-500">
                      {p.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="h-fit space-y-4 rounded-2xl border border-stone-200 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Order summary</h2>
          <ul className="divide-y divide-stone-100">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-3">
                <img
                  src={i.image}
                  alt=""
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{i.name}</p>
                  <p className="text-xs text-stone-500">
                    ₹{i.price} × {i.qty}
                  </p>
                </div>
                <span className="text-sm font-semibold">
                  ₹{i.price * i.qty}
                </span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t border-stone-200 pt-4 text-stone-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>₹{delivery}</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-stone-900">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>
          {submitError && <p className="text-sm text-red-600">{submitError}</p>}
          <button disabled={placing} className="w-full rounded-xl bg-brand-600 py-3 font-bold text-white hover:bg-brand-700 disabled:opacity-60">
            {placing ? "Placing order..." : `Place order · ₹${total}`}
          </button>
        </aside>
      </form>
    </section>
  );
}
