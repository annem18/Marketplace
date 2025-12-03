import pandas as pd
from mlxtend.frequent_patterns import apriori, association_rules

# -----------------------------------------------------
# LOAD TRANSACTION DATA
# -----------------------------------------------------
df = pd.read_csv("simulated_transactions.csv")

# -----------------------------------------------------
# STEP 1 : FIND TOP PRODUCTS BY FREQUENCY
# -----------------------------------------------------
top_n = 300   # Change to 200, 300, 500 depending on power of your PC

product_counts = df["product_id"].value_counts()

top_products = product_counts.head(top_n).index.tolist()

print(f"Selected top {top_n} products")

# -----------------------------------------------------
# STEP 2 : FILTER TRANSACTIONS TO ONLY USE TOP PRODUCTS
# -----------------------------------------------------
df_small = df[df["product_id"].isin(top_products)]

print("Filtered dataset size:", len(df_small))

# -----------------------------------------------------
# STEP 3 : CREATE BASKET FORMAT
# -----------------------------------------------------
basket = df_small.pivot_table(
    index="session_id",
    columns="product_id",
    aggfunc=lambda x: 1,
    fill_value=0
)

# Convert to boolean (required for Apriori)
basket = basket.astype(bool)

print("Basket shape:", basket.shape)

# -----------------------------------------------------
# STEP 4 : RUN APRIORI ON SMALLER SUBSET
# -----------------------------------------------------
frequent = apriori(basket, min_support=0.002, use_colnames=True)

print("Frequent itemsets found:", len(frequent))

rules = association_rules(frequent, metric="confidence", min_threshold=0.001)

rules = rules.sort_values("lift", ascending=False)

print("=== TOP RULES ===")
print(rules.head(20))

rules.to_csv("apriori_rules_subset.csv", index=False)
print("Rules saved to apriori_rules_subset.csv")
