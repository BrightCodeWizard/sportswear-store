import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../auth";
import Button from "../components/Button";
import Carousel from "../components/Carousel";
import Price from "../components/Price";
import ProductCard from "../components/ProductCard";
import Stars from "../components/Stars";
import useProducts from "../useProducts";

const unique = (values) => [...new Set(values)];

export default function Product() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [colour, setColour] = useState("");
  const [size, setSize] = useState("");
  const [message, setMessage] = useState("Loading...");
  const [notice, setNotice] = useState("");
  const all = useProducts();

  useEffect(() => {
    api
      .get(`/products/${slug}/`)
      .then(({ data }) => {
        setProduct(data);
        const first = data.variants.find((v) => v.in_stock) || data.variants[0];
        setColour(first?.colour || "");
      })
      .catch(() => setMessage("Could not load this product."));
  }, [slug]);

  if (!product) return <p>{message}</p>;

  const colours = unique(product.variants.map((v) => v.colour));
  const sizes = unique(product.variants.map((v) => v.size));
  const inColour = product.variants.filter((v) => v.colour === colour);
  const selected = inColour.find((v) => v.size === size);
  const price = selected ? selected.price : product.sale_price ?? product.base_price;
  const images = product.images;

  async function addToCart() {
    if (!user) return navigate("/login");
    try {
      await api.post("/cart/items/", { variant: selected.id });
      setNotice("Added to your cart.");
      window.dispatchEvent(new Event("cart-changed"));
    } catch (error) {
      setNotice(error.response?.data?.non_field_errors?.[0] || "Could not add to cart.");
    }
  }

  return (
    <>
      <p className="crumbs"><Link to="/shop">Shop</Link> / <Link to={`/shop?category=${product.category.slug}`}>{product.category.name}</Link></p>
      <div className="detail">
        <div className="gallery">
          {images.map((image, index) => (
            <img key={image.id} src={image.image} alt={`${product.name}, photo ${index + 1}`} />
          ))}
        </div>

        <div className="buy">
          <p className="muted">{product.category.name}</p>
          <h1>{product.name}</h1>
          <p className="big"><Price price={price} was={product.base_price} /></p>
          <Stars rating={product.rating} count={product.rating_count} />

          <h3>Colour: {colour}</h3>
          <div className="chips">
            {colours.map((c) => (
              <Button
                key={c}
                className={c === colour ? "chosen" : ""}
                onClick={() => {
                  setColour(c);
                  setSize("");
                  setNotice("");
                }}
              >
                {c}
              </Button>
            ))}
          </div>

          <h3>Select size</h3>
          <div className="size-grid">
            {sizes.map((s) => (
              <Button
                key={s}
                className={s === size ? "chosen" : ""}
                disabled={!inColour.find((v) => v.size === s)?.in_stock}
                onClick={() => {
                  setSize(s);
                  setNotice("");
                }}
              >
                {s}
              </Button>
            ))}
          </div>

          <p>
            <Button variant="primary" full disabled={!selected} onClick={addToCart}>
              {selected ? "Add to cart" : "Select a size"}
            </Button>
          </p>
          {notice && <p role="status">{notice} <Link to="/cart">View cart</Link></p>}

          <details open>
            <summary>Description</summary>
            <p>{product.description}</p>
          </details>
          <details>
            <summary>Product details</summary>
            <table className="facts">
              <tbody>
                <tr><th>Brand</th><td>{product.brand.name}</td></tr>
                <tr><th>Category</th><td>{product.category.name}</td></tr>
                <tr><th>Colours</th><td>{colours.join(", ")}</td></tr>
                <tr><th>Sizes</th><td>{sizes.join(", ")}</td></tr>
                <tr><th>Rating</th><td><Stars rating={product.rating} count={product.rating_count} /></td></tr>
              </tbody>
            </table>
          </details>
        </div>
      </div>

      {all.length > 1 && (
        <Carousel title="You may also like">
          {all.filter((p) => p.id !== product.id).map((p) => <ProductCard key={p.id} product={p} />)}
        </Carousel>
      )}
    </>
  );
}
