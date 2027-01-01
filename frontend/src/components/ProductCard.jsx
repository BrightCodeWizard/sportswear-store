import { Link } from "react-router-dom";
import Price from "./Price";

export default function ProductCard({ product }) {
  const images = [...product.images].sort((a, b) => b.is_primary - a.is_primary);
  const onSale = product.sale_price !== null;

  return (
    <Link className="product-card" to={`/products/${product.slug}`}>
      <div className="photo">
        {images[0] && <img src={images[0].image} alt={product.name} loading="lazy" />}
        {images[1] && <img className="second" src={images[1].image} alt="" loading="lazy" />}
        {onSale && <span className="badge">Sale</span>}
      </div>
      <h3>{product.name}</h3>
      <p className="muted">
        {product.category.name}
        {product.rating_count > 0 && <span title="Sample rating"> · ★ {product.rating.toFixed(1)} sample</span>}
      </p>
      <Price price={product.sale_price ?? product.base_price} was={product.base_price} />
    </Link>
  );
}
