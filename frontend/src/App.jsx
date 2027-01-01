import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import api from "./api";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Orders from "./pages/Orders";
import Payment from "./pages/Payment";
import Product from "./pages/Product";
import Register from "./pages/Register";
import Shop from "./pages/Shop";

export default function App() {
  const [categories, setCategories] = useState([]);
  const { pathname } = useLocation();

  useEffect(() => {
    api
      .get("/categories/")
      .then((response) => setCategories(response.data.results))
      .catch(() => setCategories([]));
  }, []);

  // Start each new page at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar categories={categories} />
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Home categories={categories} />} />
          <Route path="/shop" element={<Shop categories={categories} />} />
          <Route path="/products/:slug" element={<Product key={pathname} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/payment" element={<Payment />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
