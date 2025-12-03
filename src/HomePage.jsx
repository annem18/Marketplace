import React, { useEffect, useState } from "react";
import { FiShoppingCart, FiUser, FiBell } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import "./index.css";

function HomePage() {
  const navigate = useNavigate();

  // ---------------------------------------------------------
  // STATE
  // ---------------------------------------------------------
  const [showNotif, setShowNotif] = useState(false);
  const [activeSection, setActiveSection] = useState("electronics");

  // Notification messages
  const notifications = [
    {
      title: "🎄 Christmas Mega Sale!",
      text: "Up to -40% on Electronics until Dec 25th.",
    },
    {
      title: "🎁 Holiday Promo",
      text: "Buy 2 Accessories and get 1 free!",
    },
    {
      title: "✨ New Year Countdown Deal",
      text: "Exclusive vehicle discounts on January 1st!",
    },
  ];

  const [products, setProducts] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const [selectedBrandProduct, setSelectedBrandProduct] = useState("");
  const [selectedBrandVehicle, setSelectedBrandVehicle] = useState("");

  const [productSort, setProductSort] = useState("");
  const [vehicleSort, setVehicleSort] = useState("");

  const ITEMS_PER_PAGE = 12;

  const [currentPageElectronics, setCurrentPageElectronics] = useState(1);
  const [currentPageVehicles, setCurrentPageVehicles] = useState(1);

  const cartCount = JSON.parse(localStorage.getItem("cart") || "[]").length;

  const formatPrice = (num) =>
    Number(num).toLocaleString("fr-FR") + " FCFA";

  // ---------------------------------------------------------
  // LOAD ELECTRONICS
  // ---------------------------------------------------------
  useEffect(() => {
    fetch("http://localhost:5000/api/electronics")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch(() => setProducts([]));
  }, []);

  // ---------------------------------------------------------
  // LOAD VEHICLES
  // ---------------------------------------------------------
  useEffect(() => {
    fetch("http://localhost:5000/api/vehicles")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setVehicles(data);
      })
      .catch(() => setVehicles([]));
  }, []);

  // ---------------------------------------------------------
  // SEARCH SUGGESTIONS
  // ---------------------------------------------------------
  const handleSearchInput = (value) => {
    setSearchTerm(value);

    if (!value.trim()) return setSuggestions([]);

    let brands =
      activeSection === "electronics"
        ? products.map((p) => p.brand)
        : vehicles.map((v) => v.description.split(" ")[0]);

    const matched = [...new Set(brands)]
      .filter((b) => b?.toLowerCase().startsWith(value.toLowerCase()))
      .slice(0, 8);

    setSuggestions(matched);
  };

  const handleSuggestionClick = (text) => {
    setSearchTerm(text);
    setSuggestions([]);
  };

  // ---------------------------------------------------------
  // FILTER ELECTRONICS
  // ---------------------------------------------------------
  const filteredProducts = products
    .filter((p) => {
      const term = searchTerm.toLowerCase();
      return (
        p.product_name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term)
      );
    })
    .filter((p) =>
      selectedBrandProduct ? p.brand === selectedBrandProduct : true
    )
    .sort((a, b) => {
      if (productSort === "low") return a.price - b.price;
      if (productSort === "high") return b.price - a.price;
      return 0;
    });

  // ---------------------------------------------------------
  // FILTER VEHICLES
  // ---------------------------------------------------------
  const filteredVehicles = vehicles
    .filter((v) => {
      const term = searchTerm.toLowerCase();
      return (
        v.description.toLowerCase().includes(term) ||
        v.location.toLowerCase().includes(term) ||
        v.description.split(" ")[0].toLowerCase().includes(term)
      );
    })
    .filter((v) =>
      selectedBrandVehicle
        ? v.description.split(" ")[0] === selectedBrandVehicle
        : true
    )
    .sort((a, b) => {
      if (vehicleSort === "low") return a.price - b.price;
      if (vehicleSort === "high") return b.price - a.price;
      return 0;
    });

  // ---------------------------------------------------------
  // PAGINATION
  // ---------------------------------------------------------
  const totalProductPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const totalVehiclePages = Math.ceil(filteredVehicles.length / ITEMS_PER_PAGE);

  const paginatedProducts = filteredProducts.slice(
    (currentPageElectronics - 1) * ITEMS_PER_PAGE,
    currentPageElectronics * ITEMS_PER_PAGE
  );

  const paginatedVehicles = filteredVehicles.slice(
    (currentPageVehicles - 1) * ITEMS_PER_PAGE,
    currentPageVehicles * ITEMS_PER_PAGE
  );

  const generatePagination = (current, total, setPage) => {
    if (total <= 1) return null;

    let pages = [1];

    if (current > 3) pages.push("...");

    for (let i = current - 1; i <= current + 1; i++) {
      if (i > 1 && i < total) pages.push(i);
    }

    if (current < total - 2) pages.push("...");
    pages.push(total);

    return (
      <div className="pagination-modern">
        <button className="page-nav" onClick={() => current > 1 && setPage(current - 1)}>
          &lt;
        </button>

        {pages.map((p, i) =>
          p === "..." ? (
            <span key={i} className="page-dots">…</span>
          ) : (
            <button
              key={i}
              className={`page-btn ${current === p ? "active" : ""}`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          )
        )}

        <button className="page-nav" onClick={() => current < total && setPage(current + 1)}>
          &gt;
        </button>
      </div>
    );
  };

  // ---------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------
  return (
    <div>
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">ShopAvenue</div>

        <div className="search-container">
          <input
            type="text"
            className="search-bar"
            placeholder="Search products or vehicles..."
            value={searchTerm}
            onChange={(e) => handleSearchInput(e.target.value)}
          />

          {suggestions.length > 0 && (
            <div className="suggestions-box">
              {suggestions.map((s, i) => (
                <div key={i} className="suggestion-item" onClick={() => handleSuggestionClick(s)}>
                  {s}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="nav-right">
          {/* LOGIN */}
          <Link to="/login" className="icon-btn">
            <FiUser />
          </Link>

          {/* NOTIFICATIONS */}
          <div className="notif-wrapper">
            <button
              className="icon-btn badge-container"
              onClick={() => setShowNotif(!showNotif)}
            >
              <FiBell />
              <span className="badge">{notifications.length}</span>
            </button>

            {showNotif && (
              <div className="notif-dropdown">
                <h3 className="notif-title">Christmas Offers 🎄</h3>

                {notifications.map((n, i) => (
                  <div key={i} className="notif-item">
                    <h4>{n.title}</h4>
                    <p>{n.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CART */}
          <Link to="/cart" className="icon-btn badge-container">
            <FiShoppingCart />
            <span className="badge">{cartCount}</span>
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <h1>Smart Tech. Stunning Rides.</h1>
        <p>Where innovation meets performance.</p>
        <button>Explore Now</button>
      </section>

      {/* TABS */}
      <div className="tabs">
        <button
          className={`tab ${activeSection === "electronics" ? "active-tab" : ""}`}
          onClick={() => setActiveSection("electronics")}
        >
          Electronics
        </button>

        <button
          className={`tab ${activeSection === "vehicles" ? "active-tab" : ""}`}
          onClick={() => setActiveSection("vehicles")}
        >
          Vehicles
        </button>
      </div>

      {/* MAIN LAYOUT */}
      <div className="layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <h3>Brand</h3>

          {activeSection === "electronics" && (
            <select
              value={selectedBrandProduct}
              onChange={(e) => setSelectedBrandProduct(e.target.value)}
            >
              <option value="">All Brands</option>
              {[...new Set(products.map((p) => p.brand))].map((b, i) => (
                <option key={i} value={b}>{b}</option>
              ))}
            </select>
          )}

          {activeSection === "vehicles" && (
            <select
              value={selectedBrandVehicle}
              onChange={(e) => setSelectedBrandVehicle(e.target.value)}
            >
              <option value="">All Brands</option>
              {[...new Set(vehicles.map((v) => v.description.split(" ")[0]))].map((b, i) => (
                <option key={i} value={b}>{b}</option>
              ))}
            </select>
          )}

          <h3>Sort by</h3>
          <select
            onChange={(e) =>
              activeSection === "electronics"
                ? setProductSort(e.target.value)
                : setVehicleSort(e.target.value)
            }
          >
            <option value="">None</option>
            <option value="low">Price: Low → High</option>
            <option value="high">Price: High → Low</option>
          </select>
        </aside>

        {/* PRODUCT GRID */}
        <main className="products-grid">
          {/* ELECTRONICS */}
          {activeSection === "electronics" &&
            paginatedProducts.map((p) => (
              <div
                className="product-card"
                key={p.id}
                onClick={() => navigate(`/product/${p.id}`)}
              >
<img
  className="product-img"
  src={p.image_url || "/placeholder.png"}
  alt={p.product_name}
/>
                <h3 className="product-title">{p.product_name}</h3>
                <p>{p.brand}</p>
                <p className="product-price">{formatPrice(p.price)}</p>
              </div>
            ))}

          {/* VEHICLES */}
          {activeSection === "vehicles" &&
            paginatedVehicles.map((v) => (
              <div
                className="product-card"
                key={v.id}
                onClick={() => navigate(`/vehicle/${v.id}`)}
              >
                <img
                  className="product-img"
                  src={`/${(v.image_path || "").replace(/\\/g, "/")}`}
                  alt={v.description}
                />
                <h3 className="product-title">{v.description}</h3>
                <p>{v.location}</p>
                <p className="product-price">{formatPrice(v.price)}</p>
              </div>
            ))}
        </main>
      </div>

      {/* PAGINATION */}
      {activeSection === "electronics" &&
        generatePagination(
          currentPageElectronics,
          totalProductPages,
          setCurrentPageElectronics
        )}

      {activeSection === "vehicles" &&
        generatePagination(
          currentPageVehicles,
          totalVehiclePages,
          setCurrentPageVehicles
        )}

      {/* NEWSLETTER */}
      <div className="newsletter">
        <h2>Stay Updated</h2>
        <p>Join ShopAvenue and get notified about new cars & electronics!</p>
        <div className="newsletter-form">
          <input type="email" placeholder="Enter your email" />
          <button>Subscribe</button>
        </div>
      </div>

      <footer className="footer">
        © 2025 ShopAvenue. All rights reserved.
      </footer>
    </div>
  );
}

export default HomePage;
