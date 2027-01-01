import { Link } from "react-router-dom";

export default function CategoryTiles({ categories }) {
  return (
    <div className="tiles">
      {categories.map((c) => (
        <Link className="tile" key={c.id} to={`/shop?category=${c.slug}`}>
          {c.image && <img src={c.image} alt="" loading="lazy" />}
          <span>{c.name}</span>
        </Link>
      ))}
    </div>
  );
}
