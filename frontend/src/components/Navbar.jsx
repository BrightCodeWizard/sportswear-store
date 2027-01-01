import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../auth";
import Logo from "./Logo";

export default function Navbar({ categories }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [count, setCount] = useState(0);

  // Keep the number beside "Cart" up to date
  useEffect(() => {
    if (!user) return;
    const load = () =>
      api
        .get("/cart/items/")
        .then((r) => setCount(r.data.reduce((sum, item) => sum + item.quantity, 0)))
        .catch(() => {});
    load();
    window.addEventListener("cart-changed", load);
    return () => window.removeEventListener("cart-changed", load);
  }, [user, pathname]);

  function search(event) {
    event.preventDefault();
    const words = new FormData(event.target).get("q").trim();
    if (words) navigate(`/shop?search=${encodeURIComponent(words)}`);
    event.target.reset();
    event.target.elements.q.blur();
  }

  function leave() {
    logout();
    navigate("/");
  }

  return (
    <>
      <div className="promo">
        Pay securely with Paystack · <Link to="/shop?sale=1">Shop the sale</Link>
      </div>
      <header className="navbar">
        <div className="wide">
          <Link className="home-link" to={user ? "/home" : "/"} aria-label="TTJ home"><Logo /></Link>

          <nav className="menu">
            <Link to="/shop">New in</Link>
            {categories.map((c) => (
              <Link key={c.id} to={`/shop?category=${c.slug}`}>{c.name}</Link>
            ))}
            <Link className="sale-link" to="/shop?sale=1">Sale</Link>
          </nav>

          <form className="search" role="search" onSubmit={search}>
            <input name="q" type="search" placeholder="Search" aria-label="Search products" />
          </form>

          <nav className="account">
            {user ? (
              <>
                <Link to="/orders">Orders</Link>
                <button type="button" className="text-button" onClick={leave}>Log out</button>
              </>
            ) : (
              <Link to="/login">Sign in</Link>
            )}
            <Link className="cart-link" to="/cart">
              Cart{user && count > 0 && <span className="count">{count}</span>}
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
