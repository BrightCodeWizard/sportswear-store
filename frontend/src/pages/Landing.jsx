import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import Button from "../components/Button";
import Carousel from "../components/Carousel";
import Photo from "../components/Photo";
import ProductCard from "../components/ProductCard";
import useProducts from "../useProducts";

// The front door: big pictures and one clear thing to do
export default function Landing() {
  const { user } = useAuth();
  const newest = useProducts();

  return (
    <>
      <section className="hero tall">
        <Photo name="hero" />
        <div className="hero-text">
          <h1>Built to move</h1>
          <p>Training, match day and every day after.</p>
          <div className="actions">
            <Button to="/shop" className="light">Shop now</Button>
            {!user && <Button to="/register" className="ghost">Join TTJ</Button>}
          </div>
        </div>
      </section>

      <div className="wide">
        <section className="panels">
          {[
            ["train", "Train hard", "/shop?category=tops", "Shop tops"],
            ["street", "Off the pitch", "/shop?category=shoes", "Shop shoes"],
          ].map(([photo, title, link, label]) => (
            <Link className="panel" to={link} key={photo}>
              <Photo name={photo} />
              <div className="panel-text">
                <h2>{title}</h2>
                <span className="button light">{label}</span>
              </div>
            </Link>
          ))}
        </section>

        {newest.length > 0 && (
          <Carousel title="Just landed">
            {newest.map((p) => <ProductCard key={p.id} product={p} />)}
          </Carousel>
        )}
      </div>
    </>
  );
}
