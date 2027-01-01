import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import api from "./api";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Home from "./pages/Home";
import Landing from "./pages/Landing";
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
      <main>
        <Routes>
          {/* These two use the whole width of the screen */}
          <Route path="/" element={<Landing />} />
          <Route path="/home" element={<Home categories={categories} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/shop" element={<div className="wide"><Shop categories={categories} /></div>} />
          <Route path="/products/:slug" element={<div className="wide"><Product key={pathname} /></div>} />
          <Route path="/cart" element={<div className="wide"><Cart /></div>} />
          <Route path="/checkout" element={<div className="wide"><Checkout /></div>} />
          <Route path="/orders" element={<div className="wide narrow"><Orders /></div>} />
          <Route path="/payment" element={<div className="wide"><Payment /></div>} />
        </Routes>
      </main>
      <Footer categories={categories} />
    </>
  );
}
