import mysql.connector
import random
import pandas as pd

# --------------------------------------
# Connect to both databases
# --------------------------------------
db_elec = mysql.connector.connect(
    host="localhost",
    user="root",
    password="IUGB",
    database="jumia_products"
)

db_veh = mysql.connector.connect(
    host="localhost",
    user="root",
    password="IUGB",
    database="coinafrique"
)

cursor_elec = db_elec.cursor()
cursor_veh = db_veh.cursor()

cursor_elec.execute("SELECT id FROM products")
electronics_ids = [row[0] for row in cursor_elec.fetchall()]

cursor_veh.execute("SELECT id FROM products")
vehicle_ids = [row[0] for row in cursor_veh.fetchall()]

all_products = electronics_ids + vehicle_ids

print(f"Loaded {len(all_products)} total products")

# -------------------------------------------------
# CREATE PRODUCT CLUSTERS (PHONE, TV, LAPTOP, CAR)
# -------------------------------------------------
random.shuffle(all_products)

clusters = {
    "cluster1": all_products[:500],
    "cluster2": all_products[500:1000],
    "cluster3": all_products[1000:1500],
    "cluster4": all_products[1500:2000],
    "cluster5": all_products[2000:2500]
}

# --------------------------------------
# Simulate transactions with clusters
# --------------------------------------
num_transactions = 2000
transactions = []

for i in range(num_transactions):
    session_id = f"S{i+1}"

    # Pick 1–2 clusters per session
    selected_clusters = random.sample(list(clusters.keys()), random.randint(1, 2))

    chosen_products = []

    # From each cluster, pick between 3–8 products
    for c in selected_clusters:
        chosen_products += random.sample(clusters[c], random.randint(3, 8))

    # Convert to DataFrame
    for pid in chosen_products:
        transactions.append([session_id, pid])

df = pd.DataFrame(transactions, columns=["session_id", "product_id"])
df.to_csv("simulated_transactions.csv", index=False)

print("🎉 Cluster-based transactions saved to simulated_transactions.csv")
print(df.head())
