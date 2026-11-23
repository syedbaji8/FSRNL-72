import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCart,
  decreaseQty,
  increaseQty,
  selectCartCount,
} from "./store/cartSlice";
import { fetchCatalog } from "./store/catalogSlice";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import Kitchens from "./components/Kitchens";
import Menu from "./components/Menu";
import Testimonials from "./components/Testimonials";
import CartDrawer from "./components/CartDrawer";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import Checkout from "./components/Checkout";
import AdminPanel from "./components/admin/AdminPanel";
import Orders from "./components/Orders";
import Profile from "./components/Profile";

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [kitchen, setKitchen] = useState("All");
  const [view, setView] = useState("home"); // "home" | "checkout" | "profile" | "orders" | "admin"
  const profile = useSelector((state) => state.auth.profile);
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart.items);
  const cartCount = useSelector(selectCartCount);
  const onChangeQty = (id, delta) =>
    dispatch(delta > 0 ? increaseQty(id) : decreaseQty(id));

  useEffect(() => {
    dispatch(fetchCatalog());
  }, [dispatch]);
  const goHome = () => setView("home");
  const goTo = (next) => {
    setView(next);
    window.scrollTo(0, 0);
  };
  const onCheckout = () => {
    setCartOpen(false);
    if (profile) goTo("checkout");
    else setAuthOpen(true);
  };
  return (
    <>
      <Navbar
        cartCount={cartCount}
        onCartClick={() => setCartOpen(true)}
        onLoginClick={() => setAuthOpen(true)}
        onProfileClick={() => goTo("profile")}
        onOrdersClick={() => goTo("orders")}
        onAdminClick={() => goTo("admin")}
        onLogoClick={goHome}
      />
      <main>
        {view === "checkout" && <Checkout onBack={goHome} onDone={goHome} onOrders={() => goTo("orders")} />}
        {view === "profile" && <Profile onBack={goHome} onOrders={() => goTo("orders")} />}
        {view === "orders" && <Orders onBack={goHome} />}
        {view === "admin" && <AdminPanel onBack={goHome} onLogin={() => setAuthOpen(true)} />}
        {view === "home" && (
          <>
            <Hero />
            <HowItWorks />
            <Kitchens selected={kitchen} onSelect={setKitchen} />
            <Menu kitchen={kitchen} onClearKitchen={() => setKitchen("All")} />
            <Testimonials />
          </>
        )}
      </main>
      <Footer />
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAdminLogin={() => goTo("admin")}
      />
      <CartDrawer
        open={cartOpen}
        items={items}
        onClose={() => setCartOpen(false)}
        onChangeQty={onChangeQty}
        onClear={() => dispatch(clearCart())}
        onCheckout={onCheckout}
      />
    </>
  );
}
