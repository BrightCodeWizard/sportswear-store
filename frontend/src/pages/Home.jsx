import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { cedis } from "../format";

const API_URL = import.meta.env.VITE_API_URL;

export default function Home() {
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState("Loading products...");

  useEffect(() => {
    axios
      .get(`${API_URL}/products/`)
      .then((response) => {
        setProducts(response.data.results);
        setMessage(response.data.results.length ? "" : "No products yet.");
      })
      .catch(() => setMessage("Could not reach the server. Is Django running?"));
  }, []);

  return (
    <>
      {message && <p>{message}</p>}
      <div className="grid">
        {products.map((product) => {
          const photo = product.images.find((i) => i.is_primary) || product.images[0];
          return (
            <Link className="card" key={product.id} to={`/products/${product.slug}`}>
              {photo && <img src={photo.image} alt={product.name} />}
              <h2>{product.name}</h2>
              <p>{product.brand.name}</p>
              <strong>{cedis(product.base_price)}</strong>
            </Link>
          );
        })}
      </div>
    </>
  );
}