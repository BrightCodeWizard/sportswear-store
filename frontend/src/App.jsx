import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Product from "./pages/Product";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Payment from "./pages/Payment"; 


export default function App() {
  const { user, logout } = useAuth();

  return (
    <main>
      <header>
        <h1>
          <Link to="/">Sportswear Store</Link>
        </h1>
        <nav>
          {user && <Link to="/orders">My orders</Link>} 
          <Link to="/cart">Cart</Link>
          {user ? (
            <>
              <span>Hi, {user.name || user.email}</span>
              <button onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products/:slug" element={<Product />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/payment" element={<Payment />} />
      </Routes>
    </main>
  );
}