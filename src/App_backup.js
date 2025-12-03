import { Routes, Route } from "react-router-dom";
import HomePage from "./HomePage";
import ProductPage from "./ProductPage";
import VehiclePage from "./VehiclePage";
import CartPage from "./CartPage";

export function authHeader() {
  const t = localStorage.getItem("token");
  return t ? { Authorization: `Bearer ${t}` } : {};
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/product/:id" element={<ProductPage />} />
      <Route path="/vehicle/:id" element={<VehiclePage />} />
      <Route path="/cart" element={<CartPage />} />
    </Routes>
  );
}

export default App;
