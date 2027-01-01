import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import Button from "../components/Button";
import FilterPanel from "../components/FilterPanel";
import ProductCard from "../components/ProductCard";

const NAMES = ["category", "size", "colour", "sale", "min", "max", "sort", "search"];

export default function Shop({ categories }) {
  // The choices live in the address bar, so Back and sharing a link both work
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(NAMES.map((n) => [n, params.get(n) || ""]));
  const page = Number(params.get("page") || 1);
  const query = params.toString();

  const [choices, setChoices] = useState({ sizes: [], colours: [] });
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.get("/products/choices/").then((r) => setChoices(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    let ignore = false; // skip answers that arrive after the choices changed again
    const ask = Object.fromEntries(new URLSearchParams(query));
    // The server counts in pesewas
    if (ask.min) ask.min_price = Math.round(ask.min * 100);
    if (ask.max) ask.max_price = Math.round(ask.max * 100);
    delete ask.min;
    delete ask.max;

    api
      .get("/products/", { params: ask })
      .then((r) => !ignore && setResult({ query, ...r.data }))
      .catch(() => !ignore && setResult({ query, error: true, results: [] }));
    return () => {
      ignore = true;
    };
  }, [query]);

  function change(updates) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [name, value] of Object.entries(updates)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    setParams(next);
  }

  function goTo(number) {
    const next = new URLSearchParams(params);
    next.set("page", number);
    setParams(next);
    window.scrollTo(0, 0);
  }

  const loading = !result || result.query !== query;
  const title = categories.find((c) => c.slug === filters.category)?.name
    || (filters.sale ? "Sale" : "All products");

  return (
    <>
      <div className="section-head">
        <h1>{title}</h1>
        <label className="sort">
          Sort by{" "}
          <select value={filters.sort || "newest"} onChange={(e) => change({ sort: e.target.value })}>
            <option value="newest">Newest</option>
            <option value="price_low">Price: low to high</option>
            <option value="price_high">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </label>
      </div>

      <div className="shop">
        <FilterPanel
          categories={categories}
          choices={choices}
          filters={filters}
          onChange={change}
          onClear={() => setParams({})}
        />
        <div>
          {loading && <p>Loading...</p>}
          {!loading && result.error && <p className="error">Could not load products.</p>}
          {!loading && !result.error && (
            <>
              <p className="muted">{result.count} {result.count === 1 ? "product" : "products"}</p>
              {result.count === 0 && <p>Nothing matches. Try clearing a filter.</p>}
              <div className="grid">
                {result.results.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
              <div className="pages">
                {result.previous && <Button onClick={() => goTo(page - 1)}>← Previous</Button>}
                {result.next && <Button onClick={() => goTo(page + 1)}>Next →</Button>}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
