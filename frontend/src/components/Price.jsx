import { cedis } from "../format";

// Shows the price. When it is on sale, the old price is crossed out.
export default function Price({ price, was }) {
  const onSale = was && was > price;
  return (
    <span className="price">
      <strong className={onSale ? "now" : ""}>{cedis(price)}</strong>
      {onSale && <s>{cedis(was)}</s>}
    </span>
  );
}
