export default function Stars({ rating, count }) {
  if (!count) return <span className="stars muted">No ratings yet</span>;
  const full = Math.round(rating);
  return (
    <span className="stars" title="Sample rating, not from real customers">
      <span aria-hidden="true">{"★".repeat(full) + "☆".repeat(5 - full)}</span>{" "}
      {rating.toFixed(1)} ({count}) <span className="muted">sample</span>
    </span>
  );
}
