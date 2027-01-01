import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div>
          <Logo />
          <p className="muted">Sportswear for training and everyday life.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/shop">All products</Link>
          <Link to="/shop?sale=1">Sale</Link>
        </div>
        <div>
          <h4>Your account</h4>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">My orders</Link>
        </div>
      </div>
    </footer>
  );
}
