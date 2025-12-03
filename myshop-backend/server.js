const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");

const JWT_SECRET = "replace_this_with_a_strong_secret"; // change to env var in prod


const app = express();
app.use(express.json());

// -------------------------------------
// CORS
// -------------------------------------
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  })
);



// -------------------------------------
// DATABASE CONNECTIONS
// -------------------------------------

const dbElectronics = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "IUGB",
  database: "jumia_products"
});

const dbVehicles = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "IUGB",
  database: "coinafrique"
});

const dbAnalytics = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "IUGB",
  database: "marketplace_analytics"
});

dbElectronics.connect(() => console.log("⚡ Connected to jumia_products"));
dbVehicles.connect(() => console.log("⚡ Connected to coinafrique"));
dbAnalytics.connect(() => console.log("⚡ Connected to marketplace_analytics"));

// ---------------- AUTH ----------------
app.post("/api/auth/register",
  body("email").isEmail(),
  body("password").isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    dbAnalytics.query("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name || null, email, hash],
      (err, result) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") return res.status(400).json({ error: "Email already exists" });
          return res.status(500).json({ error: err });
        }
        const userId = result.insertId;
        const token = jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: "7d" });
        res.json({ token, user: { id: userId, name, email } });
      });
  }
);

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  dbAnalytics.query("SELECT id, password_hash, name FROM users WHERE email = ?", [email], async (err, rows) => {
    if (err) return res.status(500).json({ error: err });
    if (!rows.length) return res.status(401).json({ error: "Invalid credentials" });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user.id, name: user.name, email } });
  });
});

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "No token" });
  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user;
    next();
  });
}

// Create order (checkout)
// expects body: { payment_method, items: [{product_id, quantity, price}], total }
app.post("/api/checkout", authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { payment_method, items, total } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ error: "Empty cart" });

  dbAnalytics.query(
    "INSERT INTO orders (user_id, total_amount, payment_method, payment_status) VALUES (?, ?, ?, ?)",
    [userId, total, payment_method, "pending"],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      const orderId = result.insertId;

      // insert items
      const values = items.map(it => [orderId, it.product_id, it.quantity || 1, it.price || 0]);
      dbAnalytics.query(
        "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?",
        [values],
        (err2) => {
          if (err2) return res.status(500).json({ error: err2 });
          // return order id — payment to be simulated by /api/pay
          res.json({ orderId, status: "pending" });
        }
      );
    }
  );
});

// Simulate payment for an order
// expects body: { orderId, simulateResult: 'success'|'fail' }
app.post("/api/pay", authenticateToken, (req, res) => {
  const { orderId, simulateResult } = req.body;
  if (!orderId) return res.status(400).json({ error: "orderId required" });

  const newStatus = simulateResult === "success" ? "paid" : "failed";
  dbAnalytics.query("UPDATE orders SET payment_status = ? WHERE id = ?", [newStatus, orderId], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ orderId, payment_status: newStatus });
  });
});


// --------------------------------------
// ELECTRONICS ROUTES
// --------------------------------------

app.get("/api/electronics", (req, res) => {
  dbElectronics.query("SELECT * FROM products", (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows || []);
  });
});

app.get("/api/electronics/:id", (req, res) => {
  dbElectronics.query(
    "SELECT * FROM products WHERE id = ?",
    [req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      if (!rows.length) return res.status(404).json({ error: "Not found" });
      res.json(rows[0]);
    }
  );
});


// --------------------------------------
// VEHICLE ROUTES
// --------------------------------------

app.get("/api/vehicles", (req, res) => {
  dbVehicles.query("SELECT * FROM products", (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows || []);
  });
});

app.get("/api/vehicles/:id", (req, res) => {
  dbVehicles.query(
    "SELECT * FROM products WHERE id = ?",
    [req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      if (!rows.length) return res.status(404).json({ error: "Not found" });
      res.json(rows[0]);
    }
  );
});

// Vehicle recommendations (simple version)
app.get("/api/vehicles/:id/recommend", (req, res) => {
  const id = req.params.id;

  dbVehicles.query(
    "SELECT * FROM products WHERE id = ?",
    [id],
    (err, rows) => {
      if (err) return res.status(500).json(err);

      const vehicle = rows[0];
      if (!vehicle) return res.status(404).json({ error: "Not found" });

      const brand = vehicle.description.split(" ")[0];
      const minPrice = vehicle.price * 0.8;
      const maxPrice = vehicle.price * 1.2;

      dbVehicles.query(
        `SELECT * FROM products 
         WHERE id != ?
         AND (description LIKE ? OR price BETWEEN ? AND ?)
         LIMIT 4`,
        [id, brand + "%", minPrice, maxPrice],
        (err2, recs) => {
          if (err2) return res.status(500).json(err2);
          res.json(recs || []);
        }
      );
    }
  );
});

// --------------------------------------
// APRIORI ROUTES (analytics)
// --------------------------------------

app.get("/api/recommend-category/:category", (req, res) => {
  dbAnalytics.query(
    "SELECT consequent, confidence, lift FROM apriori_rules WHERE antecedent = ? ORDER BY lift DESC LIMIT 5",
    [req.params.category],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows || []);
    }
  );
});

// Apriori product recommendations
app.get("/api/recommend-products/:id", (req, res) => {
  const id = req.params.id;

  dbElectronics.query(
    "SELECT * FROM products WHERE id = ?",
    [id],
    (err, rows) => {
      if (err) return res.status(500).json(err);

      const product = rows[0];
      if (!product) return res.status(404).json({ error: "Product not found" });

      dbAnalytics.query(
        "SELECT category FROM product_categories WHERE product_id = ?",
        [id],
        (err2, catRows) => {
          if (err2) return res.status(500).json(err2);

          if (!catRows.length)
            return res.json({ product, recommendations: [] });

          const category = catRows[0].category;

          dbAnalytics.query(
            "SELECT consequent FROM apriori_rules WHERE antecedent = ? ORDER BY lift DESC LIMIT 3",
            [category],
            (err3, recCats) => {
              if (err3) return res.status(500).json(err3);

              const categories = recCats.map(r => r.consequent);

              dbAnalytics.query(
                "SELECT product_id FROM product_categories WHERE category IN (?) LIMIT 30",
                [categories],
                (err4, ids) => {
                  if (err4) return res.status(500).json(err4);

                  const productIds = ids.map(r => r.product_id);
                  if (!productIds.length)
                    return res.json({ product, recommendations: [] });

                  dbElectronics.query(
                    `SELECT * FROM products WHERE id IN (${productIds.join(",")}) LIMIT 12`,
                    (err5, recProducts) => {
                      if (err5) return res.status(500).json(err5);

                      res.json({
                        product,
                        recommendations: recProducts || []
                      });
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
});

// --------------------------------------
app.listen(5000, () =>
  console.log("🚀 Backend API running on http://localhost:5000")
);
