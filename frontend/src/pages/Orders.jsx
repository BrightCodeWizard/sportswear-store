import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../auth";
import { cedis } from "../format";
import OrderProgress from "../components/OrderProgress";



export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api
      .get("/orders/")
      .then((response) => setOrders(response.data.results))
      .catch(() => setError("Could not load your orders."));
  }, [user]);

  async function pay(order) {
    setError("");
    try {
      const { data } = await api.post("/payments/initialize/", { order: order.id });
      window.location.href = data.authorization_url; // off to Paystack
    } catch (err) {
      setError(err.response?.data?.detail || "Could not start the payment.");
    }
  }

  if (!user) return <p><Link to="/login">Log in</Link> to see your orders.</p>;
  if (!orders) return <p>{error || "Loading..."}</p>;

  return (
    <>
      <h1>My orders</h1>
      {error && <p className="error">{error}</p>}
      {orders.length === 0 && <p>No orders yet. <Link to="/shop">Start shopping</Link></p>}

      {orders.map((order) => (
        <div className="card order" key={order.id}>
          <h3>Order #{order.id}: {order.status}</h3>
          <OrderProgress order={order} />
          {order.items.map((item) => (
            <div key={item.id}>
              {item.quantity} × {item.name} ({item.size}, {item.colour}) at {cedis(item.unit_price)}
            </div>
          ))}
          <p>Delivery to {order.street}, {order.city}, {order.region} · {order.phone}</p>
          <strong>
            Total: {cedis(order.total)} (includes {cedis(order.delivery_fee)} delivery)
          </strong>
                    {order.expired && <p className="error">This order has expired. Please order again.</p>}
          {order.status === "pending" && !order.expired && (
            <p>
              <button className="primary" onClick={() => pay(order)}>Pay now</button>
            </p>
          )}
        </div>
      ))}
    </>
  );
} 