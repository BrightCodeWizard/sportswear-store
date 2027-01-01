const STEPS = ["paid", "packed", "shipped", "delivered"];

export default function OrderProgress({ order }) {
  const reached = STEPS.indexOf(order.status);
  if (reached === -1) return null; // pending or cancelled

  return (
    <ol className="progress">
      {STEPS.map((step, index) => {
        const update = order.updates.find((u) => u.status === step);
        return (
          <li key={step} className={index <= reached ? "done" : ""}>
            {index <= reached ? "✓ " : ""}
            {step}
            {update && <small> {new Date(update.created_at).toLocaleDateString()}</small>}
          </li>
        );
      })}
    </ol>
  );
}