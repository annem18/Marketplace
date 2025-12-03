import pandas as pd
import mysql.connector

# Load CSV
df = pd.read_csv("balanced_tv_dataset.csv")

# Connect to MySQL (electronics)
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="IUGB",
    database="jumia_products"
)
cursor = db.cursor(buffered=True)  # IMPORTANT FIX

# Connect to analytics DB for category storage
db2 = mysql.connector.connect(
    host="localhost",
    user="root",
    password="IUGB",
    database="marketplace_analytics"
)
cursor2 = db2.cursor(buffered=True)  # IMPORTANT FIX

# Clear previous entries
cursor2.execute("DELETE FROM product_categories")
db2.commit()

count_added = 0
count_not_found = 0

for _, row in df.iterrows():

    name = row["Product Name"].strip()
    category = row["category"]

    # Try to find the product in MySQL
    cursor.execute(
        "SELECT id FROM products WHERE product_name = %s",
        (name,)
    )
    result = cursor.fetchone()

    if result:
        product_id = result[0]

        # REPLACE fixes duplicate key error
        cursor2.execute(
            "REPLACE INTO product_categories (product_id, category) VALUES (%s, %s)",
            (product_id, category)
        )

        count_added += 1
    else:
        count_not_found += 1

db2.commit()

print("🎉 DONE!")
print(f"✔ Categories inserted: {count_added}")
print(f"❌ Not found in MySQL: {count_not_found}")
