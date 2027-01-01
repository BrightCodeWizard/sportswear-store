import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer({ categories }) {
  return (
    <footer>
      <div className="wide">
        <div>
          <Logo />
          <p>Sportswear for training and everyday life.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/shop">New in</Link>
          {categories.map((c) => (
            <Link key={c.id} to={`/shop?category=${c.slug}`}>{c.name}</Link>
          ))}
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/register">Join TTJ</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">My orders</Link>
        </div>
      </div>
    </footer>
  );
}
