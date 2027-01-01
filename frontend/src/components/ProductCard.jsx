import { Link } from "react-router-dom";
import Price from "./Price";
import Stars from "./Stars";

export default function ProductCard({ product }) {
  const photo = product.images.find((i) => i.is_primary) || product.images[0];
  const onSale = product.sale_price !== null;

  return (
    <Link className="product-card" to={`/products/${product.slug}`}>
      <div className="photo">
        {photo && <img src={photo.image} alt={product.name} loading="lazy" />}
        {onSale && <span className="badge">Sale</span>}
      </div>
      <h3>{product.name}</h3>
      <p className="muted">{product.category.name}</p>
      <Stars rating={product.rating} count={product.rating_count} />
      <Price price={product.sale_price ?? product.base_price} was={product.base_price} />
    </Link>
  );
}
