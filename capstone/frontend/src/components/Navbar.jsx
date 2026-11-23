import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Avatar from "./Avatar";
import { logout } from "../store/authSlice";

const links = [
  { href: "#home", label: "Home" },
  { href: "#how", label: "How it works" },
  { href: "#kitchens", label: "Kitchens" },
  { href: "#menu", label: "Menu" },
  { href: "#reviews", label: "Reviews" },
];

export default function Navbar({ cartCount = 0, onCartClick, onLoginClick, onProfileClick, onOrdersClick, onAdminClick, onLogoClick }) {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const profile = useSelector((state) => state.auth.profile);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="#home" onClick={onLogoClick} className="flex items-center gap-2 text-xl font-extrabold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-white">☁</span>
          Cloud<span className="text-brand-600">Bite</span>
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={onLogoClick} className="text-sm font-medium text-stone-600 transition hover:text-brand-600">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <button
            onClick={onCartClick}
            className="relative rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold transition hover:border-brand-500 hover:text-brand-600"
            aria-label="Open cart"
          >
            🛒 Cart
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-xs text-white">
                {cartCount}
              </span>
            )}
          </button>
          {profile ? (
            <div className="hidden items-center gap-3 sm:flex">
              {profile.role === "admin" && (
                <button onClick={onAdminClick} className="text-sm font-semibold text-brand-600 hover:underline">
                  Admin panel
                </button>
              )}
              <button onClick={onOrdersClick} className="text-sm font-semibold hover:text-brand-600">
                My orders
              </button>
              <button onClick={onProfileClick} className="flex items-center gap-2 text-sm font-semibold hover:text-brand-600">
                <Avatar profile={profile} className="h-8 w-8" />
                {profile.username}
              </button>
              <button
                onClick={() => dispatch(logout())}
                className="rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="hidden rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 sm:block"
            >
              Login
            </button>
          )}
          <button
            className="rounded-lg p-2 text-2xl md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {open && (
        <ul className="space-y-1 border-t border-stone-100 bg-white px-4 py-3 md:hidden">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 font-medium hover:bg-brand-50">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
