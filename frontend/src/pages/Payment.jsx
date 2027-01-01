import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api";

export default function Payment() {
  const [params] = useSearchParams();
  const reference = params.get("reference");
  const [message, setMessage] = useState("Checking your payment...");

  useEffect(() => {
    api
      .post("/payments/verify/", { reference })
      .then(({ data }) =>
        setMessage(
          data.paid
            ? `Payment received for order #${data.order}. Thank you!`
            : `Order #${data.order} is not paid yet.`
        )
      )
      .catch(() => setMessage("We could not check your payment. Please log in and try again."));
  }, [reference]);

  return (
    <>
      <div className="notice">
        <h1>Payment</h1>
        <p>{message}</p>
        <Link className="button primary" to="/orders">Go to my orders</Link>
      </div>
    </>
  );
}