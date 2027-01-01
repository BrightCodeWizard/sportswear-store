import { useEffect, useState } from "react";
import api from "./api";

// Loads a list of products. "query" looks like "?sale=1"
export default function useProducts(query = "") {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    api
      .get(`/products/${query}`)
      .then((r) => setProducts(r.data.results))
      .catch(() => setProducts([]));
  }, [query]);
  return products;
}
