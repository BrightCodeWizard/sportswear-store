import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../auth";
import { cedis } from "../format";

export default function Checkout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [fee, setFee] = useState(0);
  const [form, setForm] = useState({ region: "", city: "", street: "", phone: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([api.get("/cart/items/"), api.get("/orders/delivery-fee/")])
      .then(([cart, delivery]) => {
        setItems(cart.data);
        setFee(delivery.data.delivery_fee);
      })
      .catch(() => setError("Could not load checkout."));
  }, [user]);

  const update = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  async function placeOrder(event) {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      await api.post("/orders/", form);
      navigate("/orders");
    } catch (err) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(" ") : "Could not reach the server.");
      setSending(false);
    }
  }

  if (!user) return <p><Link to="/login">Log in</Link> to check out.</p>;
  if (!items) return <p>{error || "Loading..."}</p>;
  if (items.length === 0) return <p>Your cart is empty. <Link to="/shop">Keep shopping</Link></p>;

  const subtotal = items.reduce((sum, item) => sum + item.line_total, 0);

  return (
    <>
      <h1>Checkout</h1>
      <div className="cart">
        <form className="form wide-form" onSubmit={placeOrder}>
          <h2>Where should we deliver?</h2>
          <label>Region<input name="region" maxLength={60} value={form.region} onChange={update} required /></label>
          <label>City or town<input name="city" maxLength={60} value={form.city} onChange={update} required /></label>
          <label>Street, house number or landmark<input name="street" maxLength={200} value={form.street} onChange={update} required /></label>
          <label>Phone number<input name="phone" type="tel" maxLength={20} value={form.phone} onChange={update} required /></label>
          {error && <p className="error">{error}</p>}
          <button disabled={sending}>{sending ? "Placing order..." : "Place order"}</button>
          <p className="muted">You pay on the next page, with Paystack.</p>
        </form>

        <div className="summary">
          <h2>Order summary</h2>
          {items.map((item) => (
            <p key={item.id}>
              <span>{item.quantity} × {item.name} ({item.size})</span>
              <span>{cedis(item.line_total)}</span>
            </p>
          ))}
          <p><span>Delivery</span><span>{cedis(fee)}</span></p>
          <p className="total"><span>Total</span><span>{cedis(subtotal + fee)}</span></p>
        </div>
      </div>
    </>
  );
}