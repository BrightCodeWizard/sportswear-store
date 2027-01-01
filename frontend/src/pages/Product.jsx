import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../auth";
import Button from "../components/Button";
import Price from "../components/Price";
import Stars from "../components/Stars";

const unique = (values) => [...new Set(values)];

export default function Product() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [photo, setPhoto] = useState(0);
  const [colour, setColour] = useState("");
  const [size, setSize] = useState("");
  const [message, setMessage] = useState("Loading...");
  const [notice, setNotice] = useState("");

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
    } catch (error) {
      setNotice(error.response?.data?.non_field_errors?.[0] || "Could not add to cart.");
    }
  }

  return (
    <>
      <p><Link to={`/shop?category=${product.category.slug}`}>← {product.category.name}</Link></p>
      <div className="detail">
        <div className="gallery">
          {images[photo] && <img className="main-photo" src={images[photo].image} alt={product.name} />}
          <div className="thumbs">
            {images.map((image, index) => (
              <button
                type="button"
                key={image.id}
                className={index === photo ? "chosen" : ""}
                aria-label={`Photo ${index + 1}`}
                onClick={() => setPhoto(index)}
              >
                <img src={image.image} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <h1>{product.name}</h1>
          <Stars rating={product.rating} count={product.rating_count} />
          <p className="big"><Price price={price} was={product.base_price} /></p>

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

          <h3>Size</h3>
          <div className="chips">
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
              {selected ? "Add to cart" : "Choose a size"}
            </Button>
          </p>
          {notice && <p role="status">{notice} <Link to="/cart">View cart</Link></p>}

          <h3>Description</h3>
          <p>{product.description}</p>

          <h3>Details</h3>
          <table className="facts">
            <tbody>
              <tr><th>Brand</th><td>{product.brand.name}</td></tr>
              <tr><th>Category</th><td>{product.category.name}</td></tr>
              <tr><th>Colours</th><td>{colours.join(", ")}</td></tr>
              <tr><th>Sizes</th><td>{sizes.join(", ")}</td></tr>
              <tr><th>Rating</th><td><Stars rating={product.rating} count={product.rating_count} /></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
