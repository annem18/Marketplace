import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./index.css";

function VehiclePage() {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  const formatPrice = (num) =>
    Number(num).toLocaleString("fr-FR") + " FCFA";

  // Load vehicle details
  useEffect(() => {
    fetch(`http://localhost:5000/api/vehicles/${id}`)
      .then((res) => res.json())
      .then((data) => setVehicle(data));
  }, [id]);

  // Load recommendations
  useEffect(() => {
    fetch(`http://localhost:5000/api/vehicles/${id}/recommend`)
      .then((res) => res.json())
      .then((data) => setRecommendations(data));
  }, [id]);

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");

    cart.push({
      id: vehicle.id,
      type: "vehicle",
      title: vehicle.description,
      price: vehicle.price,
      image: vehicle.image_path,
    });

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Vehicle added to cart!");
  };

  if (!vehicle) return <div className="loading">Loading...</div>;

  return (
    <div className="details-page">

      <Link to="/" className="back-btn">← Back Home</Link>

      <div className="details-container">
        <img
          className="details-img"
          src={`/${vehicle.image_path.replace(/\\/g, "/")}`}
          alt={vehicle.description}
          onError={(e) => (e.target.src = "/placeholder.png")}
        />

        <div className="details-info">
          <h1>{vehicle.description}</h1>
          <p><b>Location:</b> {vehicle.location}</p>

          <h2 className="details-price">{formatPrice(vehicle.price)}</h2>

          <button className="add-cart-btn" onClick={addToCart}>
            Add to Cart
          </button>
        </div>
      </div>

      {/* RECOMMENDED VEHICLES */}
      {recommendations.length > 0 && (
        <div className="recommended-section">
          <h2 className="recommended-title">Recommended Vehicles</h2>

          <div className="recommended-grid">
            {recommendations.map((item) => (
              <div
                className="product-card"
                key={item.id}
                onClick={() => (window.location.href = `/vehicle/${item.id}`)}
              >
                <img
                  className="product-img"
                  src={`/${item.image_path?.replace(/\\/g, "/")}`}
                  alt={item.description}
                  onError={(e) => (e.target.src = "/placeholder.png")}
                />
                <h3 className="product-title">{item.description}</h3>
                <p className="product-price">{formatPrice(item.price)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

export default VehiclePage;
