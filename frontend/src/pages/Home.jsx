import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import Button from "../components/Button";
import Carousel from "../components/Carousel";
import CategoryTiles from "../components/CategoryTiles";
import Photo from "../components/Photo";
import ProductCard from "../components/ProductCard";  
import useProducts from "../useProducts";
 


export default function Home({ categories }) {
  const { user } = useAuth();
  const newest = useProducts();
  const sale = useProducts("?sale=1");
  const topRated = useProducts("?sort=rating");
  const firstName = user?.name?.split(" ")[0];

  return (
    <div className="wide">
      <section className="hero banner">
        <Photo name="home-banner" />
        <div className="hero-text">
          <h1>{firstName ? `Welcome back, ${firstName}` : "New season"}</h1>
          <p>Fresh kit for your next session.</p>
          <Button to="/shop" className="light">Shop new in</Button>
        </div>
      </section>

      <section>
        <h2>Shop by category</h2>
        <CategoryTiles categories={categories} />
      </section>

      <Carousel title="New arrivals">
        {newest.map((p) => <ProductCard key={p.id} product={p} />)}
      </Carousel>

      {sale.length > 0 && (
        <section>
          <div className="section-head">
            <h2>Sale</h2>
            <Link to="/shop?sale=1">See all</Link>
          </div>
          <div className="grid">
            {sale.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <Carousel title="Top rated">
        {topRated.map((p) => <ProductCard key={p.id} product={p} />)}
      </Carousel>
    </div>
  );
}
