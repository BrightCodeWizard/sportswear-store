import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../auth";
import { cedis } from "../format";

export default function Cart() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [notice, setNotice] = useState("");

  function loadCart() {
    return api
      .get("/cart/items/")
      .then((response) => setItems(response.data))
      .catch(() => setNotice("Could not load your cart."));
  }

  useEffect(() => {
    if (user) loadCart();
  }, [user]);

  async function change(request) {
    setNotice("");
    try {
      await request;
    } catch (error) {
      setNotice(error.response?.data?.non_field_errors?.[0] || "Something went wrong.");
    }
    await loadCart();
  }

  const setQuantity = (item, quantity) =>
    change(api.patch(`/cart/items/${item.id}/`, { quantity }));
  const remove = (item) => change(api.delete(`/cart/items/${item.id}/`));

  if (!user) return <p><Link to="/login">Log in</Link> to see your cart.</p>;
  if (!items) return <p>{notice || "Loading..."}</p>;

  const total = items.reduce((sum, item) => sum + item.line_total, 0);

  return (
    <>
      <h2>Your cart</h2>
      {notice && <p className="error">{notice}</p>}
      {items.length === 0 && <p>Your cart is empty. <Link to="/">Keep shopping</Link></p>}

      {items.map((item) => (
        <div className="line" key={item.id}>
          <div>
            <strong>{item.name}</strong>
            <div>{item.size}, {item.colour} · {cedis(item.unit_price)}</div>
          </div>
          <div className="qty">
            <button disabled={item.quantity === 1} onClick={() => setQuantity(item, item.quantity - 1)}>−</button>
            <span>{item.quantity}</span>
            <button onClick={() => setQuantity(item, item.quantity + 1)}>+</button>
            <button onClick={() => remove(item)}>Remove</button>
          </div>
          <strong>{cedis(item.line_total)}</strong>
        </div>
      ))} 
    
    {items.length > 0 && (
        <>
          <h3>Total: {cedis(total)}</h3>
          <Link className="button primary" to="/checkout"> </Link>
        </>
      )}
      
    </>
  );
}