import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import Button from "../components/Button";
import Carousel from "../components/Carousel";
import ProductCard from "../components/ProductCard";

export default function Home({ categories }) {
  const [newest, setNewest] = useState([]);
  const [sale, setSale] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/products/"), api.get("/products/?sale=1")])
      .then(([all, offers]) => {
        setNewest(all.data.results.slice(0, 4));
        setSale(offers.data.results);
      })
      .catch(() => setError("Could not reach the server. Is Django running?"));
  }, []);

  return (
    <>
      <section className="hero">
        <img src="/hero.svg" alt="" />
        <div className="hero-text">
          <h1>Move your way.</h1>
          <p>Sportswear made for training, match day and every day after.</p>
          <Button to="/shop" variant="primary">Shop now</Button>
        </div>
      </section>

      {error && <p className="error">{error}</p>}

      <section>
        <h2>Shop by category</h2>
        <div className="tiles">
          {categories.map((c) => (
            <Link className="tile" key={c.id} to={`/shop?category=${c.slug}`}>
              {c.image && <img src={c.image} alt="" loading="lazy" />}
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>New arrivals</h2>
          <Link to="/shop">See all</Link>
        </div>
        <div className="grid">
          {newest.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {sale.length > 0 && (
        <Carousel title="On sale now">
          {sale.map((p) => <ProductCard key={p.id} product={p} />)}
        </Carousel>
      )}
    </>
  );
}
