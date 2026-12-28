import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const cedis = (pesewas) => `GHS ${(pesewas / 100).toFixed(2)}`;

export default function App() { 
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
    <main>
      <h1>Sportswear Store</h1>
      {message && <p>{message}</p>}

      <div className="grid">
        {products.map((product) => {
          const photo = product.images.find((i) => i.is_primary) || product.images[0];
          return (
            <article className="card" key={product.id}>
              {photo && <img src={photo.image} alt={product.name} />}
              <h2>{product.name}</h2>
              <p>{product.brand.name}</p>
              <strong>{cedis(product.base_price)}</strong>
              <ul>
                {product.variants.map((variant) => (
                  <li key={variant.id} className={variant.in_stock ? "" : "sold-out"}>
                    {variant.size} {variant.colour}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </main>
  );
}