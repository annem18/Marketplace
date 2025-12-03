const fetch = require("node-fetch");
const mysql = require("mysql2/promise");

// ✅ YOUR REAL UNSPLASH ACCESS KEY
const UNSPLASH_KEY = "N-3sPQ49d9t_hKfdO3Zd8Tzust7q6KeU7cnN-Mjcc2U";

// ---------------------------------------
// CONNECT TO DATABASE
// ---------------------------------------
async function connectDB() {
  return mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "IUGB",
    database: "jumia_products",
  });
}

// ---------------------------------------
// FETCH UNSPLASH IMAGE
// ---------------------------------------
async function getImageForProduct(productName) {
  const query = encodeURIComponent(productName);

  const url = `https://api.unsplash.com/search/photos?query=${query}&per_page=1&client_id=${UNSPLASH_KEY}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      console.log(`❌ No image found for: ${productName}`);
      return null;
    }

    return data.results[0].urls.small;
  } catch (err) {
    console.log(`Error fetching image for: ${productName}`, err);
    return null;
  }
}

// ---------------------------------------
// MAIN SCRIPT
// ---------------------------------------
async function run() {
  const db = await connectDB();

  console.log("📦 Loading products from MySQL...");
  const [products] = await db.query(
    "SELECT id, product_name FROM products WHERE image_url IS NULL OR image_url = ''"
  );

  console.log(`Found ${products.length} products needing images.\n`);

  for (const p of products) {
    console.log(`🔍 Searching image for: ${p.product_name}`);

    const imageUrl = await getImageForProduct(p.product_name);

    // No image found → skip
    if (!imageUrl) continue;

    // Save to DB
    await db.query(
      "UPDATE products SET image_url = ? WHERE id = ?",
      [imageUrl, p.id]
    );

    console.log(`✔ Saved image for: ${p.product_name}\n`);

    // Prevent rate-limit by waiting 0.5 sec
    await new Promise((res) => setTimeout(res, 500));
  }

  console.log("\n🎉 DONE! All images updated.");
  process.exit();
}

run();
