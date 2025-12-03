import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export default function CategoryPage() {
  const { name } = useParams();
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch(`http://localhost:5000/api/electronics/category/${encodeURIComponent(name)}`)
      .then((res) => res.json())
      .then((data) => setItems(data || []))
      .catch(() => setItems([]));
  }, [name]);

  return (
    <div className="category-page">
      <h1>Category: {name}</h1>

      <div className="products-grid">
        {items.map((item) => (
          <div key={item.id} className="product-card">
            <img src="/placeholder.png" className="product-img" alt={item.product_name} />
            <h3>{item.product_name}</h3>
            <p>{item.brand}</p>
            <p className="product-price">
              {Number(item.price).toLocaleString("fr-FR")} FCFA
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
