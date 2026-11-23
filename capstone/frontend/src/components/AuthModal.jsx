import { useState } from "react";
import { useDispatch } from "react-redux";
import { login, logout, register } from "../store/authSlice";

const empty = { username: "", email: "", password: "" };

export default function AuthModal({ open, onClose, onAdminLogin }) {
  const dispatch = useDispatch();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;
  const isAdmin = mode === "admin";
  const isLogin = mode === "login" || isAdmin;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const switchMode = () => {
    setMode(isLogin ? "register" : "login");
    setError("");
  };
  const toggleAdmin = () => {
    setMode(isAdmin ? "login" : "admin");
    setError("");
  };
  const close = () => {
    setMode("login");
    setForm(empty);
    setError("");
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const action = isLogin
        ? login({ email: form.email, password: form.password })
        : register(form);
      const profile = await dispatch(action).unwrap();
      if (isAdmin && profile?.role !== "admin") {
        // valid account, but not an admin: don't leave it logged in from this form
        dispatch(logout());
        setError("This account does not have admin access");
        return;
      }
      close();
      if (isAdmin) onAdminLogin?.();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const input =
    "w-full rounded-xl border border-stone-300 px-4 py-2.5 outline-none focus:border-brand-500";

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={close}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">{isAdmin ? "Admin login" : isLogin ? "Welcome back" : "Create account"}</h2>
          <button type="button" onClick={close} className="text-2xl" aria-label="Close">✕</button>
        </div>
        {!isLogin && (
          <input name="username" value={form.username} onChange={change} placeholder="Username" required className={input} />
        )}
        <input name="email" type="email" value={form.email} onChange={change} placeholder="Email" required className={input} />
        <input name="password" type="password" value={form.password} onChange={change} placeholder="Password" required minLength={6} className={input} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="w-full rounded-xl bg-brand-600 py-3 font-bold text-white hover:bg-brand-700 disabled:opacity-60">
          {loading ? "Please wait..." : isAdmin ? "Login to dashboard" : isLogin ? "Login" : "Sign up"}
        </button>
        <div className="space-y-1 text-center text-sm text-stone-500">
          {isAdmin ? (
            <button type="button" onClick={toggleAdmin} className="font-semibold text-brand-600 hover:underline">
              ← Back to customer login
            </button>
          ) : (
            <>
              <p>
                {isLogin ? "New here?" : "Already have an account?"}{" "}
                <button type="button" onClick={switchMode} className="font-semibold text-brand-600 hover:underline">
                  {isLogin ? "Create an account" : "Login"}
                </button>
              </p>
              {isLogin && (
                <p>
                  Are you an admin?{" "}
                  <button type="button" onClick={toggleAdmin} className="font-semibold text-brand-600 hover:underline">
                    Admin login
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      </form>
    </div>
  );
}
