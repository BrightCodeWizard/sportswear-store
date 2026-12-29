import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { cedis } from "../format";

const API_URL = import.meta.env.VITE_API_URL;

export default function Product() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    axios
      .get(`${API_URL}/products/${slug}/`)
      .then((response) => {
        setProduct(response.data);
        setMessage("");
      })
      .catch(() => setMessage("Could not load this product."));
  }, [slug]);

  if (!product) return <p>{message}</p>;

  const photo = product.images.find((i) => i.is_primary) || product.images[0];
  const price = selected ? selected.price : product.base_price;

  return (
    <>
      <Link to="/">← Back to shop</Link>
      <div className="detail">
        <div>{photo && <img src={photo.image} alt={product.name} />}</div>
        <div>
          <h2>{product.name}</h2>
          <p>{product.brand.name} · {product.category.name}</p>
          <strong>{cedis(price)}</strong>
          <p>{product.description}</p>

          <h3>Choose a size</h3>
          <div className="sizes">
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                className={selected?.id === variant.id ? "active" : ""}
                disabled={!variant.in_stock}
                onClick={() => setSelected(variant)}
              >
                {variant.size} {variant.colour}
              </button>
            ))}
          </div>

          <p>{selected ? `Selected: ${selected.size}, ${selected.colour}` : "No size selected yet."}</p>
        </div>
      </div>
    </>
  );
}