import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../auth";
import Button from "../components/Button";
import { cedis } from "../format";

export default function Cart() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [fee, setFee] = useState(0);
  const [notice, setNotice] = useState("");

  function loadCart() {
    return api
      .get("/cart/items/")
      .then((response) => setItems(response.data))
      .catch(() => setNotice("Could not load your cart."));
  }

  useEffect(() => {
    if (!user) return;
    loadCart();
    api.get("/orders/delivery-fee/").then((r) => setFee(r.data.delivery_fee)).catch(() => {});
  }, [user]);

  async function change(request) {
    setNotice("");
    try {
      await request;
    } catch (error) {
      setNotice(error.response?.data?.non_field_errors?.[0] || "Something went wrong.");
    }
    await loadCart();
    window.dispatchEvent(new Event("cart-changed"));
  }

  const setQuantity = (item, quantity) =>
    change(api.patch(`/cart/items/${item.id}/`, { quantity }));
  const remove = (item) => change(api.delete(`/cart/items/${item.id}/`));

  if (!user) return <p><Link to="/login">Log in</Link> to see your cart.</p>;
  if (!items) return <p>{notice || "Loading..."}</p>;

  const subtotal = items.reduce((sum, item) => sum + item.line_total, 0);

  return (
    <>
      <h1>Your cart</h1>
      {notice && <p className="error">{notice}</p>}

      {items.length === 0 ? (
        <>
          <p>Your cart is empty.</p>
          <Button to="/shop" variant="primary">Start shopping</Button>
        </>
      ) : (
        <div className="cart">
          <div>
            {items.map((item) => (
              <div className="line" key={item.id}>
                <Link to={`/products/${item.slug}`}>
                  {item.image && <img src={item.image} alt={item.name} />}
                </Link>
                <div className="line-info">
                  <strong>{item.name}</strong>
                  <div className="muted">{item.colour}, {item.size} · {cedis(item.unit_price)}</div>
                  <div className="qty">
                    <Button aria-label="One fewer" disabled={item.quantity === 1} onClick={() => setQuantity(item, item.quantity - 1)}>−</Button>
                    <span>{item.quantity}</span>
                    <Button aria-label="One more" onClick={() => setQuantity(item, item.quantity + 1)}>+</Button>
                    <button type="button" className="text-button" onClick={() => remove(item)}>Remove</button>
                  </div>
                </div>
                <strong>{cedis(item.line_total)}</strong>
              </div>
            ))}
          </div>

          <div className="summary">
            <h2>Order summary</h2>
            <p><span>Items</span><span>{cedis(subtotal)}</span></p>
            <p><span>Delivery</span><span>{cedis(fee)}</span></p>
            <p className="total"><span>Total</span><span>{cedis(subtotal + fee)}</span></p>
            <Button to="/checkout" variant="primary" full>Checkout</Button>
          </div>
        </div>
      )}
    </>
  );
}
