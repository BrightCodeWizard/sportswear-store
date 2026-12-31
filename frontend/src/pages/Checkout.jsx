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
  if (items.length === 0) return <p>Your cart is empty. <Link to="/">Keep shopping</Link></p>;

  const subtotal = items.reduce((sum, item) => sum + item.line_total, 0);

  return (
    <>
      <h2>Checkout</h2>
      <p>Items: {cedis(subtotal)}</p>
      <p>Delivery: {cedis(fee)}</p>
      <h3>Total: {cedis(subtotal + fee)}</h3>

      <form className="form" onSubmit={placeOrder}>
        <input name="region" placeholder="Region" maxLength={60} value={form.region} onChange={update} required />
        <input name="city" placeholder="City or town" maxLength={60} value={form.city} onChange={update} required />
        <input name="street" placeholder="Street, house number or landmark" maxLength={200} value={form.street} onChange={update} required />
        <input name="phone" type="tel" placeholder="Phone number" maxLength={20} value={form.phone} onChange={update} required />
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={sending}>
          {sending ? "Placing order..." : "Place order"}
        </button>
      </form>
    </>
  );
}