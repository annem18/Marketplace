import { Routes, Route } from "react-router-dom";

import HomePage from "./HomePage";
import ProductPage from "./ProductPage";
import VehiclePage from "./VehiclePage";
import CartPage from "./CartPage";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Checkout from "./pages/Checkout";
import CategoryPage from "./pages/CategoryPage";

function App() {
  return (
    <Routes>
      {/* MAIN PAGES */}
      <Route path="/" element={<HomePage />} />
      <Route path="/product/:id" element={<ProductPage />} />
      <Route path="/vehicle/:id" element={<VehiclePage />} />
      <Route path="/cart" element={<CartPage />} />

      {/* AUTH PAGES */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* OTHER PAGES */}
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/category/:name" element={<CategoryPage />} />
    </Routes>
  );
}

export default App;
