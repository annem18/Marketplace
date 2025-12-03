import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FiShoppingCart } from "react-icons/fi";
import "./ProductPage.css";

function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  const formatPrice = (num) => Number(num).toLocaleString("fr-FR") + " FCFA";

  useEffect(() => {
    fetch(`http://localhost:5000/api/electronics/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data));
  }, [id]);

  useEffect(() => {
    fetch(`http://localhost:5000/api/recommend-products/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setRecommendations(data.recommendations || []);
      });
  }, [id]);

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");

    cart.push({
      id: product.id,
      type: "electronics",
      title: product.product_name,
      price: product.price,
      brand: product.brand,
    });

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Item added to cart!");
  };

  if (!product) return <div className="loading">Loading...</div>;

  return (
    <div className="details-page">
      <Link to="/" className="back-btn">← Back Home</Link>

      <div className="details-container">
        <img
  src={product.image_url || "/placeholder.png"}
  className="product-image"
/>


        <div className="details-info">
          <h1>{product.product_name}</h1>
          <p><b>Brand:</b> {product.brand}</p>
          <h2 className="details-price">{formatPrice(product.price)}</h2>

          {/* ADD TO CART BUTTON HERE */}
          <button className="add-cart-btn" onClick={addToCart}>
            <FiShoppingCart size={18} /> Add to Cart
          </button>

          <div className="description-box">
            <h3>Description</h3>
            <p>{product.product_name}</p>
          </div>
        </div>
      </div>

      {/* RECOMMENDATIONS */}
      {recommendations.length > 0 && (
        <div className="recommend-box">
          <h2>Recommended for you</h2>

          <div className="recommend-grid">
            {recommendations.map((r) => (
              <div
                key={r.id}
                className="recommend-card"
                onClick={() => (window.location.href = `/product/${r.id}`)}
              >
                <img
                  src="/placeholder.png"
                  className="recommend-img"
                  alt={r.product_name}
                />
                <h3>{r.product_name}</h3>
                <p>{r.brand}</p>
                <p className="product-price">{formatPrice(r.price)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductPage;
