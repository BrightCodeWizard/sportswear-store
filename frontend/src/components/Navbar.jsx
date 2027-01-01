import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import Logo from "./Logo";

export default function Navbar({ categories }) {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="wrap">
        <Link to="/" aria-label="TTJ home"><Logo /></Link>
        <nav className="account">
          <Link to="/cart">Cart</Link>
          {user ? (
            <>
              <Link to="/orders">My orders</Link>
              <button type="button" className="text-button" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
        <nav className="menu">
          <Link to="/shop">Shop all</Link>
          {categories.map((c) => (
            <Link key={c.id} to={`/shop?category=${c.slug}`}>{c.name}</Link>
          ))}
          <Link className="sale-link" to="/shop?sale=1">Sale</Link>
        </nav>
      </div>
    </header>
  );
}
