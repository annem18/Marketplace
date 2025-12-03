import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./index.css";

function CartPage() {
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(stored);
  }, []);

  const removeItem = (index) => {
    const updated = cart.filter((_, i) => i !== index);
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  const totalPrice = cart.reduce((sum, item) => sum + Number(item.price), 0);

  const formatPrice = (n) =>
    Number(n).toLocaleString("fr-FR") + " FCFA";

  return (
    <div className="cart-page">
      <Link to="/" className="back-home-btn">← Back Home</Link>

      <h1 className="cart-title">Your Cart</h1>

      {cart.length === 0 ? (
        <p className="empty-cart">Your cart is empty.</p>
      ) : (
        <div className="cart-container">
          {cart.map((item, index) => (
            <div className="cart-item" key={index}>
              <img
                src={item.image ? `/${item.image.replace(/\\/g, "/")}` : "/placeholder.png"}
                className="cart-img"
              />
              <div className="cart-info">
                <h3>{item.title}</h3>
                <p className="cart-price">{formatPrice(item.price)}</p>
              </div>

              <button className="remove-btn" onClick={() => removeItem(index)}>
                Remove
              </button>
            </div>
          ))}

          <div className="cart-total-box">
            <h2>Total: {formatPrice(totalPrice)}</h2>

            <button className="clear-btn" onClick={clearCart}>
              Clear Cart
            </button>

           <button
  className="checkout-btn"
  onClick={() => window.location.href = "/checkout"}
>
  Checkout
</button>

          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;
