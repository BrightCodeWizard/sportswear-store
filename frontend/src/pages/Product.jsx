import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../auth";
import { cedis } from "../format";

export default function Product() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("Loading...");
  const [notice, setNotice] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get(`/products/${slug}/`)
      .then((response) => {
        setProduct(response.data);
        setMessage("");
      })
      .catch(() => setMessage("Could not load this product."));
  }, [slug]);

  if (!product) return <p>{message}</p>;

  const photo = product.images.find((i) => i.is_primary) || product.images[0];
  const price = selected ? selected.price : product.base_price;

  async function addToCart() {
    if (!user) return navigate("/login");
    try {
      await api.post("/cart/items/", { variant: selected.id });
      setNotice("Added to your cart.");
    } catch (error) {
      setNotice(error.response?.data?.non_field_errors?.[0] || "Could not add to cart.");
    }
  }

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
                onClick={() => {
                  setSelected(variant);
                  setNotice("");
                }}
              >
                {variant.size} {variant.colour}
              </button>
            ))}
          </div>

          <p>{selected ? `Selected: ${selected.size}, ${selected.colour}` : "No size selected yet."}</p>
          <button className="primary" disabled={!selected} onClick={addToCart}>
            Add to cart
          </button>
          {notice && <p>{notice}</p>}
        </div>
      </div>
    </>
  );
}